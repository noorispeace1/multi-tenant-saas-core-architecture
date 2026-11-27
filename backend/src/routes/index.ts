import { Router } from 'express';
import { authRoutes } from '../modules/auth/auth.routes';
import { profileRoutes } from '../modules/profile/profile.routes';
import { planAdminRoutes } from '../modules/plans/plans.routes';
import { tenantAdminRoutes } from '../modules/tenants/tenants.routes';
import { adminUsersRoutes } from '../modules/users/admin-users.routes';
import { projectRoutes } from '../modules/projects/projects.routes';
import { analyticsRoutes } from '../modules/analytics/analytics.routes';
import { auditLogRoutes } from '../modules/audit-logs/audit-logs.routes';
import { apiKeyRoutes } from '../modules/api-keys/api-keys.routes';
import { teamRoutes } from '../modules/team/team.routes';
import { billingRoutes } from '../modules/billing/billing.routes';

const router = Router();

// Authentication & Profile
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);

// Super Admin Platform Management
router.use('/admin/plans', planAdminRoutes);
router.use('/admin/tenants', tenantAdminRoutes);
router.use('/admin/users', adminUsersRoutes);

// Tenant-Scoped & Feature-Gated Modules
router.use('/tenant/projects', projectRoutes);
router.use('/tenant/analytics', analyticsRoutes);
router.use('/tenant/audit-logs', auditLogRoutes);
router.use('/tenant/api-keys', apiKeyRoutes);
router.use('/tenant/team', teamRoutes);
router.use('/tenant/billing', billingRoutes);

export const apiRouter = router;
