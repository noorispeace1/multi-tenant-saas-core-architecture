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
      'Complete REST API documentation for the Softlligence Multi-Tenant SaaS Core Architecture — featuring strict query-level tenant isolation, dynamic plan-based feature gating, JWT access/refresh rotation, Google OAuth 2.0, RBAC, and profile management.',
  },
  servers: [
    {
      url: primaryBaseUrl,
      description: process.env.VERCEL_URL ? 'Production Server (Vercel)' : 'Local Development Server',
    },
    {
      url: 'http://localhost:5000/api/v1',
      description: 'Local Development Server',
    },
  ],
  tags: [
    { name: 'Auth', description: 'JWT login, Google OAuth 2.0, registration, token refresh & session' },
    { name: 'Profile', description: 'Authenticated user profile, avatar upload & account deletion' },
    { name: 'Super Admin - Plans', description: 'Subscription plans & real-time feature toggles' },
    { name: 'Super Admin - Tenants', description: 'Tenant provisioning, plan switching, approve & ban' },
    { name: 'Super Admin - Users', description: 'Platform user & admin creation, approve, ban & delete' },
    { name: 'Tenant - Projects', description: 'Feature-gated (projects) tenant-isolated CRUD' },
    { name: 'Tenant - Analytics', description: 'Feature-gated (analytics) tenant KPIs' },
    { name: 'Tenant - Team', description: 'Feature-gated (team_management) organization members' },
    { name: 'Tenant - Audit Logs', description: 'Feature-gated (audit_logs) security activity trail' },
    { name: 'Tenant - API Keys', description: 'Feature-gated (api_keys) SHA-256 hashed developer keys' },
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
    // =========================================================================
    // AUTH
    // =========================================================================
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
        responses: {
          '200': { description: 'JWT access/refresh tokens, user, tenant & enabledFeatures' },
          '401': { description: 'Invalid credentials' },
        },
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
        responses: {
          '200': { description: 'Signed in with Google' },
          '201': { description: 'New tenant workspace created via Google' },
        },
      },
    },
    '/auth/tenants': {
      get: {
        tags: ['Auth'],
        summary: 'List active organizations (public, for user registration dropdown)',
        security: [],
        responses: { '200': { description: 'Active tenant names & slugs' } },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a user (join existing organization or create personal workspace)',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['fullName', 'email', 'password'],
                properties: {
                  fullName: { type: 'string', example: 'John Doe' },
                  email: { type: 'string', example: 'john@example.com' },
                  password: { type: 'string', example: 'Password@123' },
                  tenantSlug: { type: 'string', example: 'acme-corp' },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'User account registered' } },
      },
    },
    '/auth/register-tenant': {
      post: {
        tags: ['Auth'],
        summary: 'Create a new tenant organization & initial TENANT_ADMIN',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['organizationName', 'organizationSlug', 'fullName', 'email', 'password'],
                properties: {
                  organizationName: { type: 'string', example: 'Nova Dynamics' },
                  organizationSlug: { type: 'string', example: 'nova-dynamics' },
                  fullName: { type: 'string', example: 'Jane Doe' },
                  email: { type: 'string', example: 'admin@novadynamics.com' },
                  password: { type: 'string', example: 'Password@123' },
                  planSlug: { type: 'string', example: 'pro' },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Tenant organization created' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get authenticated user, tenant, active plan & enabledFeatures',
        responses: { '200': { description: 'Authenticated session payload' } },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Rotate refresh token and issue new JWT access token',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refreshToken'],
                properties: { refreshToken: { type: 'string' } },
              },
            },
          },
        },
        responses: { '200': { description: 'Tokens rotated' } },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Revoke refresh token',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refreshToken'],
                properties: { refreshToken: { type: 'string' } },
              },
            },
          },
        },
        responses: { '200': { description: 'Logged out' } },
      },
    },

    // =========================================================================
    // PROFILE
    // =========================================================================
    '/profile': {
      get: {
        tags: ['Profile'],
        summary: 'Get authenticated user profile details',
        responses: { '200': { description: 'User profile details' } },
      },
      patch: {
        tags: ['Profile'],
        summary: 'Update name, email, bio, phone, jobTitle, avatarUrl, or password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  fullName: { type: 'string' },
                  email: { type: 'string' },
                  jobTitle: { type: 'string' },
                  phone: { type: 'string' },
                  bio: { type: 'string' },
                  avatarUrl: { type: 'string', nullable: true },
                  currentPassword: { type: 'string' },
                  newPassword: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Profile updated' } },
      },
      delete: {
        tags: ['Profile'],
        summary: 'Permanently delete authenticated user account',
        responses: { '200': { description: 'Account deleted' } },
      },
    },
    '/profile/avatar': {
      delete: {
        tags: ['Profile'],
        summary: 'Remove authenticated user profile picture',
        responses: { '200': { description: 'Profile picture removed' } },
      },
    },

    // =========================================================================
    // SUPER ADMIN — PLANS & FEATURES
    // =========================================================================
    '/admin/plans': {
      get: {
        tags: ['Super Admin - Plans'],
        summary: 'List all subscription plans & feature toggle matrix (SUPER_ADMIN)',
        responses: { '200': { description: 'Plans list' } },
      },
      post: {
        tags: ['Super Admin - Plans'],
        summary: 'Create a new subscription plan (SUPER_ADMIN)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'slug'],
                properties: {
                  name: { type: 'string', example: 'Scale' },
                  slug: { type: 'string', example: 'scale' },
                  description: { type: 'string' },
                  priceMonthly: { type: 'integer', example: 9900 },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Plan created' } },
      },
    },
    '/admin/plans/features': {
      get: {
        tags: ['Super Admin - Plans'],
        summary: 'List all platform features (SUPER_ADMIN)',
        responses: { '200': { description: 'Platform features list' } },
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

    // =========================================================================
    // SUPER ADMIN — TENANTS
    // =========================================================================
    '/admin/tenants': {
      get: {
        tags: ['Super Admin - Tenants'],
        summary: 'List all tenant organizations with usage counts (SUPER_ADMIN)',
        responses: { '200': { description: 'Tenants list' } },
      },
      post: {
        tags: ['Super Admin - Tenants'],
        summary: 'Provision a new tenant organization & Tenant Admin (SUPER_ADMIN)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'slug', 'planId', 'adminFullName', 'adminEmail', 'adminPassword'],
                properties: {
                  name: { type: 'string' },
                  slug: { type: 'string' },
                  planId: { type: 'string' },
                  adminFullName: { type: 'string' },
                  adminEmail: { type: 'string' },
                  adminPassword: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Tenant created' } },
      },
    },
    '/admin/tenants/{tenantId}': {
      patch: {
        tags: ['Super Admin - Tenants'],
        summary: 'Update tenant plan or status (ACTIVE / PENDING / SUSPENDED / BANNED)',
        parameters: [{ name: 'tenantId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  planId: { type: 'string' },
                  status: { type: 'string', enum: ['ACTIVE', 'PENDING', 'SUSPENDED', 'BANNED'] },
                  name: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Tenant updated' } },
      },
    },

    // =========================================================================
    // SUPER ADMIN — USERS & ADMINS
    // =========================================================================
    '/admin/users': {
      get: {
        tags: ['Super Admin - Users'],
        summary: 'List all platform users & admins (SUPER_ADMIN)',
        responses: { '200': { description: 'Users list' } },
      },
      post: {
        tags: ['Super Admin - Users'],
        summary: 'Create a Super Admin, Tenant Admin, or Tenant User (SUPER_ADMIN)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['fullName', 'email', 'password', 'role'],
                properties: {
                  fullName: { type: 'string' },
                  email: { type: 'string' },
                  password: { type: 'string' },
                  role: { type: 'string', enum: ['SUPER_ADMIN', 'TENANT_ADMIN', 'TENANT_USER'] },
                  tenantId: { type: 'string', nullable: true },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'User account created' } },
      },
    },
    '/admin/users/{userId}': {
      patch: {
        tags: ['Super Admin - Users'],
        summary: 'Approve/activate, ban/deactivate, or change role of a user (SUPER_ADMIN)',
        parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  isActive: { type: 'boolean' },
                  role: { type: 'string', enum: ['SUPER_ADMIN', 'TENANT_ADMIN', 'TENANT_USER'] },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'User updated' } },
      },
      delete: {
        tags: ['Super Admin - Users'],
        summary: 'Permanently delete a user account (SUPER_ADMIN)',
        parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'User deleted' } },
      },
    },

    // =========================================================================
    // TENANT — PROJECTS
    // =========================================================================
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
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Q4 Billing Migration' },
                  description: { type: 'string' },
                  status: { type: 'string', enum: ['ACTIVE', 'COMPLETED', 'ARCHIVED'] },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Project created' } },
      },
    },
    '/tenant/projects/{projectId}': {
      get: {
        tags: ['Tenant - Projects'],
        summary: 'Get a single tenant-scoped project (blocks cross-tenant IDOR)',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        parameters: [{ name: 'projectId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Project details' },
          '404': { description: 'Not found in your tenant' },
        },
      },
      patch: {
        tags: ['Tenant - Projects'],
        summary: 'Update a tenant-scoped project (owner or TENANT_ADMIN)',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        parameters: [{ name: 'projectId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string', nullable: true },
                  status: { type: 'string', enum: ['ACTIVE', 'COMPLETED', 'ARCHIVED'] },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Project updated' } },
      },
      delete: {
        tags: ['Tenant - Projects'],
        summary: 'Delete a tenant-scoped project (TENANT_ADMIN only)',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        parameters: [{ name: 'projectId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Project deleted' } },
      },
    },

    // =========================================================================
    // TENANT — ANALYTICS, TEAM, AUDIT LOGS, API KEYS
    // =========================================================================
    '/tenant/analytics': {
      get: {
        tags: ['Tenant - Analytics'],
        summary: 'Get tenant-scoped analytics KPIs (requires "analytics" feature)',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        responses: {
          '200': { description: 'Analytics metrics' },
          '403': { description: 'FEATURE_DISABLED' },
        },
      },
    },
    '/tenant/team': {
      get: {
        tags: ['Tenant - Team'],
        summary: 'List team members inside the authenticated tenant',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        responses: { '200': { description: 'Team members list' } },
      },
      post: {
        tags: ['Tenant - Team'],
        summary: 'Add a team member to the tenant (TENANT_ADMIN only)',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['fullName', 'email', 'password'],
                properties: {
                  fullName: { type: 'string' },
                  email: { type: 'string' },
                  password: { type: 'string' },
                  role: { type: 'string', enum: ['TENANT_ADMIN', 'TENANT_USER'] },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'Member added' } },
      },
    },
    '/tenant/team/{userId}': {
      patch: {
        tags: ['Tenant - Team'],
        summary: 'Update team member role or active status (TENANT_ADMIN only)',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  role: { type: 'string', enum: ['TENANT_ADMIN', 'TENANT_USER'] },
                  isActive: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Member updated' } },
      },
    },
    '/tenant/audit-logs': {
      get: {
        tags: ['Tenant - Audit Logs'],
        summary: 'List tenant security & activity audit logs (requires "audit_logs" feature)',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        responses: { '200': { description: 'Audit logs list' } },
      },
    },
    '/tenant/api-keys': {
      get: {
        tags: ['Tenant - API Keys'],
        summary: 'List tenant API keys (requires "api_keys" feature & TENANT_ADMIN)',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        responses: { '200': { description: 'API keys list' } },
      },
      post: {
        tags: ['Tenant - API Keys'],
        summary: 'Generate a new SHA-256 hashed tenant API key (TENANT_ADMIN)',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: { name: { type: 'string', example: 'Production Webhook Key' } },
              },
            },
          },
        },
        responses: { '201': { description: 'API key generated (raw key shown once)' } },
      },
    },
    '/tenant/api-keys/{apiKeyId}': {
      delete: {
        tags: ['Tenant - API Keys'],
        summary: 'Revoke and delete a tenant API key (TENANT_ADMIN)',
        security: [{ BearerAuth: [], TenantSlugHeader: [] }],
        parameters: [{ name: 'apiKeyId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'API key revoked' } },
      },
    },
  },
};
