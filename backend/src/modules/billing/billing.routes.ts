import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { resolveTenant } from '../../middlewares/tenant.middleware';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../../utils/AppError';
import { sendSuccess } from '../../utils/response';
import { recordAuditLog } from '../../utils/auditLog';
import { Role } from '../../types/enums';

const router = Router();

const checkoutSchema = z.object({
  body: z.object({
    planSlug: z.string().min(1, 'Subscription plan slug is required').trim().toLowerCase(),
    billingCycle: z.enum(['monthly', 'yearly']).optional().default('monthly'),
    billingEmail: z.string().email().optional(),
    cardLast4: z.string().max(4).optional(),
  }),
});

router.use(authenticate, resolveTenant, authorize(Role.TENANT_ADMIN, Role.SUPER_ADMIN));

/**
 * POST /api/v1/tenant/billing/checkout
 * Upgrades or changes the authenticated tenant's subscription plan and immediately returns enabledFeatures.
 */
router.post(
  '/checkout',
  validate(checkoutSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { planSlug, billingCycle, billingEmail, cardLast4 } = req.body;
    const tenantId = req.tenantId!;

    const plan = await prisma.subscriptionPlan.findUnique({
      where: { slug: planSlug },
      include: {
        planFeatures: {
          where: { isEnabled: true },
          include: { feature: true },
        },
      },
    });

    if (!plan || !plan.isActive) {
      throw new AppError('Selected subscription plan is not available', 404, 'PLAN_NOT_FOUND');
    }

    const updatedTenant = await prisma.tenant.update({
      where: { id: tenantId },
      data: { planId: plan.id },
      include: {
        plan: {
          select: { id: true, name: true, slug: true, priceMonthly: true },
        },
      },
    });

    const enabledFeatures = plan.planFeatures.map((pf) => pf.feature.key);

    await recordAuditLog({
      tenantId,
      userId: req.user!.id,
      action: 'SUBSCRIPTION_UPDATED',
      resource: 'SubscriptionPlan',
      metadata: {
        planSlug: plan.slug,
        planName: plan.name,
        billingCycle,
        billingEmail: billingEmail || req.user!.email,
        ...(cardLast4 ? { cardLast4 } : {}),
      },
    });

    return sendSuccess(
      res,
      {
        tenant: {
          id: updatedTenant.id,
          name: updatedTenant.name,
          slug: updatedTenant.slug,
          plan: updatedTenant.plan,
        },
        billingCycle,
        enabledFeatures,
      },
      `Successfully switched to the ${plan.name} plan`
    );
  })
);

export const billingRoutes = router;
