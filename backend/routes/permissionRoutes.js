import { Router } from 'express';
import { z } from 'zod';
import { grantPermission, listPermissions } from '../controllers/permissionController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import { asyncRoute } from '../utils/asyncRoute.js';
import { requireFamilyPermission } from '../middlewares/permissionMiddleware.js';
import { validateBody, validateParams } from '../utils/validate.js';

const router = Router();

const grantSchema = z
  .object({
    user_id: z.string().uuid().optional(),
    userId: z.string().uuid().optional(),
    family_id: z.string().uuid().optional(),
    familyId: z.string().uuid().optional(),
    permission: z.enum(['view', 'edit', 'admin'])
  })
  .passthrough()
  .superRefine((data, ctx) => {
    if (!data.user_id && !data.userId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['user_id'], message: 'user_id is required' });
    }
    if (!data.family_id && !data.familyId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['family_id'], message: 'family_id is required' });
    }
  });

const userParamSchema = z.object({
  userId: z.string().uuid()
});

router.post(
  '/grant',
  authMiddleware,
  validateBody(grantSchema),
  requireFamilyPermission('admin', { source: 'body' }),
  asyncRoute(grantPermission)
);
router.get('/:userId', authMiddleware, validateParams(userParamSchema), asyncRoute(listPermissions));

export default router;
