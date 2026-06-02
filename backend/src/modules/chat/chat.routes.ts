import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { getSingleParam, requireAuthContext } from '../../utils/request.js';
import type { CreateChatInput, ListMessagesQuery } from './chat.schemas.js';
import { createChatSchema, listMessagesSchema } from './chat.schemas.js';
import { chatService } from './chat.service.js';

// 60 AI generations per user per hour. Keyed by userId (set by requireAuth
// before this router is reached) so shared IPs don't pool into one bucket.
const chatGenerationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.auth!.sub,
  message: { code: 'RATE_LIMITED', message: 'Too many AI requests. Please wait before sending another message.' }
});

export const chatRouter = Router();

chatRouter.get(
  '/patients/:id/messages',
  validate(listMessagesSchema),
  asyncHandler(async (req, res) => {
    const auth = requireAuthContext(req);
    const patientId = getSingleParam(req.params.id, 'id');
    const result = await chatService.listMessagesForPatient(auth.sub, patientId, req.query as unknown as ListMessagesQuery);
    res.json(result);
  })
);

chatRouter.post(
  '/chat',
  chatGenerationLimiter,
  validate(createChatSchema),
  asyncHandler(async (req, res) => {
    const auth = requireAuthContext(req);
    const result = await chatService.createReply(auth.sub, req.body as CreateChatInput);
    res.json(result);
  })
);
