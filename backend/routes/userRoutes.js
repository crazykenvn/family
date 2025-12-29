import { Router } from 'express';
import { z } from 'zod';
import { updateProfile, deleteAccount } from '../controllers/userController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import { asyncRoute } from '../utils/asyncRoute.js';
import { validateBody } from '../utils/validate.js';

const router = Router();

const updateUserSchema = z
  .object({
    full_name: z.string().min(1).optional(),
    fullName: z.string().min(1).optional(),
    avatar_url: z.string().optional().nullable(),
    avatarUrl: z.string().optional().nullable(),
    password: z.string().min(6).optional()
  })
  .passthrough()
  .superRefine((data, ctx) => {
    const hasUpdate =
      data.full_name !== undefined ||
      data.fullName !== undefined ||
      data.avatar_url !== undefined ||
      data.avatarUrl !== undefined ||
      data.password !== undefined;

    if (!hasUpdate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['(root)'],
        message: 'No fields to update'
      });
    }
  });

router.put('/update', authMiddleware, validateBody(updateUserSchema), asyncRoute(updateProfile));
router.delete('/delete', authMiddleware, asyncRoute(deleteAccount));

export default router;
