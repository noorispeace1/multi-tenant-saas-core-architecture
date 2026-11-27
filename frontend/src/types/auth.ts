export type Role = 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'TENANT_USER';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  role: Role;
  tenantId: string | null;
}

export interface TenantInfo {
  id: string;
  name: string;
  slug: string;
  status: 'ACTIVE' | 'SUSPENDED';
  plan: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface AuthSession {
  user: AuthUser;
  tenant: TenantInfo | null;
  enabledFeatures: string[];
}

export interface LoginResponse extends AuthSession {
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}
