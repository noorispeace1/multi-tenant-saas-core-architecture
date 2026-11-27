import { NextFunction, Request, Response } from 'express';
import { Role } from '../types/enums';
import { prisma } from '../config/database';
import { AppError } from '../utils/AppError';
import { verifyAccessToken } from '../utils/jwt';
import { asyncHandler } from '../utils/asyncHandler';

/**
 * Verifies the Bearer JWT access token and attaches the authenticated user to req.user.
 */
export const authenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Missing or malformed Authorization header', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.slice(7).trim();
    const payload = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        tenantId: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      throw new AppError('User account is inactive or no longer exists', 401, 'UNAUTHORIZED');
    }

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role as Role,
      tenantId: user.tenantId,
    };

    next();
  }
);

/**
 * Role-Based Access Control (RBAC) guard.
 */
export function authorize(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError(
          `Access denied. Required role(s): ${allowedRoles.join(', ')}`,
          403,
          'FORBIDDEN_ROLE'
        )
      );
      return;
    }

    next();
  };
}
