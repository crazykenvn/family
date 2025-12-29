import { Router } from 'express';
import { z } from 'zod';
import {
  createConnection,
  listIncomingRequests,
  listOutgoingRequests,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  listAcceptedConnections
} from '../controllers/connectionController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import { asyncRoute } from '../utils/asyncRoute.js';
import { validateBody, validateParams } from '../utils/validate.js';
import { cacheResponse } from '../middlewares/cacheMiddleware.js';

const router = Router();

const createConnectionSchema = z
  .object({
    from_family_id: z.string().uuid().optional(),
    fromFamilyId: z.string().uuid().optional(),
    family_id_1: z.string().uuid().optional(),
    familyId1: z.string().uuid().optional(),
    to_family_id: z.string().uuid().optional(),
    toFamilyId: z.string().uuid().optional(),
    family_id_2: z.string().uuid().optional(),
    familyId2: z.string().uuid().optional(),
    relationship: z.enum(['spouse', 'sibling'])
  })
  .passthrough()
  .superRefine((data, ctx) => {
    const from = data.from_family_id ?? data.fromFamilyId ?? data.family_id_1 ?? data.familyId1;
    const to = data.to_family_id ?? data.toFamilyId ?? data.family_id_2 ?? data.familyId2;
    if (!from) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['from_family_id'], message: 'from_family_id is required' });
    }
    if (!to) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['to_family_id'], message: 'to_family_id is required' });
    }
  });

const idParamSchema = z.object({
  id: z.string().uuid()
});

router.post('/create', authMiddleware, validateBody(createConnectionSchema), asyncRoute(createConnection));
router.get('/incoming', authMiddleware, cacheResponse({ prefix: 'family-conn-incoming', ttl: 30 }), asyncRoute(listIncomingRequests));
router.get('/outgoing', authMiddleware, cacheResponse({ prefix: 'family-conn-outgoing', ttl: 30 }), asyncRoute(listOutgoingRequests));
router.get('/accepted', authMiddleware, cacheResponse({ prefix: 'family-conn-accepted', ttl: 30 }), asyncRoute(listAcceptedConnections));
router.post('/:id/accept', authMiddleware, validateParams(idParamSchema), asyncRoute(acceptRequest));
router.post('/:id/reject', authMiddleware, validateParams(idParamSchema), asyncRoute(rejectRequest));
router.post('/:id/cancel', authMiddleware, validateParams(idParamSchema), asyncRoute(cancelRequest));

export default router;
