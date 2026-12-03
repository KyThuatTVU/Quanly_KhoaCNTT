/**
 * src/modules/admin/routes/public.routes.js
 * Route definitions for public readable endpoints (no authentication required).
 * Enforces strict public entity whitelist (blocks private/account tables) and
 * tiered Cache-Aside TTLs based on data volatility.
 */
import { Router }               from 'express';
import { AdminController }      from '../controllers/admin.controller.js';
import { publicCacheMiddleware } from '../../../common/cache/memoryCache.js';
import { sseBroadcaster }       from '../../../common/utils/sseBroadcaster.js';
import { PRIVATE_ENTITIES, PUBLIC_CACHE_TTL_MAP } from '../../../constants/index.js';

const router = Router();

/**
 * Guard blocking private / internal entities (adminAccounts, lecturerAccounts)
 * from ever being served through public endpoints.
 */
function guardPublicEntity(req, res, next) {
  const { entity } = req.params;
  if (PRIVATE_ENTITIES.has(entity)) {
    return res.status(403).json({
      success: false,
      error: 'Tài nguyên này yêu cầu quyền quản trị và không được phép truy cập công khai.'
    });
  }
  return next();
}

function resolvePublicTtl(req) {
  const entity = req.params?.entity;
  return PUBLIC_CACHE_TTL_MAP[entity] || 60;
}

function getLegacyEntityHandler(entity) {
  return (req, res, next) => {
    req.params.entity = entity;
    return AdminController.getList(req, res, next);
  };
}

// GET /api/v1/public/events -> Real-Time Server-Sent Events stream for public clients
router.get('/events', (req, res) => sseBroadcaster.subscribeClient(req, res));

// Backwards-compatible aliases for older frontend bundles (5 min TTL for overview)
router.get('/overview', publicCacheMiddleware(PUBLIC_CACHE_TTL_MAP.aboutOverview || 300), getLegacyEntityHandler('aboutOverview'));
router.get('/overview/highlights', publicCacheMiddleware(PUBLIC_CACHE_TTL_MAP.aboutHighlights || 300), getLegacyEntityHandler('aboutHighlights'));

// GET /api/v1/public/:entity -> strictly whitelisted public read with tiered in-memory caching
router.get('/:entity', guardPublicEntity, publicCacheMiddleware(resolvePublicTtl), AdminController.getList);

export default router;
