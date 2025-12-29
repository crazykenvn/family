import { Router } from 'express';
import { z } from 'zod';
import authMiddleware from '../middlewares/authMiddleware.js';
import { asyncRoute } from '../utils/asyncRoute.js';
import {
  createMemberLink,
  listIncomingMemberLinkRequests,
  listOutgoingMemberLinkRequests,
  acceptMemberLinkRequest,
  rejectMemberLinkRequest,
  cancelMemberLinkRequest,
  listAcceptedMemberLinksForCase
} from '../controllers/memberLinkController.js';
import { validateBody, validateParams } from '../utils/validate.js';
import { cacheResponse } from '../middlewares/cacheMiddleware.js';

const router = Router();

const createMemberLinkSchema = z
  .object({
    from_member_id: z.string().uuid().optional(),
    fromMemberId: z.string().uuid().optional(),
    member_id_1: z.string().uuid().optional(),
    memberId1: z.string().uuid().optional(),
    to_member_id: z.string().uuid().optional(),
    toMemberId: z.string().uuid().optional(),
    member_id_2: z.string().uuid().optional(),
    memberId2: z.string().uuid().optional(),
    relationship: z.enum(['spouse', 'sibling', 'parent_child']),
    parent_member_id: z.string().uuid().optional(),
    parentMemberId: z.string().uuid().optional(),
    child_member_id: z.string().uuid().optional(),
    childMemberId: z.string().uuid().optional()
  })
  .passthrough()
  .superRefine((data, ctx) => {
    const from = data.from_member_id ?? data.fromMemberId ?? data.member_id_1 ?? data.memberId1;
    const to = data.to_member_id ?? data.toMemberId ?? data.member_id_2 ?? data.memberId2;
    if (!from) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['from_member_id'], message: 'from_member_id is required' });
    }
    if (!to) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['to_member_id'], message: 'to_member_id is required' });
    }

    if (data.relationship === 'parent_child') {
      const parent = data.parent_member_id ?? data.parentMemberId;
      const child = data.child_member_id ?? data.childMemberId;
      if (!parent) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['parent_member_id'], message: 'parent_member_id is required' });
      }
      if (!child) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['child_member_id'], message: 'child_member_id is required' });
      }
    }
  });

const idParamSchema = z.object({
  id: z.string().uuid()
});

const caseParamSchema = z.object({
  caseId: z.string().uuid()
});

router.post('/create', authMiddleware, validateBody(createMemberLinkSchema), asyncRoute(createMemberLink));
router.get('/incoming', authMiddleware, cacheResponse({ prefix: 'member-link-incoming', ttl: 30 }), asyncRoute(listIncomingMemberLinkRequests));
router.get('/outgoing', authMiddleware, cacheResponse({ prefix: 'member-link-outgoing', ttl: 30 }), asyncRoute(listOutgoingMemberLinkRequests));
router.post('/:id/accept', authMiddleware, validateParams(idParamSchema), asyncRoute(acceptMemberLinkRequest));
router.post('/:id/reject', authMiddleware, validateParams(idParamSchema), asyncRoute(rejectMemberLinkRequest));
router.post('/:id/cancel', authMiddleware, validateParams(idParamSchema), asyncRoute(cancelMemberLinkRequest));

// helper (optional)
router.get(
  '/accepted/by-case/:caseId',
  authMiddleware,
  validateParams(caseParamSchema),
  cacheResponse({ prefix: 'member-link-case', ttl: 60 }),
  asyncRoute(listAcceptedMemberLinksForCase)
);

export default router;
