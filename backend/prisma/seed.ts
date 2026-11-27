import 'dotenv/config';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { Role } from '../src/types/enums';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Multi-Tenant SaaS Core database...');

  // 1. Seed Features
  const featuresData = [
    { key: 'projects', name: 'Projects Workspace', description: 'Core tenant-scoped project management' },
    { key: 'analytics', name: 'Analytics Dashboard', description: 'Tenant metrics and usage insights' },
    { key: 'audit_logs', name: 'Audit Logs', description: 'Security and activity audit trail' },
    { key: 'team_management', name: 'Team Management', description: 'Invite and manage tenant team members' },
    { key: 'api_keys', name: 'Developer API Keys', description: 'Generate and revoke tenant API keys' },
  ];

  const features: Record<string, { id: string; key: string }> = {};
  for (const f of featuresData) {
    const feature = await prisma.feature.upsert({
      where: { key: f.key },
      update: { name: f.name, description: f.description },
      create: f,
    });
    features[f.key] = feature;
  }

  // 2. Seed Subscription Plans
  const freePlan = await prisma.subscriptionPlan.upsert({
    where: { slug: 'free' },
    update: {},
    create: {
      name: 'Free',
      slug: 'free',
      description: 'Essential features for small teams getting started',
      priceMonthly: 0,
    },
  });

  const proPlan = await prisma.subscriptionPlan.upsert({
    where: { slug: 'pro' },
    update: {},
    create: {
      name: 'Pro',
      slug: 'pro',
      description: 'Advanced analytics and team collaboration for growing organizations',
      priceMonthly: 4900,
    },
  });

  const enterprisePlan = await prisma.subscriptionPlan.upsert({
    where: { slug: 'enterprise' },
    update: {},
    create: {
      name: 'Enterprise',
      slug: 'enterprise',
      description: 'Full platform access including audit logs and developer API keys',
      priceMonthly: 19900,
    },
  });

  // 3. Seed PlanFeature Matrix
  const planMatrix: Array<{ planId: string; enabledKeys: string[] }> = [
    { planId: freePlan.id, enabledKeys: ['projects'] },
    { planId: proPlan.id, enabledKeys: ['projects', 'analytics', 'team_management'] },
    {
      planId: enterprisePlan.id,
      enabledKeys: ['projects', 'analytics', 'audit_logs', 'team_management', 'api_keys'],
    },
  ];

  for (const { planId, enabledKeys } of planMatrix) {
    for (const key of Object.keys(features)) {
      await prisma.planFeature.upsert({
        where: { planId_featureId: { planId, featureId: features[key].id } },
        update: { isEnabled: enabledKeys.includes(key) },
        create: {
          planId,
          featureId: features[key].id,
          isEnabled: enabledKeys.includes(key),
        },
      });
    }
  }

  // 4. Seed Super Admin (credentials loaded from .env)
  const superAdminEmail = (process.env.SEED_SUPER_ADMIN_EMAIL || 'superadmin@softlligence.tech')
    .toLowerCase()
    .trim();
  const superAdminPassword = process.env.SEED_SUPER_ADMIN_PASSWORD || 'SuperAdmin@123';
  const superAdminHash = await bcrypt.hash(superAdminPassword, 10);

  await prisma.user.upsert({
    where: { email: superAdminEmail },
    update: { passwordHash: superAdminHash, role: Role.SUPER_ADMIN, isActive: true },
    create: {
      email: superAdminEmail,
      fullName: 'Platform Super Admin',
      passwordHash: superAdminHash,
      role: Role.SUPER_ADMIN,
      tenantId: null,
    },
  });

  // 5. Seed 2 Separate Tenants on Different Plans
  const acmeTenant = await prisma.tenant.upsert({
    where: { slug: 'acme-corp' },
    update: { planId: proPlan.id },
    create: {
      name: 'Acme Corporation',
      slug: 'acme-corp',
      planId: proPlan.id,
    },
  });

  const starterTenant = await prisma.tenant.upsert({
    where: { slug: 'starter-labs' },
    update: { planId: freePlan.id },
    create: {
      name: 'Starter Labs',
      slug: 'starter-labs',
      planId: freePlan.id,
    },
  });

  // 6. Seed Tenant Users (credentials loaded from .env)
  const tenantAdminEmail = (process.env.SEED_TENANT_ADMIN_EMAIL || 'admin@acme.com')
    .toLowerCase()
    .trim();
  const tenantAdminHash = await bcrypt.hash(
    process.env.SEED_TENANT_ADMIN_PASSWORD || 'Tenant@123',
    10
  );

  const tenantUserEmail = (process.env.SEED_TENANT_USER_EMAIL || 'user@acme.com')
    .toLowerCase()
    .trim();
  const tenantUserHash = await bcrypt.hash(
    process.env.SEED_TENANT_USER_PASSWORD || 'Tenant@123',
    10
  );

  const starterAdminEmail = (process.env.SEED_STARTER_ADMIN_EMAIL || 'admin@starterlabs.io')
    .toLowerCase()
    .trim();
  const starterAdminHash = await bcrypt.hash(
    process.env.SEED_STARTER_ADMIN_PASSWORD || 'Tenant@123',
    10
  );

  const acmeAdmin = await prisma.user.upsert({
    where: { email: tenantAdminEmail },
    update: { passwordHash: tenantAdminHash, role: Role.TENANT_ADMIN, tenantId: acmeTenant.id, isActive: true },
    create: {
      email: tenantAdminEmail,
      fullName: 'Alice (Acme Admin)',
      passwordHash: tenantAdminHash,
      role: Role.TENANT_ADMIN,
      tenantId: acmeTenant.id,
    },
  });

  await prisma.user.upsert({
    where: { email: tenantUserEmail },
    update: { passwordHash: tenantUserHash, role: Role.TENANT_USER, tenantId: acmeTenant.id, isActive: true },
    create: {
      email: tenantUserEmail,
      fullName: 'Bob (Acme Member)',
      passwordHash: tenantUserHash,
      role: Role.TENANT_USER,
      tenantId: acmeTenant.id,
    },
  });

  const starterAdmin = await prisma.user.upsert({
    where: { email: starterAdminEmail },
    update: { passwordHash: starterAdminHash, role: Role.TENANT_ADMIN, tenantId: starterTenant.id, isActive: true },
    create: {
      email: starterAdminEmail,
      fullName: 'Charlie (Starter Admin)',
      passwordHash: starterAdminHash,
      role: Role.TENANT_ADMIN,
      tenantId: starterTenant.id,
    },
  });

  // 7. Seed Sample Projects (strictly isolated per tenant)
  const existingAcmeProjects = await prisma.project.count({ where: { tenantId: acmeTenant.id } });
  if (existingAcmeProjects === 0) {
    await prisma.project.createMany({
      data: [
        {
          tenantId: acmeTenant.id,
          createdById: acmeAdmin.id,
          name: 'Acme Core Billing Revamp',
          description: 'Internal billing pipeline migration for Q4.',
        },
        {
          tenantId: acmeTenant.id,
          createdById: acmeAdmin.id,
          name: 'Enterprise SSO Rollout',
          description: 'SAML 2.0 integration for Acme enterprise clients.',
        },
      ],
    });
  }

  const existingStarterProjects = await prisma.project.count({ where: { tenantId: starterTenant.id } });
  if (existingStarterProjects === 0) {
    await prisma.project.create({
      data: {
        tenantId: starterTenant.id,
        createdById: starterAdmin.id,
        name: 'MVP Launch Checklist',
        description: 'Initial product launch milestones for Starter Labs.',
      },
    });
  }

  // 8. Seed Sample Audit Logs (strictly isolated per tenant)
  const existingAuditLogs = await prisma.auditLog.count({ where: { tenantId: acmeTenant.id } });
  if (existingAuditLogs === 0) {
    await prisma.auditLog.createMany({
      data: [
        {
          tenantId: acmeTenant.id,
          userId: acmeAdmin.id,
          action: 'TENANT_INITIALIZED',
          resource: 'Tenant',
          metadata: JSON.stringify({ plan: 'pro', slug: 'acme-corp' }),
        },
        {
          tenantId: acmeTenant.id,
          userId: acmeAdmin.id,
          action: 'PROJECT_CREATED',
          resource: 'Project',
          metadata: JSON.stringify({ name: 'Acme Core Billing Revamp' }),
        },
        {
          tenantId: starterTenant.id,
          userId: starterAdmin.id,
          action: 'PROJECT_CREATED',
          resource: 'Project',
          metadata: JSON.stringify({ name: 'MVP Launch Checklist' }),
        },
      ],
    });
  }

  // 9. Seed Sample API Key (hashed with SHA-256)
  const existingApiKeys = await prisma.apiKey.count({ where: { tenantId: acmeTenant.id } });
  if (existingApiKeys === 0) {
    const sampleRawKey = 'sk_live_acme_demo_key_9f8e7d6c5b4a3210';
    await prisma.apiKey.create({
      data: {
        tenantId: acmeTenant.id,
        name: 'Acme Production Webhook Key',
        keyPrefix: sampleRawKey.slice(0, 14),
        keyHash: crypto.createHash('sha256').update(sampleRawKey).digest('hex'),
        isActive: true,
      },
    });
  }

  console.log('✅ Seed completed successfully!');
}

main()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
