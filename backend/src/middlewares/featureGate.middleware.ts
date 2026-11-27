import { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/database';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

/**
 * Dynamic Feature-Gating Middleware.
 * Checks whether the resolved tenant's active SubscriptionPlan has `featureKey` enabled.
 */
export function requireFeature(featureKey: string) {
  return asyncHandler(async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.tenant) {
      throw new AppError(
        'Tenant context must be resolved before checking feature access',
        500,
        'TENANT_CONTEXT_REQUIRED'
      );
    }

    const planFeature = await prisma.planFeature.findFirst({
      where: {
        planId: req.tenant.planId,
        feature: { key: featureKey },
      },
      select: { isEnabled: true },
    });

    if (!planFeature || !planFeature.isEnabled) {
      throw new AppError(
        `Feature "${featureKey}" is not enabled for your current subscription plan`,
        403,
        'FEATURE_DISABLED',
        { feature: featureKey, planId: req.tenant.planId }
      );
    }

    next();
  });
}
