import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { healthService } from './health.service.js';

export const healthRouter = Router();

healthRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const status = await healthService.getStatus();
    res.json(status);
  })
);
