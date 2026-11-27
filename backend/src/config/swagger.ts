import { env } from './env';

const vercelOrigin = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : `http://localhost:${env.PORT}`;

const primaryBaseUrl = process.env.PUBLIC_API_URL || `${vercelOrigin}${env.API_PREFIX}`;

export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Softlligence Multi-Tenant SaaS Core API',
    version: '1.0.0',
    description:
      'Production-grade Multi-Tenant SaaS Core REST API with strict query-level tenant isolation, dynamic plan-based feature gating, JWT RBAC, and Google OAuth 2.0.',
  },
  servers: [
    {
      url: primaryBaseUrl,
      description: process.env.VERCEL_URL ? 'Production Server (Vercel)' : 'Local Development Server',
    },
  ],
  tags: [
    { name: 'Auth', description: 'JWT login, Google OAuth 2.0, tenant registration, and session' },
    { name: 'Super Admin - Plans', description: 'Subscription plans & dynamic feature toggles' },
    { name: 'Super Admin - Tenants', description: 'Tenant provisioning, plan assignment & status' },
    { name: 'Tenant - Projects', description: 'Feature-gated (`projects`) tenant-isolated CRUD' },
    { name: 'Tenant - Analytics', description: 'Feature-gated (`analytics`) tenant KPIs' },
    { name: 'Tenant - Team', description: 'Feature-gated (`team_management`) organization members' },
    { name: 'Tenant - Audit Logs', description: 'Feature-gated (`audit_logs`) security trail' },
    { name: 'Tenant - API Keys', description: 'Feature-gated (`api_keys`) developer keys' },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      TenantSlugHeader: {
        type: 'apiKey',
        in: 'header',
        name: 'X-Tenant-Slug',
        description: 'Tenant organization slug for strict tenant scoping',
      },
    },
  },
  security: [{ BearerAuth: [] }],
  paths: {
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Sign in with email & password',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'admin@acme.com' },
                  password: { type: 'string', example: 'Tenant@123' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'JWT tokens, user, tenant & enabledFeatures' } },
      },
    },
    '/auth/google': {
      post: {
        tags: ['Auth'],
        summary: 'Sign in or Sign up with Google OAuth 2.0 ID token',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['credential'],
                properties: {
                  credential: { type: 'string' },
                  organizationName: { type: 'string' },
                  organizationSlug: { type: 'string' },
                  planSlug: { type: 'string', example: 'free' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Authenticated via Google OAuth' } },
      },
    },
    '/auth/register-tenant': {
      post: {
        tags: ['Auth'],
        summary: 'Self-service registration of a new tenant organization & Tenant Admin',
        security: [],
        responses: { '201': { description: 'Tenant organization created' } },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Rotate refresh token and issue new JWT access token',
        security: [],
        responses: { '200': { description: 'Tokens refreshed' } },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Revoke refresh token',
        security: [],
        responses: { '200': { description: 'Logged out' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get authenticated user, tenant, active plan, and enabledFeatures',
        responses: { '200': { description: 'Current session details' } },
      },
    },
    '/admin/plans': {
      get: {
        tags: ['Super Admin - Plans'],
        summary: 'List all subscription plans with feature toggle matrix (SUPER_ADMIN)',
        responses: { '200': { description: 'Subscription plans list' } },
      },
      post: {
        tags: ['Super Admin - Plans'],
        summary: 'Create a new subscription plan (SUPER_ADMIN)',
        responses: { '201': { description: 'Plan created' } },
      },
    },
    '/admin/plans/{planId}/features/{featureId}': {
      patch: {
        tags: ['Super Admin - Plans'],
        summary: 'Toggle a feature ON/OFF for a subscription plan (SUPER_ADMIN)',
        parameters: [
          { name: 'planId', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'featureId', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['isEnabled'],
                properties: { isEnabled: { type: 'boolean' } },
              },
            },
          },
        },
        responses: { '200': { description: 'Feature toggle updated' } },
      },
    },
    '/admin/tenants': {
      get: {
        tags: ['Super Admin - Tenants'],
        summary: 'List all tenant organizations with usage counts (SUPER_ADMIN)',
        responses: { '200': { description: 'Tenants list' } },
      },
      post: {
        tags: ['Super Admin - Tenants'],
        summary: 'Provision a new tenant organization and Tenant Admin (SUPER_ADMIN)',
        responses: { '201': { description: 'Tenant created' } },
      },
    },
    '/admin/tenants/{tenantId}': {
      patch: {
        tags: ['Super Admin - Tenants'],
        summary: 'Update tenant plan or status (ACTIVE / SUSPENDED) (SUPER_ADMIN)',
        parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Tenant updated' } },
      },
    },
    '/tenant/projects': {
      get: {
        tags: ['Tenant - Projects'],
        summary: 'List projects strictly isolated to the authenticated tenant',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        responses: { '200': { description: 'Tenant projects list' } },
      },
      post: {
        tags: ['Tenant - Projects'],
        summary: 'Create a new tenant-scoped project',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        responses: { '201': { description: 'Project created' } },
      },
    },
    '/tenant/projects/{projectId}': {
      patch: {
        tags: ['Tenant - Projects'],
        summary: 'Update a tenant-scoped project',
        parameters: [{ name: 'projectId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Project updated' } },
      },
      delete: {
        tags: ['Tenant - Projects'],
        summary: 'Delete a tenant-scoped project (TENANT_ADMIN only)',
        parameters: [{ name: 'projectId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Project deleted' } },
      },
    },
    '/tenant/analytics': {
      get: {
        tags: ['Tenant - Analytics'],
        summary: 'Get tenant-scoped analytics KPIs (requires "analytics" feature)',
        responses: {
          '200': { description: 'Tenant analytics metrics' },
          '403': { description: 'FEATURE_DISABLED for current plan' },
        },
      },
    },
    '/tenant/team': {
      get: {
        tags: ['Tenant - Team'],
        summary: 'List team members strictly inside the authenticated tenant',
        responses: { '200': { description: 'Team members list' } },
      },
      post: {
        tags: ['Tenant - Team'],
        summary: 'Add a team member to the tenant (TENANT_ADMIN only)',
        responses: { '201': { description: 'Member added' } },
      },
    },
    '/tenant/audit-logs': {
      get: {
        tags: ['Tenant - Audit Logs'],
        summary: 'List tenant security & activity audit logs (requires "audit_logs" feature)',
        responses: { '200': { description: 'Audit logs list' } },
      },
    },
    '/tenant/api-keys': {
      get: {
        tags: ['Tenant - API Keys'],
        summary: 'List tenant API keys (requires "api_keys" feature & TENANT_ADMIN)',
        responses: { '200': { description: 'API keys list' } },
      },
      post: {
        tags: ['Tenant - API Keys'],
        summary: 'Generate a new SHA-256 hashed tenant API key (TENANT_ADMIN)',
        responses: { '201': { description: 'API key generated' } },
      },
    },
  },
};
