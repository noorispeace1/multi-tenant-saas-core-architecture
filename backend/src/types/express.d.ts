import { Role, TenantStatus } from './enums';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  tenantId: string | null;
}

export interface ResolvedTenant {
  id: string;
  name: string;
  slug: string;
  planId: string;
  status: TenantStatus;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
    tenant?: ResolvedTenant;
    tenantId?: string;
  }
}
