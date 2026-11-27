# Softlligence — Multi-Tenant SaaS Core API Documentation

- **Live Production Base URL**: `https://softlligence-saas-api.vercel.app/api/v1`
- **Live Interactive Swagger UI**: https://softlligence-saas-api.vercel.app/api-docs/
- **Live OpenAPI 3.0 JSON**: https://softlligence-saas-api.vercel.app/api-docs.json
- **Live Frontend**: https://softlligence-saas-app.vercel.app
- **Postman Collection**: [Softlligence-Live-Production.postman_collection.json](./Softlligence-Live-Production.postman_collection.json)

## Authentication & Tenant Isolation Headers

| Header | Required For | Value |
| :--- | :--- | :--- |
| `Authorization` | All protected routes | `Bearer <accessToken>` |
| `X-Tenant-Slug` | Tenant-scoped routes (`/tenant/*`) | Organization slug (e.g. `acme-corp`, `starter-labs`) |

## 1. System & Health

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Service info & endpoint index |
| `GET` | `/health` | Public | Live PostgreSQL connectivity check (`SELECT 1`) |
| `GET` | `/api-docs/` | Public | Interactive Swagger UI |
| `GET` | `/api-docs.json` | Public | Raw OpenAPI 3.0.3 JSON specification |

## 2. Authentication (`/api/v1/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | Email & password sign in → returns JWT access + refresh tokens, tenant & `enabledFeatures` |
| `POST` | `/auth/google` | Public | Google OAuth 2.0 ID token sign in / auto-provision workspace |
| `GET` | `/auth/tenants` | Public | List active organizations (`name`, `slug`) for user signup dropdown |
| `POST` | `/auth/register` | Public | Register a user (join selected organization or create personal workspace) |
| `POST` | `/auth/register-tenant` | Public | Create a new organization + initial `TENANT_ADMIN` |
| `GET` | `/auth/me` | Authenticated | Get active user, tenant, subscription plan & live `enabledFeatures` |
| `POST` | `/auth/refresh` | Public | Rotate refresh token and issue new JWT access token |
| `POST` | `/auth/logout` | Public | Revoke refresh token in PostgreSQL |

## 3. Profile Management (`/api/v1/profile`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/profile` | Authenticated | Fetch full profile details (`fullName`, `email`, `bio`, `phone`, `jobTitle`, `avatarUrl`) |
| `PATCH` | `/profile` | Authenticated | Update name, email, bio, phone, job title, profile picture, or password |
| `DELETE` | `/profile/avatar` | Authenticated | Remove profile picture |
| `DELETE` | `/profile` | Authenticated | Permanently delete authenticated user account |

## 4. Super Admin — Plans & Feature Toggles (`/api/v1/admin/plans`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/plans` | `SUPER_ADMIN` | List all subscription plans with feature toggle matrix & tenant counts |
| `GET` | `/admin/plans/features` | `SUPER_ADMIN` | List all 5 platform features |
| `POST` | `/admin/plans` | `SUPER_ADMIN` | Create a new subscription plan |
| `PATCH` | `/admin/plans/:planId/features/:featureId` | `SUPER_ADMIN` | Toggle a feature `isEnabled: true/false` per plan in real time |

## 5. Super Admin — Tenants (`/api/v1/admin/tenants`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/tenants` | `SUPER_ADMIN` | List all tenant organizations with plan, status & resource counts |
| `POST` | `/admin/tenants` | `SUPER_ADMIN` | Provision a new tenant organization + initial `TENANT_ADMIN` |
| `PATCH` | `/admin/tenants/:tenantId` | `SUPER_ADMIN` | Change tenant plan or status (`ACTIVE`, `PENDING`, `SUSPENDED`, `BANNED`) |

## 6. Super Admin — Users & Admins (`/api/v1/admin/users`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/users` | `SUPER_ADMIN` | List all platform users & admins |
| `POST` | `/admin/users` | `SUPER_ADMIN` | Create a new `SUPER_ADMIN`, `TENANT_ADMIN`, or `TENANT_USER` |
| `PATCH` | `/admin/users/:userId` | `SUPER_ADMIN` | Approve (`isActive: true`), Ban (`isActive: false`, revokes tokens), or change role |
| `DELETE` | `/admin/users/:userId` | `SUPER_ADMIN` | Permanently delete a user account |

## 7. Tenant-Scoped & Feature-Gated Modules (`/api/v1/tenant`)

All endpoints below enforce `authenticate` → `resolveTenant` (strict `tenantId` + `X-Tenant-Slug` verification) → `requireFeature('<key>')`.

| Method | Endpoint | Role | Feature Gate | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/tenant/projects` | `TENANT_USER`+ | `projects` | List tenant-isolated projects |
| `POST` | `/tenant/projects` | `TENANT_USER`+ | `projects` | Create project + write `AuditLog` |
| `GET` | `/tenant/projects/:projectId` | `TENANT_USER`+ | `projects` | Get single project (blocks cross-tenant IDOR with `404`) |
| `PATCH` | `/tenant/projects/:projectId` | Owner / `TENANT_ADMIN` | `projects` | Update project name, description, or status |
| `DELETE` | `/tenant/projects/:projectId` | `TENANT_ADMIN` | `projects` | Delete tenant-scoped project |
| `GET` | `/tenant/analytics` | `TENANT_USER`+ | `analytics` | Tenant KPI summary & project status distribution |
| `GET` | `/tenant/team` | `TENANT_USER`+ | `team_management` | List members in the authenticated tenant |
| `POST` | `/tenant/team` | `TENANT_ADMIN` | `team_management` | Add a new member to the tenant |
| `PATCH` | `/tenant/team/:userId` | `TENANT_ADMIN` | `team_management` | Update tenant member role or active status |
| `GET` | `/tenant/audit-logs` | `TENANT_USER`+ | `audit_logs` | Chronological tenant security & activity trail |
| `GET` | `/tenant/api-keys` | `TENANT_ADMIN` | `api_keys` | List tenant API key prefixes |
| `POST` | `/tenant/api-keys` | `TENANT_ADMIN` | `api_keys` | Generate SHA-256 hashed API key (raw secret shown once) |
| `DELETE` | `/tenant/api-keys/:apiKeyId` | `TENANT_ADMIN` | `api_keys` | Revoke & delete tenant API key |

## Standard Error Codes

| HTTP | Code | Meaning |
| :--- | :--- | :--- |
| `400` | `VALIDATION_ERROR` | Request body/params failed Zod schema validation |
| `401` | `UNAUTHORIZED` / `TOKEN_EXPIRED` | Missing, invalid, or expired JWT access token |
| `403` | `FORBIDDEN_ROLE` | User role lacks permission for this endpoint |
| `403` | `CROSS_TENANT_ACCESS_DENIED` | `X-Tenant-Slug` header does not match authenticated user's tenant |
| `403` | `FEATURE_DISABLED` | Module is disabled on the tenant's active subscription plan |
| `404` | `PROJECT_NOT_FOUND` | Record does not exist in the authenticated tenant |
| `409` | `DUPLICATE_RECORD` | Unique constraint violation (e.g. email or tenant slug already exists) |
