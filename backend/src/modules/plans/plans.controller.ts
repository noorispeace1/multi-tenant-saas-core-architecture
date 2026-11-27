import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { plansService } from './plans.service';

export const plansController = {
  listPlans: asyncHandler(async (_req: Request, res: Response) => {
    const plans = await plansService.listPlans();
    return sendSuccess(res, plans, 'Subscription plans retrieved');
  }),

  listFeatures: asyncHandler(async (_req: Request, res: Response) => {
    const features = await plansService.listFeatures();
    return sendSuccess(res, features, 'Platform features retrieved');
  }),

  createPlan: asyncHandler(async (req: Request, res: Response) => {
    const plan = await plansService.createPlan(req.body);
    return sendSuccess(res, plan, 'Subscription plan created', 201);
  }),

  togglePlanFeature: asyncHandler(async (req: Request, res: Response) => {
    const planId = String(req.params.planId);
    const featureId = String(req.params.featureId);
    const { isEnabled } = req.body;
    const result = await plansService.togglePlanFeature(planId, featureId, isEnabled);
    return sendSuccess(
      res,
      result,
      `Feature "${result.featureKey}" ${isEnabled ? 'enabled' : 'disabled'} for ${result.planName} plan`
    );
  }),
};
