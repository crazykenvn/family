import { Router } from 'express';
import { z } from 'zod';
import { createMember, getMember, updateMember, deleteMember } from '../controllers/memberController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import { asyncRoute } from '../utils/asyncRoute.js';
import { requireFamilyPermission, requireMemberPermission } from '../middlewares/permissionMiddleware.js';
import { validateBody, validateParams } from '../utils/validate.js';

const router = Router();

const createMemberSchema = z
  .object({
    family_id: z.string().uuid().optional(),
    familyId: z.string().uuid().optional(),
    full_name: z.string().min(1).optional(),
    fullName: z.string().min(1).optional(),
    date_of_birth: z.string().optional().nullable(),
    date_of_death: z.string().optional().nullable(),
    gender: z.enum(['male', 'female']).optional().nullable(),
    occupation: z.string().optional().nullable(),
    address: z.string().optional().nullable(),
    photo_url: z.string().optional().nullable(),
    photoUrl: z.string().optional().nullable(),
    parent_id: z.string().uuid().optional().nullable(),
    parentId: z.string().uuid().optional().nullable(),
    order_of_birth: z.coerce.number().int().optional().nullable(),
    orderOfBirth: z.coerce.number().int().optional().nullable(),
    relationship: z.enum(['parent', 'spouse', 'child', 'sibling']).optional().nullable()
  })
  .passthrough()
  .superRefine((data, ctx) => {
    if (!data.family_id && !data.familyId) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['family_id'], message: 'family_id is required' });
    }
    if (!data.full_name && !data.fullName) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['full_name'], message: 'full_name is required' });
    }
  });

const updateMemberSchema = z
  .object({
    full_name: z.string().min(1).optional(),
    fullName: z.string().min(1).optional(),
    date_of_birth: z.string().optional().nullable(),
    dateOfBirth: z.string().optional().nullable(),
    date_of_death: z.string().optional().nullable(),
    dateOfDeath: z.string().optional().nullable(),
    gender: z.enum(['male', 'female']).optional().nullable(),
    occupation: z.string().optional().nullable(),
    address: z.string().optional().nullable(),
    photo_url: z.string().optional().nullable(),
    photoUrl: z.string().optional().nullable(),
    parent_id: z.string().uuid().optional().nullable(),
    parentId: z.string().uuid().optional().nullable(),
    order_of_birth: z.coerce.number().int().optional().nullable(),
    orderOfBirth: z.coerce.number().int().optional().nullable(),
    relationship: z.enum(['parent', 'spouse', 'child', 'sibling']).optional().nullable()
  })
  .passthrough()
  .superRefine((data, ctx) => {
    const hasUpdate = Object.values({
      full_name: data.full_name,
      fullName: data.fullName,
      date_of_birth: data.date_of_birth,
      dateOfBirth: data.dateOfBirth,
      date_of_death: data.date_of_death,
      dateOfDeath: data.dateOfDeath,
      gender: data.gender,
      occupation: data.occupation,
      address: data.address,
      photo_url: data.photo_url,
      photoUrl: data.photoUrl,
      parent_id: data.parent_id,
      parentId: data.parentId,
      order_of_birth: data.order_of_birth,
      orderOfBirth: data.orderOfBirth,
      relationship: data.relationship
    }).some((value) => value !== undefined);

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

router.post(
  '/create',
  authMiddleware,
  validateBody(createMemberSchema),
  requireFamilyPermission('edit', { source: 'body' }),
  asyncRoute(createMember)
);
router.get('/:id', authMiddleware, validateParams(idParamSchema), requireMemberPermission('view'), asyncRoute(getMember));
router.put(
  '/:id/update',
  authMiddleware,
  validateParams(idParamSchema),
  validateBody(updateMemberSchema),
  requireMemberPermission('edit'),
  asyncRoute(updateMember)
);
router.delete(
  '/:id/delete',
  authMiddleware,
  validateParams(idParamSchema),
  requireMemberPermission('edit'),
  asyncRoute(deleteMember)
);

export default router;
