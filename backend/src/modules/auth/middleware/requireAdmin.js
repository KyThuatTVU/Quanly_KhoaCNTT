/**
 * src/modules/auth/middleware/requireAdmin.js
 * Middleware bảo vệ các route chỉ dành cho Admin.
 * Xác thực session Google OAuth, đồng thời đối chiếu trạng thái & quyền hạn
 * mới nhất từ DB (có cache ngắn 30s) để thu hồi tức thì nếu tài khoản bị khóa.
 */
import config from '../../../config/index.js';
import { AdminAuthService } from '../services/adminAuth.service.js';

const adminProfileCache = new Map();
const CACHE_TTL_MS = 30 * 1000;

export function invalidateAdminAuthCache(adminId = null) {
  if (adminId !== null && adminId !== undefined) {
    adminProfileCache.delete(Number(adminId));
  } else {
    adminProfileCache.clear();
  }
}

async function getFreshAdminProfile(adminId) {
  const id = Number(adminId);
  const cached = adminProfileCache.get(id);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.profile;
  }
  const profile = await AdminAuthService.getAdminProfile(id);
  adminProfileCache.set(id, { profile, expiresAt: Date.now() + CACHE_TTL_MS });
  return profile;
}

export async function requireAdmin(req, res, next) {
  if (!req.session || !req.session.adminUser) {
    return res.status(401).json({
      success: false,
      message: 'Bạn chưa đăng nhập. Vui lòng đăng nhập bằng tài khoản Admin Google.',
      redirectTo: config.frontend.adminLogin
    });
  }

  const sessionAdmin = req.session.adminUser;

  try {
    // Re-verify live status & role from DB (30s bounded cache)
    const liveAdmin = await getFreshAdminProfile(sessionAdmin.id);
    const isBlocked = !liveAdmin || Number(liveAdmin.trang_thai) === 0 || Number(sessionAdmin.trangThai) === 0;

    if (isBlocked) {
      adminProfileCache.delete(Number(sessionAdmin.id));
      req.session.destroy(() => {});
      res.clearCookie('tvu.sid', { path: '/' });
      return res.status(403).json({
        success: false,
        message: 'Tài khoản Admin đã bị khóa hoặc không còn hiệu lực.',
        redirectTo: config.frontend.adminLogin
      });
    }

    // Keep session role/status synced with DB
    const normalizedAdmin = {
      ...sessionAdmin,
      quyenHan: liveAdmin.quyen_han,
      trangThai: liveAdmin.trang_thai
    };
    req.session.adminUser = normalizedAdmin;
    req.adminUser = normalizedAdmin;
    return next();
  } catch (err) {
    // Fail-closed: do not silently grant access if DB verification fails
    return res.status(503).json({
      success: false,
      message: 'Không thể xác minh trạng thái tài khoản quản trị lúc này.'
    });
  }
}

/**
 * RBAC Middleware: Only allows SUPER_ADMIN to perform privileged operations
 * (such as managing admin accounts).
 */
export function requireSuperAdmin(req, res, next) {
  const role = String(req.adminUser?.quyenHan || req.adminUser?.quyen_han || '').toUpperCase();
  if (role !== 'SUPER_ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Thao tác này chỉ dành cho tài khoản SUPER_ADMIN.'
    });
  }
  return next();
}
