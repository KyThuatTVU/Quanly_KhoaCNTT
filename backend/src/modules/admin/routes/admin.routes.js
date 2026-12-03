/**
 * src/modules/admin/routes/admin.routes.js
 * Route definitions for the Admin module.
 * Enforces RBAC (SUPER_ADMIN) on privileged entities and upload throttling.
 */
import { Router }          from 'express';
import rateLimit           from 'express-rate-limit';
import { AdminController } from '../controllers/admin.controller.js';
import { uploadSingle }    from '../../../middleware/upload.middleware.js';
import { requireSuperAdmin } from '../../auth/middleware/requireAdmin.js';
import { SUPER_ADMIN_ONLY_ENTITIES } from '../../../constants/index.js';

const router = Router();

// Upload Rate Limiter (tối đa 30 ảnh / 15 phút / IP)
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Bạn đã tải lên quá nhiều tệp. Vui lòng thử lại sau ít phút.'
  }
});

// RBAC Guard for privileged entities (e.g. adminAccounts requires SUPER_ADMIN)
function guardPrivilegedEntity(req, res, next) {
  const { entity } = req.params;
  if (SUPER_ADMIN_ONLY_ENTITIES.has(entity)) {
    return requireSuperAdmin(req, res, next);
  }
  return next();
}

// ── File Upload ────────────────────────────────────────────────────────────────
// POST /api/v1/admin/upload
// Must be defined BEFORE the generic /:entity route to avoid capture conflict
router.post('/upload', uploadLimiter, uploadSingle, AdminController.uploadImage);

// ── Generic CRUD ──────────────────────────────────────────────────────────────
router.get   ('/:entity',     guardPrivilegedEntity, AdminController.getList);
router.post  ('/:entity',     guardPrivilegedEntity, AdminController.createItem);
router.put   ('/:entity/:id', guardPrivilegedEntity, AdminController.updateItem);
router.delete('/:entity/:id', guardPrivilegedEntity, AdminController.deleteItem);

export default router;
