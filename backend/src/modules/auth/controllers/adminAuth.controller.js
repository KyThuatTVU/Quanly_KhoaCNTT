/**
 * src/modules/auth/controllers/adminAuth.controller.js
 * HTTP handlers cho Admin Google OAuth authentication.
 * Hardened: Session Regeneration (anti-Session Fixation), đúng tên cookie tvu.sid,
 * và escape URL an toàn khi redirect.
 */
import crypto from 'crypto';
import passport from 'passport';
import { AdminAuthService } from '../services/adminAuth.service.js';
import config from '../../../config/index.js';
import { safeEqual } from '../../../common/utils/security.js';

const OAUTH_STATE_TTL_MS = 10 * 60 * 1000; // 10 phút

export function isLocalRequest(req) {
  const host = req.get('host') || '';
  return host.includes('localhost') || host.includes('127.0.0.1');
}

export function getGoogleCallbackUrl(req) {
  return isLocalRequest(req)
    ? 'http://localhost:5000/auth/google/callback'
    : `${req.protocol}://${req.get('host')}/auth/google/callback`;
}

export function getFrontendUrl(req, path) {
  if (isLocalRequest(req)) {
    if (path === config.frontend.adminLoginPath || path === '/admin-login') {
      return config.frontend.adminLogin;
    }
    if (path === config.frontend.adminDashboardPath || path === '/admin/' || path === '/admin') {
      return config.frontend.adminDashboard;
    }
    return `http://localhost:5500${path}`;
  }

  return `${req.protocol}://${req.get('host')}${path}`;
}

