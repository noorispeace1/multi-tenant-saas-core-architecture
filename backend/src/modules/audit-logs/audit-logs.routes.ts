import { Router, Request, Response } from 'express';
import { prisma } from '../../config/database';
import { authenticate } from '../../middlewares/auth.middleware';
import { resolveTenant } from '../../middlewares/tenant.middleware';
import { requireFeature } from '../../middlewares/featureGate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';

const router = Router();

router.use(authenticate, resolveTenant, requireFeature('audit_logs'));

/**
 * @openapi
 * /tenant/audit-logs:
 *   get:
 *     tags: [Tenant - Audit Logs]
 *     summary: List tenant-scoped security & activity audit logs (requires "audit_logs" feature)
 *     responses:
 *       200:
 *         description: Audit logs list
 *       403:
 *         description: Feature disabled for current plan
 */
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const logs = await prisma.auditLog.findMany({
      where: { tenantId: req.tenantId! },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        user: {
          select: { id: true, fullName: true, email: true, role: true },
        },
      },
    });

    return sendSuccess(res, logs, 'Tenant audit logs retrieved');
  })
);

export const auditLogRoutes = router;
