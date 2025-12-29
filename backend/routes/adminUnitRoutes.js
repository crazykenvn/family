import { Router } from 'express';
import { z } from 'zod';
import { asyncRoute } from '../utils/asyncRoute.js';
import { listAdminUnits, getAdminUnit, resolveMerge } from '../controllers/adminUnitController.js';
import { cacheResponse } from '../middlewares/cacheMiddleware.js';
import { validateParams, validateQuery } from '../utils/validate.js';

const router = Router();

const listQuerySchema = z.object({
  type: z.enum(['province', 'district', 'commune', 'province_group', 'commune_group']).optional(),
  parent_id: z.string().uuid().optional(),
  parentId: z.string().uuid().optional(),
  status: z.enum(['active', 'inactive']).optional(),
  q: z.string().optional()
}).passthrough();

const resolveMergeQuerySchema = z
  .object({
    from_unit_id: z.string().uuid().optional(),
    fromUnitId: z.string().uuid().optional()
  })
  .passthrough()
  .superRefine((data, ctx) => {
    if (!data.from_unit_id && !data.fromUnitId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['from_unit_id'],
        message: 'from_unit_id is required'
      });
    }
  });

const idParamSchema = z.object({
  id: z.string().uuid()
});

router.get('/', validateQuery(listQuerySchema), cacheResponse({ prefix: 'admin-units', ttl: 300 }), asyncRoute(listAdminUnits));
router.get(
  '/resolve-merge',
  validateQuery(resolveMergeQuerySchema),
  cacheResponse({ prefix: 'admin-unit-merge', ttl: 300 }),
  asyncRoute(resolveMerge)
);
router.get('/:id', validateParams(idParamSchema), cacheResponse({ prefix: 'admin-unit', ttl: 300 }), asyncRoute(getAdminUnit));

export default router;
