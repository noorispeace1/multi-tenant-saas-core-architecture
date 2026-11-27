import bcrypt from 'bcryptjs';
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../../utils/AppError';
import { sendSuccess } from '../../utils/response';
import { Role } from '../../types/enums';

const router = Router();

const updateProfileSchema = z.object({
  body: z
    .object({
      fullName: z.string().min(2, 'Name must be at least 2 characters').max(80).trim().optional(),
      email: z.string().email('Valid email is required').toLowerCase().trim().optional(),
      avatarUrl: z
        .string()
        .max(3_000_000, 'Image payload is too large (max ~2MB)')
        .nullable()
        .optional(),
      bio: z.string().max(400).nullable().optional(),
      phone: z.string().max(30).nullable().optional(),
      jobTitle: z.string().max(80).nullable().optional(),
      currentPassword: z.string().min(6).optional(),
      newPassword: z.string().min(8, 'New password must be at least 8 characters').optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field is required to update',
    }),
});

router.use(authenticate);

/**
 * GET /api/v1/profile
 * Retrieve the authenticated user's complete profile.
 */
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        bio: true,
        phone: true,
        jobTitle: true,
        role: true,
        tenantId: true,
        googleId: true,
        createdAt: true,
        updatedAt: true,
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            plan: { select: { name: true, slug: true } },
          },
        },
      },
    });

    if (!user) {
      throw new AppError('Profile not found', 404, 'USER_NOT_FOUND');
    }

    return sendSuccess(
      res,
      {
        ...user,
        hasGoogleLinked: Boolean(user.googleId),
        googleId: undefined,
      },
      'Profile retrieved successfully'
    );
  })
);

/**
 * PATCH /api/v1/profile
 * Update name, email, bio, phone, jobTitle, avatarUrl, or password.
 */
router.patch(
  '/',
  validate(updateProfileSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const {
      fullName,
      email,
      avatarUrl,
      bio,
      phone,
      jobTitle,
      currentPassword,
      newPassword,
    } = req.body;

    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    // Check email uniqueness if email is changing
    if (email && email !== existing.email) {
      const taken = await prisma.user.findUnique({ where: { email } });
      if (taken) {
        throw new AppError('This email address is already in use', 409, 'EMAIL_IN_USE');
      }
    }

    let passwordHash: string | undefined;
    if (newPassword) {
      if (existing.passwordHash) {
        if (!currentPassword) {
          throw new AppError(
            'Current password is required to set a new password',
            400,
            'CURRENT_PASSWORD_REQUIRED'
          );
        }
        const valid = await bcrypt.compare(currentPassword, existing.passwordHash);
        if (!valid) {
          throw new AppError('Current password is incorrect', 400, 'INVALID_CURRENT_PASSWORD');
        }
      }
      passwordHash = await bcrypt.hash(newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(fullName !== undefined ? { fullName } : {}),
        ...(email !== undefined ? { email } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
        ...(bio !== undefined ? { bio } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(jobTitle !== undefined ? { jobTitle } : {}),
        ...(passwordHash !== undefined ? { passwordHash } : {}),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        bio: true,
        phone: true,
        jobTitle: true,
        role: true,
        tenantId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return sendSuccess(res, updated, 'Profile updated successfully');
  })
);

/**
 * DELETE /api/v1/profile/avatar
 * Remove profile picture.
 */
router.delete(
  '/avatar',
  asyncHandler(async (req: Request, res: Response) => {
    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: { avatarUrl: null },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
      },
    });

    return sendSuccess(res, updated, 'Profile picture removed');
  })
);

/**
 * DELETE /api/v1/profile
 * Permanently delete the authenticated user's account.
 */
router.delete(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;

    if (req.user!.role === Role.SUPER_ADMIN) {
      const superAdminCount = await prisma.user.count({
        where: { role: Role.SUPER_ADMIN, isActive: true },
      });
      if (superAdminCount <= 1) {
        throw new AppError(
          'Cannot delete the only remaining Super Admin account',
          400,
          'LAST_SUPER_ADMIN'
        );
      }
    }

    await prisma.$transaction(async (tx) => {
      // Remove projects created by this user so foreign key Restrict doesn't block account deletion
      await tx.project.deleteMany({ where: { createdById: userId } });
      await tx.refreshToken.deleteMany({ where: { userId } });
      await tx.user.delete({ where: { id: userId } });
    });

    return sendSuccess(res, null, 'Account deleted permanently');
  })
);

export const profileRoutes = router;
