import bcrypt from 'bcryptjs';
import { Router, Request, Response } from 'express';
import { Role } from '../../types/enums';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { resolveTenant } from '../../middlewares/tenant.middleware';
import { requireFeature } from '../../middlewares/featureGate.middleware';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../../utils/AppError';
import { sendSuccess } from '../../utils/response';
import { recordAuditLog } from '../../utils/auditLog';

const router = Router();

const inviteMemberSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).max(80).trim(),
    email: z.string().email().toLowerCase().trim(),
    password: z.string().min(8),
    role: z.enum(['TENANT_ADMIN', 'TENANT_USER']).default('TENANT_USER'),
  }),
});

const updateMemberSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
  }),
  body: z
    .object({
      role: z.enum(['TENANT_ADMIN', 'TENANT_USER']).optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Provide role or isActive to update',
    }),
});

router.use(authenticate, resolveTenant, requireFeature('team_management'));

/**
 * @openapi
 * /tenant/team:
 *   get:
 *     tags: [Tenant - Team]
 *     summary: List team members strictly scoped to the authenticated tenant
 *     responses:
 *       200:
 *         description: Team members list
 */
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const members = await prisma.user.findMany({
      where: { tenantId: req.tenantId! },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
    return sendSuccess(res, members, 'Tenant team members retrieved');
  })
);

/**
 * @openapi
 * /tenant/team:
 *   post:
 *     tags: [Tenant - Team]
 *     summary: Add a new team member to the tenant (Tenant Admin or Super Admin only)
 *     responses:
 *       201:
 *         description: Team member added
 */
router.post(
  '/',
  authorize(Role.TENANT_ADMIN, Role.SUPER_ADMIN),
  validate(inviteMemberSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { fullName, email, password, role } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);

    const member = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        role: role as Role,
        tenantId: req.tenantId!,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    await recordAuditLog({
      tenantId: req.tenantId!,
      userId: req.user!.id,
      action: 'TEAM_MEMBER_ADDED',
      resource: 'User',
      metadata: { memberId: member.id, email: member.email, role: member.role },
    });

    return sendSuccess(res, member, 'Team member added successfully', 201);
  })
);

/**
 * @openapi
 * /tenant/team/{userId}:
 *   patch:
 *     tags: [Tenant - Team]
 *     summary: Update a team member's role or status inside the tenant
 *     responses:
 *       200:
 *         description: Team member updated
 */
router.patch(
  '/:userId',
  authorize(Role.TENANT_ADMIN, Role.SUPER_ADMIN),
  validate(updateMemberSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const userId = String(req.params.userId);
    const existing = await prisma.user.findFirst({
      where: { id: userId, tenantId: req.tenantId! },
    });

    if (!existing) {
      throw new AppError('Team member not found in your organization', 404, 'MEMBER_NOT_FOUND');
    }

    const updated = await prisma.user.update({
      where: { id: existing.id },
      data: {
        ...(req.body.role !== undefined ? { role: req.body.role } : {}),
        ...(req.body.isActive !== undefined ? { isActive: req.body.isActive } : {}),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    await recordAuditLog({
      tenantId: req.tenantId!,
      userId: req.user!.id,
      action: 'TEAM_MEMBER_UPDATED',
      resource: 'User',
      metadata: { memberId: updated.id, changes: req.body },
    });

    return sendSuccess(res, updated, 'Team member updated successfully');
  })
);

export const teamRoutes = router;
