/**
 * src/modules/auth/routes/adminAuth.routes.js
 * Routes cho Admin authentication (Google OAuth)
 */
import { Router }              from 'express';
import passport                from 'passport';
import {
  AdminAuthController,
  getGoogleCallbackUrl,
  getFrontendUrl
} from '../controllers/adminAuth.controller.js';
import { requireAdmin }        from '../middleware/requireAdmin.js';

const router = Router();

// ── Admin Frontend Redirects ──────────────────────────────────────────────────
// Cho phép người dùng gõ /admin-login hoặc /admin trên cổng Backend vẫn tự động chuyển về Frontend
router.get('/admin-login', (req, res) => {
  res.redirect(getFrontendUrl(req, '/admin-login'));
});

router.get(['/admin', '/admin/'], (req, res) => {
  res.redirect(getFrontendUrl(req, '/admin/'));
});

// ── Google OAuth Flow ──────────────────────────────────────────────────────────
// GET /auth/google → Redirect đến Google
router.get('/auth/google', AdminAuthController.initiateGoogleAuth);

// GET /auth/google/callback → Google xác thực xong gọi về đây
router.get('/auth/google/callback', (req, res, next) => {
  passport.authenticate('google', {
    callbackURL: getGoogleCallbackUrl(req)
  }, (err, user, info) => {
    if (err) {
      console.error('❌ [GoogleAuth Error]:', err);
      const msg = encodeURIComponent(err.message || 'Lỗi xác thực Google');
      return res.redirect(`/auth/google/failed?message=${msg}`);
    }
    if (!user) {
      console.warn('⚠️ [GoogleAuth Failed]:', info?.message);
      const msg = encodeURIComponent(info?.message || 'Tài khoản Google này không có quyền truy cập hệ thống quản trị.');
      return res.redirect(`/auth/google/failed?message=${msg}`);
    }
    req.logIn(user, (loginErr) => {
      if (loginErr) {
        return next(loginErr);
      }
      return AdminAuthController.googleCallback(req, res);
    });
  })(req, res, next);
});

// GET /auth/google/failed → Tài khoản không có quyền
router.get('/auth/google/failed', AdminAuthController.handleAuthError);

// ── Admin API ──────────────────────────────────────────────────────────────────
// GET  /api/auth/admin/me
router.get('/api/auth/admin/me', AdminAuthController.getMe);

// POST /api/auth/admin/logout
router.post('/api/auth/admin/logout', requireAdmin, AdminAuthController.logout);

export default router;
