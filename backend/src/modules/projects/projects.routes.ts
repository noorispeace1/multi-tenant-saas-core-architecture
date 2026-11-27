import { Router } from 'express';
import { Role } from '../../types/enums';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { resolveTenant } from '../../middlewares/tenant.middleware';
import { requireFeature } from '../../middlewares/featureGate.middleware';
import { validate } from '../../middlewares/validate';
import { projectsController } from './projects.controller';
import { createProjectSchema, updateProjectSchema } from './projects.validation';

const router = Router();

router.use(authenticate, resolveTenant, requireFeature('projects'));

/**
 * @openapi
 * /tenant/projects:
 *   get:
 *     tags: [Tenant - Projects]
 *     summary: List all projects strictly scoped to the authenticated tenant
 *     responses:
 *       200:
 *         description: Tenant projects list
 */
router.get('/', projectsController.list);

/**
 * @openapi
 * /tenant/projects/{projectId}:
 *   get:
 *     tags: [Tenant - Projects]
 *     summary: Get a single project strictly scoped to the authenticated tenant (blocks cross-tenant IDOR)
 *     responses:
 *       200:
 *         description: Project details
 *       404:
 *         description: Project not found in this tenant
 */
router.get('/:projectId', projectsController.getById);

/**
 * @openapi
 * /tenant/projects:
 *   post:
 *     tags: [Tenant - Projects]
 *     summary: Create a new project inside the authenticated tenant
 *     responses:
 *       201:
 *         description: Project created
 */
router.post('/', validate(createProjectSchema), projectsController.create);

/**
 * @openapi
 * /tenant/projects/{projectId}:
 *   patch:
 *     tags: [Tenant - Projects]
 *     summary: Update a tenant-scoped project
 *     responses:
 *       200:
 *         description: Project updated
 */
router.patch('/:projectId', validate(updateProjectSchema), projectsController.update);

/**
 * @openapi
 * /tenant/projects/{projectId}:
 *   delete:
 *     tags: [Tenant - Projects]
 *     summary: Delete a tenant-scoped project (Tenant Admin or Super Admin only)
 *     responses:
 *       200:
 *         description: Project deleted
 */
router.delete(
  '/:projectId',
  authorize(Role.TENANT_ADMIN, Role.SUPER_ADMIN),
  projectsController.remove
);

export const projectRoutes = router;
