import { Router } from 'express';
import authMiddleware from '../middlewares/authMiddleware.js';
import { requireFamilyPermission } from '../middlewares/permissionMiddleware.js';
import { asyncRoute } from '../utils/asyncRoute.js';
import { getCaseByFamily, getCaseTree, getCaseGraph } from '../controllers/familyCaseController.js';
import { cacheResponse } from '../middlewares/cacheMiddleware.js';
import { validateParams } from '../utils/validate.js';
import { z } from 'zod';

const router = Router();

const idParamSchema = z.object({
  id: z.string().uuid()
});

const caseParamSchema = z.object({
  caseId: z.string().uuid()
});

router.get(
  '/by-family/:id',
  authMiddleware,
  validateParams(idParamSchema),
  requireFamilyPermission('view', { source: 'params', paramName: 'id' }),
  cacheResponse({ prefix: 'case-by-family', ttl: 60 }),
  asyncRoute(getCaseByFamily)
);

router.get(
  '/:caseId/tree',
  authMiddleware,
  validateParams(caseParamSchema),
  cacheResponse({ prefix: 'case-tree', ttl: 60 }),
  asyncRoute(getCaseTree)
);
router.get(
  '/:caseId/graph',
  authMiddleware,
  validateParams(caseParamSchema),
  cacheResponse({ prefix: 'case-graph', ttl: 60 }),
  asyncRoute(getCaseGraph)
);

export default router;