export const AdminAuthController = {

  /**
   * GET /auth/google
   * Bắt đầu flow Google OAuth kèm tham số state chống Login CSRF
   */
  initiateGoogleAuth(req, res, next) {
    if (!req.session) {
      console.error('[AdminAuth] Session middleware chưa sẵn sàng để tạo OAuth state.');
      return res.redirect('/auth/google/failed?code=session_error');
    }

    const oauthState = crypto.randomBytes(32).toString('hex');
    req.session.oauthState = {
      value: oauthState,
      expiresAt: Date.now() + OAUTH_STATE_TTL_MS
    };

    // Lưu session vào store (MySQL) trước khi redirect sang Google để tránh race condition ở Cluster mode
    req.session.save((saveErr) => {
      if (saveErr) {
        console.error('[AdminAuth] Lỗi lưu OAuth state vào session:', saveErr);
        return res.redirect('/auth/google/failed?code=session_error');
      }

      return passport.authenticate('google', {
        scope: ['profile', 'email'],
        prompt: 'select_account',
        state: oauthState,
        callbackURL: getGoogleCallbackUrl(req)
      })(req, res, next);
    });
  },

  /**
   * Middleware xác minh tham số state trên /auth/google/callback (chống Login CSRF & Replay)
   */
  verifyOAuthState(req, res, next) {
    const incomingState = typeof req.query?.state === 'string' ? req.query.state : '';
    const storedState = req.session?.oauthState;

    // Xóa state ngay lập tức (dùng 1 lần duy nhất)
    if (req.session) {
      delete req.session.oauthState;
    }

    const isValid = Boolean(
      incomingState &&
      storedState &&
      typeof storedState.value === 'string' &&
      Number.isFinite(storedState.expiresAt) &&
      Date.now() <= storedState.expiresAt &&
      safeEqual(incomingState, storedState.value)
    );

    if (!isValid) {
      console.warn('⚠️ [GoogleAuth] Từ chối callback do tham số state thiếu, sai hoặc đã hết hạn.');
      if (req.session) {
        return req.session.save(() => res.redirect('/auth/google/failed?code=invalid_state'));
      }
      return res.redirect('/auth/google/failed?code=invalid_state');
    }

    return next();
  },

  /**
   * GET /auth/google/callback
   * Google OAuth callback — tái tạo session ID mới chống Session Fixation
   */
  async googleCallback(req, res) {
    const adminLoginUrl = getFrontendUrl(req, config.frontend.adminLoginPath);
    const dashboardUrl = getFrontendUrl(req, config.frontend.adminDashboardPath);

    try {
      const admin = req.user;
      if (!admin) {
        return res.redirect(`${adminLoginUrl}?error=auth_failed`);
      }

      const adminUserData = {
        id:        admin.id,
        email:     admin.email,
        hoTen:     admin.ho_ten,
        avatarUrl: admin.avatar_url,
        quyenHan:  admin.quyen_han,
        trangThai: admin.trang_thai
      };

      // Regenerate session ID after authentication to prevent Session Fixation
      req.session.regenerate((regenErr) => {
        if (regenErr) {
          console.error('[AdminAuth] Lỗi tái tạo session:', regenErr);
          return res.redirect(`${adminLoginUrl}?error=session_error`);
        }

        req.session.adminUser = adminUserData;

        req.session.save((saveErr) => {
          if (saveErr) {
            console.error('[AdminAuth] Lỗi lưu session:', saveErr);
            return res.redirect(`${adminLoginUrl}?error=session_error`);
          }
          // Safe JSON-encoded redirect URL (prevents reflected XSS via Host header)
          const safeUrlLiteral = JSON.stringify(dashboardUrl);
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.send(`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Đăng nhập thành công...</title>
</head>
<body>
  <p>Đang chuyển hướng vào Dashboard...</p>
  <script>
    window.location.replace(${safeUrlLiteral});
  </script>
</body>
</html>`);
        });
      });
    } catch (err) {
      console.error('[AdminAuth] Lỗi callback:', err);
      res.redirect(`${adminLoginUrl}?error=auth_failed`);
    }
  },

  /**
   * POST /api/auth/admin/logout
   * Đăng xuất admin — hủy session & xóa đúng cookie 'tvu.sid'
   */
  async logout(req, res) {
    const adminId = req.session?.adminUser?.id;
    const ip = req.ip;
    const userAgent = req.headers['user-agent'];

    await AdminAuthService.logoutAdmin(adminId, ip, userAgent);

    req.session.destroy((err) => {
      if (err) {
        console.error('[AdminAuth] Lỗi xóa session:', err);
      }
      res.clearCookie('tvu.sid', {
        path: '/',
        httpOnly: true,
        secure: config.app.env === 'production',
        sameSite: config.app.env === 'production' ? 'lax' : false
      });
      res.json({ success: true, message: 'Đăng xuất thành công.' });
    });
  },

  /**
   * GET /api/auth/admin/me
   * Trả về thông tin admin hiện tại từ session
   */
  async getMe(req, res) {
    if (!req.session?.adminUser) {
      return res.status(401).json({ success: false, message: 'Chưa đăng nhập.', isLoggedIn: false });
    }
    res.json({ success: true, isLoggedIn: true, user: req.session.adminUser });
  },

  /**
   * Xử lý lỗi khi Google OAuth thất bại — trả trang 403 trực tiếp, KHÔNG redirect để tránh lộ đường dẫn Admin bí mật
   */
  handleAuthError(req, res) {
    const messages = {
      auth_failed:     'Xác thực thất bại. Vui lòng thử lại.',
      unauthorized:    'Tài khoản Google này không có quyền truy cập hệ thống quản trị.',
      session_error:   'Lỗi tạo phiên làm việc. Vui lòng thử lại.',
      account_blocked: 'Tài khoản quản trị của bạn đã bị khóa.',
      invalid_state:   'Phiên xác thực không hợp lệ hoặc đã hết hạn. Vui lòng quay lại và đăng nhập lại.'
    };
    const rawCode = String(req.query.code || '').trim();
    const msg = messages[rawCode] || messages.unauthorized;

    res.status(403).setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="vi">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Truy cập bị từ chối</title></head>
<body style="font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f8fafc;color:#0f172a;">
  <div style="max-width:420px;padding:32px;background:#fff;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.08);text-align:center;">
    <h2 style="margin:0 0 12px;color:#b91c1c;">Truy cập bị từ chối</h2>
    <p style="margin:0 0 20px;color:#475569;line-height:1.6;">${msg}</p>
    <a href="/" style="display:inline-block;padding:10px 20px;background:#0b63ce;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;">Quay về trang chủ</a>
  </div>
</body>
</html>`);
  }
};
