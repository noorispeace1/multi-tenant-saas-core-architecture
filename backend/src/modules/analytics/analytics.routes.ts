import { Router, Request, Response } from 'express';
import { prisma } from '../../config/database';
import { authenticate } from '../../middlewares/auth.middleware';
import { resolveTenant } from '../../middlewares/tenant.middleware';
import { requireFeature } from '../../middlewares/featureGate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';

const router = Router();

router.use(authenticate, resolveTenant, requireFeature('analytics'));

/**
 * @openapi
 * /tenant/analytics:
 *   get:
 *     tags: [Tenant - Analytics]
 *     summary: Get tenant-scoped analytics metrics (requires "analytics" feature)
 *     responses:
 *       200:
 *         description: Analytics summary
 *       403:
 *         description: Feature disabled for current plan
 */
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const tenantId = req.tenantId!;

    const [projectsByStatus, totalUsers, activeApiKeys, auditEventsLast30d] = await Promise.all([
      prisma.project.groupBy({
        by: ['status'],
        where: { tenantId },
        _count: { _all: true },
      }),
      prisma.user.count({ where: { tenantId, isActive: true } }),
      prisma.apiKey.count({ where: { tenantId, isActive: true } }),
      prisma.auditLog.count({
        where: {
          tenantId,
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
      }),
    ]);

    const statusCounts: Record<string, number> = {
      ACTIVE: 0,
      COMPLETED: 0,
      ARCHIVED: 0,
    };

    for (const row of projectsByStatus) {
      statusCounts[row.status] = row._count._all;
    }

    const totalProjects = statusCounts.ACTIVE + statusCounts.COMPLETED + statusCounts.ARCHIVED;

    return sendSuccess(
      res,
      {
        tenant: req.tenant,
        metrics: {
          totalProjects,
          projectsByStatus: statusCounts,
          activeMembers: totalUsers,
          activeApiKeys,
          auditEventsLast30d,
        },
      },
      'Tenant analytics retrieved'
    );
  })
);

export const analyticsRoutes = router;
