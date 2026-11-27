import bcrypt from 'bcryptjs';
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../../utils/AppError';
import { sendSuccess } from '../../utils/response';
import { Role } from '../../types/enums';

const router = Router();

const createAdminUserSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Full name is required').max(80).trim(),
    email: z.string().email('Valid email is required').toLowerCase().trim(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    role: z.enum(['SUPER_ADMIN', 'TENANT_ADMIN', 'TENANT_USER']).default('TENANT_ADMIN'),
    tenantId: z.string().nullable().optional(),
  }),
});

const updateAdminUserSchema = z.object({
  params: z.object({
    userId: z.string().min(1),
  }),
  body: z
    .object({
      isActive: z.boolean().optional(),
      role: z.enum(['SUPER_ADMIN', 'TENANT_ADMIN', 'TENANT_USER']).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Provide isActive or role to update',
    }),
});

router.use(authenticate, authorize(Role.SUPER_ADMIN));

/**
 * GET /api/v1/admin/users
 * List all platform users & admins with their organization and status.
 */
router.get(
  '/',
  asyncHandler(async (_req: Request, res: Response) => {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
        tenant: {
          select: { id: true, name: true, slug: true },
        },
      },
    });
    return sendSuccess(res, users, 'Platform users retrieved');
  })
);

/**
 * POST /api/v1/admin/users
 * Super Admin creates a new Super Admin, Tenant Admin, or Tenant User.
 */
router.post(
  '/',
  validate(createAdminUserSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { fullName, email, password, role, tenantId } = req.body;

    if (role !== Role.SUPER_ADMIN && !tenantId) {
      throw new AppError(
        'Tenant organization is required for TENANT_ADMIN and TENANT_USER roles',
        400,
        'TENANT_REQUIRED'
      );
    }

    if (tenantId) {
      const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
      if (!tenant) {
        throw new AppError('Selected tenant organization not found', 404, 'TENANT_NOT_FOUND');
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const created = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        role,
        tenantId: role === Role.SUPER_ADMIN ? null : tenantId,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
        tenant: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    return sendSuccess(res, created, `${role} account created successfully`, 201);
  })
);

/**
 * PATCH /api/v1/admin/users/:userId
 * Approve/activate, ban/deactivate, or update role of any user.
 */
router.patch(
  '/:userId',
  validate(updateAdminUserSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const userId = String(req.params.userId);
    const { isActive, role } = req.body;

    if (userId === req.user!.id && isActive === false) {
      throw new AppError('You cannot ban your own Super Admin account', 400, 'SELF_BAN_DENIED');
    }

    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: {
          ...(isActive !== undefined ? { isActive } : {}),
          ...(role !== undefined
            ? { role, ...(role === Role.SUPER_ADMIN ? { tenantId: null } : {}) }
            : {}),
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          isActive: true,
          createdAt: true,
          tenant: { select: { id: true, name: true, slug: true } },
        },
      });

      // Immediately revoke all active refresh tokens when banning a user
      if (isActive === false) {
        await tx.refreshToken.updateMany({
          where: { userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      return user;
    });

    return sendSuccess(
      res,
      updated,
      isActive === false
        ? 'User has been banned and sessions revoked'
        : isActive === true
          ? 'User has been approved and activated'
          : 'User updated successfully'
    );
  })
);

/**
 * DELETE /api/v1/admin/users/:userId
 * Permanently delete a user account.
 */
router.delete(
  '/:userId',
  asyncHandler(async (req: Request, res: Response) => {
    const userId = String(req.params.userId);

    if (userId === req.user!.id) {
      throw new AppError('You cannot delete your own active account here', 400, 'SELF_DELETE_DENIED');
    }

    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    await prisma.$transaction(async (tx) => {
      await tx.project.deleteMany({ where: { createdById: userId } });
      await tx.refreshToken.deleteMany({ where: { userId } });
      await tx.user.delete({ where: { id: userId } });
    });

    return sendSuccess(res, null, 'User deleted permanently');
  })
);

export const adminUsersRoutes = router;
