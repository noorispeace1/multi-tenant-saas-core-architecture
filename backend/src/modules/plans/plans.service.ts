import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';

export const plansService = {
  async listPlans() {
    const plans = await prisma.subscriptionPlan.findMany({
      orderBy: { priceMonthly: 'asc' },
      include: {
        planFeatures: {
          include: { feature: true },
          orderBy: { feature: { key: 'asc' } },
        },
        _count: {
          select: { tenants: true },
        },
      },
    });

    return plans.map((plan) => ({
      id: plan.id,
      name: plan.name,
      slug: plan.slug,
      description: plan.description,
      priceMonthly: plan.priceMonthly,
      isActive: plan.isActive,
      tenantCount: plan._count.tenants,
      features: plan.planFeatures.map((pf) => ({
        featureId: pf.featureId,
        key: pf.feature.key,
        name: pf.feature.name,
        description: pf.feature.description,
        isEnabled: pf.isEnabled,
      })),
    }));
  },

  async listFeatures() {
    return prisma.feature.findMany({
      orderBy: { key: 'asc' },
    });
  },

  async createPlan(input: {
    name: string;
    slug: string;
    description?: string;
    priceMonthly: number;
  }) {
    const allFeatures = await prisma.feature.findMany();

    const plan = await prisma.subscriptionPlan.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description,
        priceMonthly: input.priceMonthly,
        planFeatures: {
          create: allFeatures.map((f) => ({
            featureId: f.id,
            isEnabled: f.key === 'projects',
          })),
        },
      },
      include: {
        planFeatures: {
          include: { feature: true },
        },
      },
    });

    return plan;
  },

  async togglePlanFeature(planId: string, featureId: string, isEnabled: boolean) {
    const [plan, feature] = await Promise.all([
      prisma.subscriptionPlan.findUnique({ where: { id: planId } }),
      prisma.feature.findUnique({ where: { id: featureId } }),
    ]);

    if (!plan) {
      throw new AppError('Subscription plan not found', 404, 'PLAN_NOT_FOUND');
    }
    if (!feature) {
      throw new AppError('Feature not found', 404, 'FEATURE_NOT_FOUND');
    }

    const updated = await prisma.planFeature.upsert({
      where: { planId_featureId: { planId, featureId } },
      update: { isEnabled },
      create: { planId, featureId, isEnabled },
      include: { feature: true, plan: true },
    });

    return {
      planId: updated.planId,
      planName: updated.plan.name,
      featureId: updated.featureId,
      featureKey: updated.feature.key,
      featureName: updated.feature.name,
      isEnabled: updated.isEnabled,
    };
  },
};
