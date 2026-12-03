/**
 * src/modules/auth/routes/lecturerAuth.routes.js
 * Routes cho Giảng viên authentication (Email + Password)
 */
import { Router }                   from 'express';
import rateLimit                    from 'express-rate-limit';
import { LecturerAuthController }   from '../controllers/lecturerAuth.controller.js';
import { requireLecturer }          from '../middleware/requireLecturer.js';

const router = Router();

// Brute-force login limiter: tối đa 10 lần / 15 phút / IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Quá nhiều lần đăng nhập thất bại. Vui lòng thử lại sau 15 phút.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Sensitive action limiter (đổi mật khẩu / quên mật khẩu): 10 lần / 15 phút / IP
const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Thao tác quá nhiều lần. Vui lòng thử lại sau 15 phút.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// ── Public Routes ──────────────────────────────────────────────────────────────
router.post('/login', loginLimiter, LecturerAuthController.login);
router.post('/forgot-password', sensitiveLimiter, LecturerAuthController.forgotPassword);

// ── Protected Routes (cần đăng nhập) ──────────────────────────────────────────
router.post('/logout', requireLecturer, LecturerAuthController.logout);
router.get('/me', requireLecturer, LecturerAuthController.getMe);
router.post('/change-password', sensitiveLimiter, requireLecturer, LecturerAuthController.changePassword);

export default router;
