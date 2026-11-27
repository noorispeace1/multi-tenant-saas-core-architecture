# Multi-Tenant SaaS Core Architecture

Production-grade **Multi-Tenant SaaS Core Application** built with **Node.js, Express.js, TypeScript, Prisma (PostgreSQL)**, and **Next.js (App Router + Tailwind CSS)**.

## Architecture Highlights

- **Strict Multi-Tenant Isolation**: Resolves tenant context via JWT `tenantId`, `X-Tenant-Slug` header, or subdomain, blocks cross-tenant spoofing (`403`), and enforces `tenantId` scoping on every tenant query.
- **Dynamic Plan-Based Feature Gating**: Super Admin toggles features (`projects`, `analytics`, `audit_logs`, `team_management`, `api_keys`) per subscription plan (`Free`, `Pro`, `Enterprise`), dynamically gating both backend APIs (`requireFeature` middleware) and frontend UI.
- **JWT Auth & RBAC**: Access + rotating Refresh tokens with `SUPER_ADMIN`, `TENANT_ADMIN`, and `TENANT_USER` role enforcement.
- **Clean API & Interactive Docs**: Zod validation, centralized error handling, rate limiting, Helmet security headers, and Swagger/OpenAPI 3.0 docs at `/api-docs`.

## Project Structure

```text
multi-tenant-saas-core-architecture/
├── backend/                   # Express + TypeScript + Prisma REST API
│   ├── prisma/                # schema.prisma & seed.ts
│   └── src/
│       ├── config/            # env, database, swagger
│       ├── middlewares/       # auth, tenant isolation, feature gate, validate, errorHandler
│       ├── modules/           # auth, plans, tenants, projects, analytics, audit-logs, api-keys, team
│       ├── routes/            # Versioned /api/v1 router
│       └── utils/             # AppError, asyncHandler, jwt, response
└── frontend/                  # Next.js (App Router) + Tailwind CSS
    └── src/
        ├── app/               # App Router pages
        ├── components/        # layout, ui, admin, tenant components
        ├── context/           # AuthContext (JWT, tenant state, feature flags)
        ├── lib/               # Axios API client with token refresh & X-Tenant-Slug
        └── types/             # Shared TypeScript interfaces
```

## Quick Start

### 1. Backend
```bash
cd backend
cp .env.example .env
# Update DATABASE_URL in .env to your PostgreSQL instance
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```
- API Base URL: `http://localhost:5000/api/v1`
- Health Check: `http://localhost:5000/health`
- Swagger Docs: `http://localhost:5000/api-docs`

### 2. Frontend
```bash
cd frontend
cp .env.example .env.local
npm run dev
```
- Web App: `http://localhost:3000`

## Seeded Test Credentials

| Role | Email | Password | Tenant / Plan |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@softlligence.tech` | `SuperAdmin@123` | Platform-wide |
| **Tenant Admin** | `admin@acme.com` | `Tenant@123` | `acme-corp` (Pro Plan) |
| **Tenant User** | `user@acme.com` | `Tenant@123` | `acme-corp` (Pro Plan) |
| **Tenant Admin** | `admin@starterlabs.io` | `Tenant@123` | `starter-labs` (Free Plan) |
