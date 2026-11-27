import { Router } from 'express';
import { Role } from '../../types/enums';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate';
import { tenantsController } from './tenants.controller';
import { createTenantSchema, updateTenantSchema } from './tenants.validation';

const router = Router();

/**
 * @openapi
 * /admin/tenants:
 *   get:
 *     tags: [Super Admin - Tenants]
 *     summary: List all tenant organizations with their plan and usage counts
 *     responses:
 *       200:
 *         description: Tenants list
 */
router.get('/', authenticate, authorize(Role.SUPER_ADMIN), tenantsController.listTenants);

/**
 * @openapi
 * /admin/tenants:
 *   post:
 *     tags: [Super Admin - Tenants]
 *     summary: Provision a new tenant organization and initial Tenant Admin
 *     responses:
 *       201:
 *         description: Tenant created
 */
router.post(
  '/',
  authenticate,
  authorize(Role.SUPER_ADMIN),
  validate(createTenantSchema),
  tenantsController.createTenant
);

/**
 * @openapi
 * /admin/tenants/{tenantId}:
 *   patch:
 *     tags: [Super Admin - Tenants]
 *     summary: Update tenant subscription plan or status (ACTIVE / SUSPENDED)
 *     responses:
 *       200:
 *         description: Tenant updated
 */
router.patch(
  '/:tenantId',
  authenticate,
  authorize(Role.SUPER_ADMIN),
  validate(updateTenantSchema),
  tenantsController.updateTenant
);

export const tenantAdminRoutes = router;
