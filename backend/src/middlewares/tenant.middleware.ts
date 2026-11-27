import { NextFunction, Request, Response } from 'express';
import { Role, TenantStatus } from '../types/enums';
import { prisma } from '../config/database';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

/**
 * Extracts tenant slug from X-Tenant-Slug header or subdomain (e.g., acme.saas.com).
 */
function extractTenantSlugFromRequest(req: Request): string | undefined {
  const headerSlug = req.headers['x-tenant-slug'];
  if (typeof headerSlug === 'string' && headerSlug.trim().length > 0) {
    return headerSlug.trim().toLowerCase();
  }

  const host = req.hostname;
  if (host && !host.includes('localhost') && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    const parts = host.split('.');
    if (parts.length >= 3 && parts[0] !== 'www' && parts[0] !== 'api') {
      return parts[0].toLowerCase();
    }
  }

  return undefined;
}

/**
 * Resolves and enforces strict tenant isolation for all tenant-scoped routes.
 * - Tenant users MUST only access their own tenant; spoofing X-Tenant-Slug returns 403.
 * - Super Admins may optionally scope into a tenant using X-Tenant-Slug.
 */
export const resolveTenant = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      throw new AppError('Authentication required before tenant resolution', 401, 'UNAUTHORIZED');
    }

    const headerSlug = extractTenantSlugFromRequest(req);
    let tenant = null;

    if (req.user.role === Role.SUPER_ADMIN) {
      if (!headerSlug) {
        throw new AppError(
          'Super Admin must provide X-Tenant-Slug header to access tenant-scoped routes',
          400,
          'TENANT_HEADER_REQUIRED'
        );
      }
      tenant = await prisma.tenant.findUnique({ where: { slug: headerSlug } });
    } else {
      if (!req.user.tenantId) {
        throw new AppError('User is not associated with any tenant', 403, 'TENANT_CONTEXT_MISSING');
      }

      tenant = await prisma.tenant.findUnique({ where: { id: req.user.tenantId } });

      // Prevent cross-tenant spoofing if X-Tenant-Slug header was sent
      if (tenant && headerSlug && tenant.slug !== headerSlug) {
        throw new AppError(
          'Cross-tenant access denied: tenant header does not match authenticated organization',
          403,
          'CROSS_TENANT_ACCESS_DENIED'
        );
      }
    }

    if (!tenant) {
      throw new AppError('Tenant organization not found', 404, 'TENANT_NOT_FOUND');
    }

    if (tenant.status !== TenantStatus.ACTIVE) {
      throw new AppError('Tenant organization is currently suspended', 403, 'TENANT_SUSPENDED');
    }

    req.tenant = {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      planId: tenant.planId,
      status: tenant.status as TenantStatus,
    };
    req.tenantId = tenant.id;

    next();
  }
);
