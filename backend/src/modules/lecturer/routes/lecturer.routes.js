/**
 * src/modules/lecturer/routes/lecturer.routes.js
 * Routes cho Giảng viên — tất cả đều cần xác thực
 */
import { Router }             from 'express';
import rateLimit              from 'express-rate-limit';
import { LecturerController } from '../controllers/lecturer.controller.js';
import { requireLecturer }    from '../../auth/middleware/requireLecturer.js';
import { uploadSingle }       from '../../../middleware/upload.middleware.js';

const router = Router();

const lecturerUploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Bạn đã tải ảnh lên quá nhiều lần. Vui lòng thử lại sau 15 phút.'
  }
});

// Tất cả routes đều cần đăng nhập
router.use(requireLecturer);

// GET  /api/lecturer/profile  → Xem hồ sơ bản thân
router.get('/profile', LecturerController.getProfile);

// PUT  /api/lecturer/profile  → Cập nhật hồ sơ bản thân
router.put('/profile', LecturerController.updateProfile);

// ── Scoped Generic CRUD for Lecturer's Own Data ────────────────────────────────
router.get('/my/:entity', LecturerController.getMyEntityList);
router.post('/my/:entity', LecturerController.createMyEntityItem);
router.put('/my/:entity/:id', LecturerController.updateMyEntityItem);
router.delete('/my/:entity/:id', LecturerController.deleteMyEntityItem);

// POST /api/lecturer/upload   → Upload ảnh đại diện bản thân
router.post('/upload', lecturerUploadLimiter, uploadSingle, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn một file ảnh để tải lên!' });
    }
    const { default: path } = await import('path');
    const uploadedUrl = `assets/images/uploads/${path.basename(req.file.filename)}`;

    // Cập nhật ảnh đại diện trong DB
    const nhanVienId = req.lecturerUser.nhanVienId;
    const { default: pool } = await import('../../../database/index.js');
    await pool.query(
      'UPDATE nhan_vien SET anh_ca_nhan_url = ?, ngay_cap_nhat = NOW() WHERE id = ?',
      [uploadedUrl, nhanVienId]
    );
    res.json({ success: true, url: uploadedUrl, message: 'Cập nhật ảnh đại diện thành công.' });
  } catch (err) {
    console.error('[Lecturer] upload error:', err);
    res.status(500).json({ success: false, message: 'Lỗi khi upload ảnh.' });
  }
});

export default router;
