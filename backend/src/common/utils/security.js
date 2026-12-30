/**
 * src/common/utils/security.js
 * Centralized security primitives inspired by Defense-in-Depth guidelines:
 *  - Fail-Fast Production Configuration Guard
 *  - HTTP Security Headers middleware
 *  - Origin/Referer CSRF Guard for cookie-authenticated APIs
 *  - Recursive Sensitive Data Redaction for safe logging
 *  - Password Fingerprint (SHA-256 + timingSafeEqual) for instant session/JWT revocation
 */
import crypto from 'crypto';
import config from '../../config/index.js';

const SENSITIVE_KEY_PATTERN = /(password|mat_khau|passwd|secret|token|authorization|cookie|api_key|apikey|private_key|hash)/i;

/**
 * Compute deterministic SHA-256 fingerprint of a password hash.
 * Changing a user's password automatically invalidates all active tokens/sessions.
 */
export function computePasswordFingerprint(passwordHash) {
  if (!passwordHash || typeof passwordHash !== 'string') return '';
  return crypto.createHash('sha256').update(passwordHash).digest('hex');
}

/**
 * Constant-time string comparison to prevent timing side-channel attacks.
 */
export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Recursively redact sensitive fields before logging objects/payloads.
 */
export function redactSensitiveData(input, depth = 0) {
  if (depth > 6 || input === null || input === undefined) return input;
  if (Array.isArray(input)) {
    return input.map((item) => redactSensitiveData(item, depth + 1));
  }
  if (typeof input === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(input)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        clean[key] = '[REDACTED]';
      } else {
        clean[key] = redactSensitiveData(val, depth + 1);
      }
    }
    return clean;
  }
  return input;
}

/**
 * Fail-Fast Production Guard.
 * Refuses to boot in production with insecure default secrets or wildcard CORS.
 */
export function assertSafeProductionConfig(appConfig = config) {
  if (appConfig.app.env !== 'production') return { ok: true, issues: [] };

  const issues = [];
  const weakSecrets = new Set(['', 'dev-session-secret', 'dev-jwt-secret', 'secret', 'changeme']);

  if (!appConfig.session.secret || weakSecrets.has(appConfig.session.secret) || appConfig.session.secret.length < 24) {
    issues.push('SESSION_SECRET phải được cấu hình mạnh (>= 24 ký tự) trên production');
  }
  if (!appConfig.jwt.secret || weakSecrets.has(appConfig.jwt.secret) || appConfig.jwt.secret.length < 24) {
    issues.push('JWT_SECRET phải được cấu hình mạnh (>= 24 ký tự) trên production');
  }
  if (!appConfig.db.password || String(appConfig.db.password).trim() === '') {
    issues.push('DB_PASSWORD không được để trống trên production');
  }
  if (!appConfig.app.corsOrigin || appConfig.app.corsOrigin.trim() === '*') {
    issues.push('CORS_ORIGIN không được để "*" khi bật credentials trên production');
  }

  if (issues.length > 0) {
    const err = new Error(`Insecure production configuration: ${issues.join('; ')}`);
    err.issues = issues;
    throw err;
  }

  return { ok: true, issues: [] };
}

/**
 * Standard HTTP Security Headers middleware for Express responses.
 */
export function securityHeadersMiddleware(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');

  if (config.app.env === 'production' && (req.secure || req.headers['x-forwarded-proto'] === 'https')) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  // Strict CSP for JSON API endpoints (avoid blocking inline redirect script on /auth/google/callback)
  if (req.path.startsWith('/api/')) {
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  }

  next();
}

/**
 * Normalize an Origin or Referer URL to scheme://host[:port].
 */
