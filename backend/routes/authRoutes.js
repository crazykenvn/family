import { Router } from 'express';
import { z } from 'zod';
import {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  requestEmailVerification,
  confirmEmailVerification,
  refreshToken
} from '../controllers/authController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import { asyncRoute } from '../utils/asyncRoute.js';
import { validateBody } from '../utils/validate.js';

const router = Router();

const registerSchema = z
  .object({
    username: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    full_name: z.string().min(1).optional(),
    fullName: z.string().min(1).optional(),
    avatar_url: z.string().optional().nullable(),
    avatarUrl: z.string().optional().nullable()
  })
  .passthrough()
  .superRefine((data, ctx) => {
    if (!data.full_name && !data.fullName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['full_name'],
        message: 'full_name is required'
      });
    }
  });

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const forgotPasswordSchema = z.object({
  email: z.string().email()
});

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  new_password: z.string().min(6).optional(),
  newPassword: z.string().min(6).optional()
}).passthrough().superRefine((data, ctx) => {
  if (!data.new_password && !data.newPassword) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['new_password'], message: 'new_password is required' });
  }
});

const confirmEmailSchema = z.object({
  token: z.string().min(1)
});

const refreshSchema = z.object({
  refresh_token: z.string().min(1).optional(),
  refreshToken: z.string().min(1).optional()
}).passthrough().superRefine((data, ctx) => {
  if (!data.refresh_token && !data.refreshToken) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['refresh_token'], message: 'refresh_token is required' });
  }
});

const logoutSchema = z
  .object({
    refresh_token: z.string().min(1).optional(),
    refreshToken: z.string().min(1).optional()
  })
  .passthrough();

router.post('/register', validateBody(registerSchema), asyncRoute(register));
router.post('/login', validateBody(loginSchema), asyncRoute(login));
router.post('/logout', authMiddleware, validateBody(logoutSchema), asyncRoute(logout));
router.post('/password/forgot', validateBody(forgotPasswordSchema), asyncRoute(forgotPassword));
router.post('/password/reset', validateBody(resetPasswordSchema), asyncRoute(resetPassword));
router.post('/email/verify/request', authMiddleware, asyncRoute(requestEmailVerification));
router.post('/email/verify/confirm', validateBody(confirmEmailSchema), asyncRoute(confirmEmailVerification));
router.post('/refresh', validateBody(refreshSchema), asyncRoute(refreshToken));

export default router;
