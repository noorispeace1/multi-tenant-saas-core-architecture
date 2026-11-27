import crypto from 'crypto';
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

const createApiKeySchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Key name must be at least 2 characters').max(80).trim(),
  }),
});

router.use(
  authenticate,
  resolveTenant,
  requireFeature('api_keys'),
  authorize(Role.TENANT_ADMIN, Role.SUPER_ADMIN)
);

/**
 * @openapi
 * /tenant/api-keys:
 *   get:
 *     tags: [Tenant - API Keys]
 *     summary: List tenant API keys (requires "api_keys" feature and TENANT_ADMIN role)
 *     responses:
 *       200:
 *         description: API keys list
 */
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const keys = await prisma.apiKey.findMany({
      where: { tenantId: req.tenantId! },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        keyPrefix: true,
        isActive: true,
        lastUsedAt: true,
        createdAt: true,
      },
    });
    return sendSuccess(res, keys, 'Tenant API keys retrieved');
  })
);

/**
 * @openapi
 * /tenant/api-keys:
 *   post:
 *     tags: [Tenant - API Keys]
 *     summary: Generate a new tenant API key (raw key returned once)
 *     responses:
 *       201:
 *         description: API key generated
 */
router.post(
  '/',
  validate(createApiKeySchema),
  asyncHandler(async (req: Request, res: Response) => {
    const rawKey = `sk_live_${crypto.randomBytes(24).toString('hex')}`;
    const keyPrefix = rawKey.slice(0, 14);
    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

    const created = await prisma.apiKey.create({
      data: {
        tenantId: req.tenantId!,
        name: req.body.name,
        keyPrefix,
        keyHash,
      },
      select: {
        id: true,
        name: true,
        keyPrefix: true,
        isActive: true,
        createdAt: true,
      },
    });

    await recordAuditLog({
      tenantId: req.tenantId!,
      userId: req.user!.id,
      action: 'API_KEY_CREATED',
      resource: 'ApiKey',
      metadata: { apiKeyId: created.id, name: created.name, keyPrefix },
    });

    return sendSuccess(
      res,
      { ...created, rawKey },
      'API key generated. Store it securely—it will not be shown again.',
      201
    );
  })
);

/**
 * @openapi
 * /tenant/api-keys/{apiKeyId}:
 *   delete:
 *     tags: [Tenant - API Keys]
 *     summary: Revoke and delete a tenant API key
 *     responses:
 *       200:
 *         description: API key revoked
 */
router.delete(
  '/:apiKeyId',
  asyncHandler(async (req: Request, res: Response) => {
    const apiKeyId = String(req.params.apiKeyId);
    const existing = await prisma.apiKey.findFirst({
      where: { id: apiKeyId, tenantId: req.tenantId! },
    });

    if (!existing) {
      throw new AppError('API key not found in your organization', 404, 'API_KEY_NOT_FOUND');
    }

    await prisma.apiKey.deleteMany({
      where: { id: apiKeyId, tenantId: req.tenantId! },
    });

    await recordAuditLog({
      tenantId: req.tenantId!,
      userId: req.user!.id,
      action: 'API_KEY_REVOKED',
      resource: 'ApiKey',
      metadata: { apiKeyId, name: existing.name },
    });

    return sendSuccess(res, null, 'API key revoked successfully');
  })
);

export const apiKeyRoutes = router;