export function normalizeOrigin(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return `${parsed.protocol}//${parsed.host}`.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Build set of trusted origins from config and current request host.
 */
function buildTrustedOrigins(req, appConfig = config) {
  const trusted = new Set();

  // Current server origin
  const host = req.get('host');
  if (host) {
    const proto = req.headers['x-forwarded-proto']
      ? String(req.headers['x-forwarded-proto']).split(',')[0].trim()
      : req.protocol;
    trusted.add(`${proto}://${host}`.toLowerCase());
    trusted.add(`https://${host}`.toLowerCase());
    if (appConfig.app.env !== 'production') {
      trusted.add(`http://${host}`.toLowerCase());
    }
  }

  // Configured CORS origins
  if (appConfig.app.corsOrigin && appConfig.app.corsOrigin !== '*') {
    appConfig.app.corsOrigin.split(',').forEach((entry) => {
      const normalized = normalizeOrigin(entry.trim());
      if (normalized) trusted.add(normalized);
    });
  }

  // Configured frontend URLs
  Object.values(appConfig.frontend || {}).forEach((url) => {
    const normalized = normalizeOrigin(url);
    if (normalized) trusted.add(normalized);
  });

  return trusted;
}

/**
 * CSRF Origin/Referer Guard for state-changing HTTP methods (POST, PUT, PATCH, DELETE).
 * Protects cookie-authenticated endpoints without breaking existing SPA fetch clients.
 */
export function createCsrfOriginGuard(appConfig = config) {
  const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

  return function csrfOriginGuard(req, res, next) {
    if (SAFE_METHODS.has(req.method)) return next();

    // If request explicitly authenticates via Bearer header without relying solely on cookies,
    // still verify Origin if browser sent one, but allow non-browser API clients without Origin.
    const rawOrigin = req.headers.origin;
    const rawReferer = req.headers.referer;
    const sourceHeader = rawOrigin || rawReferer;

    if (!sourceHeader) {
      // In production, require Origin/Referer for cookie-carrying state-changing browser requests
      const hasAuthCookie = Boolean(req.cookies?.['tvu.sid'] || req.cookies?.lecturer_token);
      if (appConfig.app.env === 'production' && hasAuthCookie) {
        return res.status(403).json({
          success: false,
          message: 'Yêu cầu bị từ chối do thiếu thông tin nguồn gốc hợp lệ (CSRF protection).',
          code: 'CSRF_ORIGIN_MISSING'
        });
      }
      return next();
    }

    const requestOrigin = normalizeOrigin(sourceHeader);
    if (!requestOrigin) {
      return res.status(403).json({
        success: false,
        message: 'Nguồn gốc yêu cầu không hợp lệ (CSRF protection).',
        code: 'CSRF_ORIGIN_INVALID'
      });
    }

    // In development, allow localhost / 127.0.0.1 across ports (e.g. 5500 -> 5000)
    if (appConfig.app.env !== 'production') {
      try {
        const parsed = new URL(requestOrigin);
        if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
          return next();
        }
      } catch {
        // fall through to strict check
      }
    }

    const trustedOrigins = buildTrustedOrigins(req, appConfig);
    if (trustedOrigins.has(requestOrigin)) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Yêu cầu bị từ chối do nguồn gốc không được phép (CSRF protection).',
      code: 'CSRF_ORIGIN_MISMATCH'
    });
  };
}

export const csrfOriginGuard = createCsrfOriginGuard(config);

// ── Server-Side Stored XSS Input Guard ────────────────────────────────────────
const DANGEROUS_XSS_PATTERNS = [
  /<\s*\/?\s*script\b/i,
  /<\s*(iframe|object|embed|applet|svg|math|base|form|meta|link)\b/i,
  /<[^>]*\bon[a-z]{2,}\s*=/i,
  /\bon(error|load|click|mouseover|mouseenter|focus|blur|input|change|submit|toggle|animationstart|pointerenter)\s*=/i,
  /\b(javascript|vbscript)\s*:/i,
  /data\s*:\s*text\/html/i,
  /\bsrcdoc\s*=/i
];

const ANY_HTML_TAG_PATTERN = /<\/?[a-z][a-z0-9-]*[\s/>]/i;

const ADMIN_RICH_HTML_FIELDS = new Set([
  'noi_dung_html',
  'noi_dung',
  'mo_ta',
  'mo_ta_chi_tiet',
  'gioi_thieu_nganh',
  'co_hoi_phat_trien',
  'noi_dung_day_du',
  'tra_loi',
  'description'
]);

/**
 * Inspect a payload object recursively for Stored XSS payloads.
 * @param {*} value
 * @param {Object} opts
 * @param {boolean} opts.allowRichHtmlFields - allow safe non-executable formatting HTML in whitelisted fields
 * @param {string} opts.fieldName
 * @returns {string|null} offending field name if blocked, otherwise null
 */
export function findUnsafeXssField(value, { allowRichHtmlFields = false, fieldName = '' } = {}, depth = 0) {
  if (depth > 8 || value === null || value === undefined) return null;

  if (typeof value === 'string') {
    for (const pattern of DANGEROUS_XSS_PATTERNS) {
      if (pattern.test(value)) {
        return fieldName || 'payload';
      }
    }
    const isRichField = allowRichHtmlFields && ADMIN_RICH_HTML_FIELDS.has(fieldName);
    if (!isRichField && ANY_HTML_TAG_PATTERN.test(value)) {
      return fieldName || 'payload';
    }
    return null;
  }

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const hit = findUnsafeXssField(value[i], { allowRichHtmlFields, fieldName }, depth + 1);
      if (hit) return hit;
    }
    return null;
  }

  if (typeof value === 'object') {
    for (const [key, val] of Object.entries(value)) {
      const hit = findUnsafeXssField(val, { allowRichHtmlFields, fieldName: key }, depth + 1);
      if (hit) return hit;
    }
  }

  return null;
}

/**
 * Express middleware blocking Stored XSS payloads on state-changing requests.
 */
export function createXssInputGuard({ allowRichHtmlFields = false } = {}) {
  const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH']);

  return function xssInputGuard(req, res, next) {
    if (!WRITE_METHODS.has(req.method) || !req.body) return next();

    const unsafeField = findUnsafeXssField(req.body, { allowRichHtmlFields });
    if (unsafeField) {
      return res.status(400).json({
        success: false,
        error: `Trường '${unsafeField}' chứa thẻ HTML hoặc mã kịch bản không hợp lệ (bị chặn để bảo vệ chống XSS).`,
        message: `Trường '${unsafeField}' chứa thẻ HTML hoặc mã kịch bản không hợp lệ (bị chặn để bảo vệ chống XSS).`,
        code: 'XSS_INPUT_BLOCKED'
      });
    }

    return next();
  };
}

export const lecturerXssGuard = createXssInputGuard({ allowRichHtmlFields: false });
export const adminXssGuard    = createXssInputGuard({ allowRichHtmlFields: true });
