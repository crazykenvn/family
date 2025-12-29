import { Router } from 'express';
import { z } from 'zod';
import {
  createFamily,
  listFamilies,
  listNearbyFamilies,
  getFamily,
  updateFamily,
  deleteFamily
} from '../controllers/familyController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import { asyncRoute } from '../utils/asyncRoute.js';
import { requireFamilyPermission } from '../middlewares/permissionMiddleware.js';
import { validateBody, validateParams, validateQuery } from '../utils/validate.js';
import { cacheResponse } from '../middlewares/cacheMiddleware.js';

const router = Router();

const booleanish = z.preprocess((value) => {
  if (value === undefined || value === null || value === '') return value;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', '1', 'yes'].includes(normalized)) return true;
    if (['false', '0', 'no'].includes(normalized)) return false;
  }
  return value;
}, z.boolean());

const createFamilySchema = z
  .object({
    family_name: z.string().min(1).optional(),
    familyName: z.string().min(1).optional(),
    address: z.string().optional().nullable(),
    province_id: z.string().uuid().optional().nullable(),
    provinceId: z.string().uuid().optional().nullable(),
    commune_id: z.string().uuid().optional().nullable(),
    communeId: z.string().uuid().optional().nullable(),
    legacy_province_id: z.string().uuid().optional().nullable(),
    legacyProvinceId: z.string().uuid().optional().nullable(),
    legacy_district_id: z.string().uuid().optional().nullable(),
    legacyDistrictId: z.string().uuid().optional().nullable(),
    legacy_commune_id: z.string().uuid().optional().nullable(),
    legacyCommuneId: z.string().uuid().optional().nullable(),
    is_public: booleanish.optional(),
    isPublic: booleanish.optional()
  })
  .passthrough()
  .superRefine((data, ctx) => {
    if (!data.family_name && !data.familyName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['family_name'],
        message: 'family_name is required'
      });
    }
  });

const updateFamilySchema = z
  .object({
    family_name: z.string().min(1).optional(),
    familyName: z.string().min(1).optional(),
    address: z.string().optional().nullable(),
    province_id: z.string().uuid().optional().nullable(),
    provinceId: z.string().uuid().optional().nullable(),
    commune_id: z.string().uuid().optional().nullable(),
    communeId: z.string().uuid().optional().nullable(),
    legacy_province_id: z.string().uuid().optional().nullable(),
    legacyProvinceId: z.string().uuid().optional().nullable(),
    legacy_district_id: z.string().uuid().optional().nullable(),
    legacyDistrictId: z.string().uuid().optional().nullable(),
    legacy_commune_id: z.string().uuid().optional().nullable(),
    legacyCommuneId: z.string().uuid().optional().nullable(),
    is_public: booleanish.optional(),
    isPublic: booleanish.optional()
  })
  .passthrough()
  .superRefine((data, ctx) => {
    const hasUpdate =
      data.family_name !== undefined ||
      data.familyName !== undefined ||
      data.address !== undefined ||
      data.province_id !== undefined ||
      data.provinceId !== undefined ||
      data.commune_id !== undefined ||
      data.communeId !== undefined ||
      data.legacy_province_id !== undefined ||
      data.legacyProvinceId !== undefined ||
      data.legacy_district_id !== undefined ||
      data.legacyDistrictId !== undefined ||
      data.legacy_commune_id !== undefined ||
      data.legacyCommuneId !== undefined ||
      data.is_public !== undefined ||
      data.isPublic !== undefined;

    if (!hasUpdate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['(root)'],
        message: 'No fields to update'
      });
    }
  });

const idParamSchema = z.object({
  id: z.string().uuid()
});

const nearbyQuerySchema = z
  .object({
    commune_id: z.string().uuid().optional(),
    communeId: z.string().uuid().optional(),
    province_id: z.string().uuid().optional(),
    provinceId: z.string().uuid().optional(),
    include_legacy: booleanish.optional(),
    includeLegacy: booleanish.optional(),
    limit: z.coerce.number().int().min(1).max(200).optional()
  })
  .passthrough()
  .superRefine((data, ctx) => {
    if (!data.commune_id && !data.communeId && !data.province_id && !data.provinceId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['commune_id'],
        message: 'commune_id or province_id is required'
      });
    }
  });

router.post('/create', authMiddleware, validateBody(createFamilySchema), asyncRoute(createFamily));
router.get('/', authMiddleware, cacheResponse({ prefix: 'family-list', ttl: 30 }), asyncRoute(listFamilies));
router.get(
  '/nearby',
  authMiddleware,
  validateQuery(nearbyQuerySchema),
  cacheResponse({ prefix: 'family-nearby', ttl: 30 }),
  asyncRoute(listNearbyFamilies)
);
router.get(
  '/:id',
  authMiddleware,
  validateParams(idParamSchema),
  requireFamilyPermission('view', { source: 'params', paramName: 'id' }),
  asyncRoute(getFamily)
);
router.put(
  '/:id/update',
  authMiddleware,
  validateParams(idParamSchema),
  validateBody(updateFamilySchema),
  requireFamilyPermission('edit', { source: 'params', paramName: 'id' }),
  asyncRoute(updateFamily)
);
router.delete(
  '/:id/delete',
  authMiddleware,
  validateParams(idParamSchema),
  requireFamilyPermission('admin', { source: 'params', paramName: 'id' }),
  asyncRoute(deleteFamily)
);

export default router;
