import bcrypt from 'bcryptjs';
import { Role, TenantStatus } from '../../types/enums';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';

export const tenantsService = {
  async listTenants() {
    const tenants = await prisma.tenant.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        plan: {
          select: { id: true, name: true, slug: true, priceMonthly: true },
        },
        _count: {
          select: { users: true, projects: true, apiKeys: true },
        },
      },
    });

    return tenants.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      status: t.status,
      plan: t.plan,
      counts: t._count,
      createdAt: t.createdAt,
    }));
  },

  async createTenant(input: {
    name: string;
    slug: string;
    planId: string;
    adminFullName: string;
    adminEmail: string;
    adminPassword: string;
  }) {
    const plan = await prisma.subscriptionPlan.findUnique({ where: { id: input.planId } });
    if (!plan) {
      throw new AppError('Subscription plan not found', 404, 'PLAN_NOT_FOUND');
    }

    const passwordHash = await bcrypt.hash(input.adminPassword, 10);

    return prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: input.name,
          slug: input.slug,
          planId: plan.id,
        },
        include: { plan: true },
      });

      const adminUser = await tx.user.create({
        data: {
          email: input.adminEmail,
          fullName: input.adminFullName,
          passwordHash,
          role: Role.TENANT_ADMIN,
          tenantId: tenant.id,
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
        },
      });

      return { tenant, adminUser };
    });
  },

  async updateTenant(
    tenantId: string,
    input: { planId?: string; status?: TenantStatus; name?: string }
  ) {
    const existing = await prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!existing) {
      throw new AppError('Tenant not found', 404, 'TENANT_NOT_FOUND');
    }

    if (input.planId) {
      const plan = await prisma.subscriptionPlan.findUnique({ where: { id: input.planId } });
      if (!plan) {
        throw new AppError('Subscription plan not found', 404, 'PLAN_NOT_FOUND');
      }
    }

    return prisma.tenant.update({
      where: { id: tenantId },
      data: {
        ...(input.planId ? { planId: input.planId } : {}),
        ...(input.status ? { status: input.status } : {}),
        ...(input.name ? { name: input.name } : {}),
      },
      include: {
        plan: { select: { id: true, name: true, slug: true } },
      },
    });
  },
};
