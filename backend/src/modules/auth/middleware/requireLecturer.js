/**
 * src/modules/auth/middleware/requireLecturer.js
 * Middleware bảo vệ các route chỉ dành cho Giảng viên đã đăng nhập.
 * Xác thực JWT (HS256), đồng thời kiểm tra trạng thái tài khoản & Password Fingerprint
 * (có cache ngắn 30s) để vô hiệu hóa tức thì các token cũ khi đổi mật khẩu hoặc bị khóa.
 */
import { LecturerAuthService } from '../services/lecturerAuth.service.js';
import { AuthRepository } from '../repositories/auth.repository.js';
import { computePasswordFingerprint, safeEqual } from '../../../common/utils/security.js';

const lecturerAuthCache = new Map();
const CACHE_TTL_MS = 30 * 1000;

export function invalidateLecturerAuthCache(accountId = null) {
  if (accountId !== null && accountId !== undefined) {
    lecturerAuthCache.delete(Number(accountId));
  } else {
    lecturerAuthCache.clear();
  }
}

async function getFreshLecturerAccount(accountId) {
  const id = Number(accountId);
  const cached = lecturerAuthCache.get(id);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.account;
  }
  const account = await AuthRepository.findLecturerAccountById(id);
  lecturerAuthCache.set(id, { account, expiresAt: Date.now() + CACHE_TTL_MS });
  return account;
}

export async function requireLecturer(req, res, next) {
  // Ưu tiên cookie httpOnly, fallback sang Authorization header (dev cross-port)
  let token = req.cookies?.lecturer_token;

  if (!token) {
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Phiên làm việc hết hạn. Vui lòng đăng nhập lại.',
      code: 'UNAUTHORIZED'
    });
  }

  let decoded;
  try {
    decoded = LecturerAuthService.verifyToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.',
        code: 'TOKEN_EXPIRED'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Token không hợp lệ. Vui lòng đăng nhập lại.',
      code: 'INVALID_TOKEN'
    });
  }

  try {
    const account = await getFreshLecturerAccount(decoded.id);
    if (!account || Number(account.trang_thai) === 0) {
      lecturerAuthCache.delete(Number(decoded.id));
      return res.status(401).json({
        success: false,
        message: 'Tài khoản đã bị khóa hoặc không còn tồn tại. Vui lòng đăng nhập lại.',
        code: 'ACCOUNT_REVOKED'
      });
    }

    // Verify Password Fingerprint (instant global revocation when password changes)
    if (decoded.pwdFp) {
      const expectedFp = computePasswordFingerprint(account.mat_khau_hash);
      if (!safeEqual(decoded.pwdFp, expectedFp)) {
        lecturerAuthCache.delete(Number(decoded.id));
        return res.status(401).json({
          success: false,
          message: 'Mật khẩu đã thay đổi. Vui lòng đăng nhập lại.',
          code: 'SESSION_REVOKED'
        });
      }
    }

    // Enforce mandatory password change before allowing profile/entity API access
    const isPasswordChangeAllowedRoute =
      req.originalUrl.startsWith('/api/auth/lecturer/change-password') ||
      req.originalUrl.startsWith('/api/auth/lecturer/logout') ||
      req.originalUrl.startsWith('/api/auth/lecturer/me');

    if (Number(account.phai_doi_mat_khau) === 1 && !isPasswordChangeAllowedRoute) {
      return res.status(403).json({
        success: false,
        message: 'Bạn phải đổi mật khẩu lần đầu trước khi sử dụng hệ thống.',
        code: 'MUST_CHANGE_PASSWORD'
      });
    }

    req.lecturerUser = decoded;
    return next();
  } catch (err) {
    return res.status(503).json({
      success: false,
      message: 'Không thể xác minh phiên đăng nhập lúc này.',
      code: 'AUTH_UNAVAILABLE'
    });
  }
}
