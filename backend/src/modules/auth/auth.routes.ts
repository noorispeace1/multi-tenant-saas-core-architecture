import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate';
import { authController } from './auth.controller';
import {
  googleAuthSchema,
  loginSchema,
  refreshTokenSchema,
  registerTenantSchema,
  registerUserSchema,
} from './auth.validation';

const router = Router();

/**
 * @openapi
 * /auth/google:
 *   post:
 *     tags: [Auth]
 *     summary: Sign in or sign up using a Google OAuth ID token credential
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [credential]
 *             properties:
 *               credential: { type: string }
 *               organizationName: { type: string }
 *               organizationSlug: { type: string }
 *               planSlug: { type: string }
 *     responses:
 *       200:
 *         description: Signed in with Google
 *       201:
 *         description: New tenant workspace provisioned with Google
 */
router.post('/google', validate(googleAuthSchema), authController.googleAuth);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Authenticate user and return JWT access & refresh tokens
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/login', validate(loginSchema), authController.login);

/**
 * @openapi
 * /auth/register-tenant:
 *   post:
 *     tags: [Auth]
 *     summary: Self-service registration of a new tenant organization and Tenant Admin
 *     security: []
 *     responses:
 *       201:
 *         description: Tenant registered
 */
router.get('/tenants', authController.listPublicTenants);
router.post('/register', validate(registerUserSchema), authController.registerUser);
router.post('/register-tenant', validate(registerTenantSchema), authController.registerTenant);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Rotate refresh token and issue a new JWT access token
 *     security: []
 *     responses:
 *       200:
 *         description: Token refreshed
 */
router.post('/refresh', validate(refreshTokenSchema), authController.refresh);

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Revoke refresh token
 *     security: []
 *     responses:
 *       200:
 *         description: Logged out
 */
router.post('/logout', validate(refreshTokenSchema), authController.logout);

/**
 * @openapi
 * /auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current authenticated user, tenant context, subscription plan, and enabled features
 *     responses:
 *       200:
 *         description: Current session details
 */
router.get('/me', authenticate, authController.me);

export const authRoutes = router;
