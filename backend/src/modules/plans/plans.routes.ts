import { Router } from 'express';
import { Role } from '../../types/enums';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate';
import { plansController } from './plans.controller';
import { createPlanSchema, togglePlanFeatureSchema } from './plans.validation';

const router = Router();

/**
 * @openapi
 * /admin/plans:
 *   get:
 *     tags: [Super Admin - Plans]
 *     summary: List all subscription plans and their feature toggle matrix
 *     responses:
 *       200:
 *         description: Plans list
 */
router.get('/', authenticate, authorize(Role.SUPER_ADMIN), plansController.listPlans);

/**
 * @openapi
 * /admin/plans/features:
 *   get:
 *     tags: [Super Admin - Plans]
 *     summary: List all available platform features
 *     responses:
 *       200:
 *         description: Features list
 */
router.get('/features', authenticate, authorize(Role.SUPER_ADMIN), plansController.listFeatures);

/**
 * @openapi
 * /admin/plans:
 *   post:
 *     tags: [Super Admin - Plans]
 *     summary: Create a new subscription plan
 *     responses:
 *       201:
 *         description: Plan created
 */
router.post(
  '/',
  authenticate,
  authorize(Role.SUPER_ADMIN),
  validate(createPlanSchema),
  plansController.createPlan
);

/**
 * @openapi
 * /admin/plans/{planId}/features/{featureId}:
 *   patch:
 *     tags: [Super Admin - Plans]
 *     summary: Toggle a feature ON or OFF for a specific subscription plan
 *     parameters:
 *       - in: path
 *         name: planId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: featureId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [isEnabled]
 *             properties:
 *               isEnabled: { type: boolean }
 *     responses:
 *       200:
 *         description: Plan feature updated
 */
router.patch(
  '/:planId/features/:featureId',
  authenticate,
  authorize(Role.SUPER_ADMIN),
  validate(togglePlanFeatureSchema),
  plansController.togglePlanFeature
);

export const planAdminRoutes = router;
