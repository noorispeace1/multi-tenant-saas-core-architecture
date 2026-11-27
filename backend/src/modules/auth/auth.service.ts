import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { Role } from '../../types/enums';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { AppError } from '../../utils/AppError';
import { recordAuditLog } from '../../utils/auditLog';
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../utils/jwt';

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

async function buildSessionPayload(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      tenant: {
        include: {
          plan: {
            include: {
              planFeatures: {
                include: { feature: true },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  const enabledFeatures =
    user.tenant?.plan.planFeatures
      .filter((pf) => pf.isEnabled)
      .map((pf) => pf.feature.key) ?? [];

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      role: user.role,
      tenantId: user.tenantId,
    },
    tenant: user.tenant
      ? {
          id: user.tenant.id,
          name: user.tenant.name,
          slug: user.tenant.slug,
          status: user.tenant.status,
          plan: {
            id: user.tenant.plan.id,
            name: user.tenant.plan.name,
            slug: user.tenant.plan.slug,
          },
        }
      : null,
    enabledFeatures,
  };
}

async function issueTokens(user: {
  id: string;
  email: string;
  role: string;
  tenantId: string | null;
}) {
  const tokenId = crypto.randomUUID();
  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role as Role,
    tenantId: user.tenantId,
  });
  const refreshToken = signRefreshToken({ sub: user.id, tokenId });

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    },
  });

  return { accessToken, refreshToken };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export const authService = {
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    if (!user.passwordHash) {
      throw new AppError(
        'This account uses Google Sign-In. Please click "Continue with Google".',
        401,
        'GOOGLE_AUTH_REQUIRED'
      );
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const tokens = await issueTokens(user);
    if (user.tenantId) {
      await recordAuditLog({
        tenantId: user.tenantId,
        userId: user.id,
        action: 'USER_LOGIN',
        resource: 'Auth',
        metadata: { method: 'password', email: user.email },
      });
    }
    const session = await buildSessionPayload(user.id);

    return { ...session, ...tokens };
  },

  async googleAuth(input: {
    credential: string;
    organizationName?: string;
    organizationSlug?: string;
    planSlug?: string;
  }) {
    if (!env.GOOGLE_CLIENT_ID) {
      throw new AppError(
        'Google OAuth is not configured on the server (missing GOOGLE_CLIENT_ID)',
        500,
        'GOOGLE_OAUTH_NOT_CONFIGURED'
      );
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: input.credential,
        audience: env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      throw new AppError('Invalid or expired Google credential token', 401, 'INVALID_GOOGLE_TOKEN');
    }

    if (!payload || !payload.email || !payload.sub) {
      throw new AppError('Google account email could not be verified', 401, 'INVALID_GOOGLE_TOKEN');
    }

    const email = payload.email.toLowerCase();
    const googleId = payload.sub;
    const fullName = payload.name || email.split('@')[0];
    const avatarUrl = payload.picture ?? null;

    // 1. Check if user already exists by googleId or email
    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId }, { email }],
      },
    });

    if (user) {
      if (!user.isActive) {
        throw new AppError('User account is inactive', 403, 'ACCOUNT_INACTIVE');
      }

      if (!user.googleId || (avatarUrl && user.avatarUrl !== avatarUrl)) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            googleId,
            ...(avatarUrl ? { avatarUrl } : {}),
          },
        });
      }

      const tokens = await issueTokens(user);
      if (user.tenantId) {
        await recordAuditLog({
          tenantId: user.tenantId,
          userId: user.id,
          action: 'USER_LOGIN',
          resource: 'Auth',
          metadata: { method: 'google', email: user.email },
        });
      }
      const session = await buildSessionPayload(user.id);
      return { ...session, ...tokens, isNewUser: false };
    }

    // 2. New Google user -> Provision isolated Tenant workspace + TENANT_ADMIN
    const planSlug = input.planSlug || 'free';
    const plan =
      (await prisma.subscriptionPlan.findUnique({ where: { slug: planSlug } })) ??
      (await prisma.subscriptionPlan.findFirst({ where: { isActive: true } }));

    if (!plan) {
      throw new AppError(
        'No active subscription plan available. Please seed the database.',
        400,
        'INVALID_PLAN'
      );
    }

    const orgName = input.organizationName || `${fullName.split(' ')[0]}'s Workspace`;
    let baseSlug = input.organizationSlug || slugify(orgName) || 'workspace';
    const slugConflict = await prisma.tenant.findUnique({ where: { slug: baseSlug } });
    if (slugConflict) {
      baseSlug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
    }

    const createdUser = await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: orgName,
          slug: baseSlug,
          planId: plan.id,
        },
      });

      return tx.user.create({
        data: {
          email,
          fullName,
          googleId,
          avatarUrl,
          passwordHash: null,
          role: Role.TENANT_ADMIN,
          tenantId: tenant.id,
        },
      });
    });

    const tokens = await issueTokens(createdUser);
    const session = await buildSessionPayload(createdUser.id);
    return { ...session, ...tokens, isNewUser: true };
  },

  async listActiveTenantsPublic() {
    return prisma.tenant.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { name: 'asc' },
      select: { name: true, slug: true },
    });
  },

  async registerUser(input: {
    fullName: string;
    email: string;
    password: string;
    tenantSlug?: string;
  }) {
    const passwordHash = await bcrypt.hash(input.password, 10);

    let tenantId: string;
    let role: Role = Role.TENANT_USER;

    if (input.tenantSlug) {
      const existingTenant = await prisma.tenant.findUnique({
        where: { slug: input.tenantSlug },
      });
      if (!existingTenant || existingTenant.status !== 'ACTIVE') {
        throw new AppError(
          'Selected organization was not found or is inactive',
          404,
          'TENANT_NOT_FOUND'
        );
      }
      tenantId = existingTenant.id;
      role = Role.TENANT_USER;
    } else {
      const freePlan =
        (await prisma.subscriptionPlan.findUnique({ where: { slug: 'free' } })) ??
        (await prisma.subscriptionPlan.findFirst({ where: { isActive: true } }));

      if (!freePlan) {
        throw new AppError('No active subscription plan available', 400, 'INVALID_PLAN');
      }

      const personalName = `${input.fullName.split(' ')[0]}'s Workspace`;
      let baseSlug = slugify(personalName) || 'workspace';
      const conflict = await prisma.tenant.findUnique({ where: { slug: baseSlug } });
      if (conflict) {
        baseSlug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
      }

      const personalTenant = await prisma.tenant.create({
        data: {
          name: personalName,
          slug: baseSlug,
          planId: freePlan.id,
        },
      });
      tenantId = personalTenant.id;
      role = Role.TENANT_ADMIN;
    }

    const createdUser = await prisma.user.create({
      data: {
        email: input.email,
        fullName: input.fullName,
        passwordHash,
        role,
        tenantId,
      },
    });

    const tokens = await issueTokens(createdUser);
    const session = await buildSessionPayload(createdUser.id);
    return { ...session, ...tokens };
  },

  async registerTenant(input: {
    organizationName: string;
    organizationSlug: string;
    fullName: string;
    email: string;
    password: string;
    planSlug: string;
  }) {
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { slug: input.planSlug },
    });
    if (!plan || !plan.isActive) {
      throw new AppError('Selected subscription plan is not available', 400, 'INVALID_PLAN');
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const createdUser = await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: input.organizationName,
          slug: input.organizationSlug,
          planId: plan.id,
        },
      });

      return tx.user.create({
        data: {
          email: input.email,
          fullName: input.fullName,
          passwordHash,
          role: Role.TENANT_ADMIN,
          tenantId: tenant.id,
        },
      });
    });

    const tokens = await issueTokens(createdUser);
    const session = await buildSessionPayload(createdUser.id);

    return { ...session, ...tokens };
  },

  async refresh(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);
    const tokenHash = hashToken(refreshToken);

    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored || stored.revokedAt || stored.expiresAt < new Date() || stored.userId !== payload.sub) {
      throw new AppError('Invalid or expired refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }

    // Rotate refresh token
    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const tokens = await issueTokens(stored.user);
    const session = await buildSessionPayload(stored.user.id);

    return { ...session, ...tokens };
  },

  async logout(refreshToken: string) {
    const tokenHash = hashToken(refreshToken);
    await prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },

  async getMe(userId: string) {
    return buildSessionPayload(userId);
  },
};
