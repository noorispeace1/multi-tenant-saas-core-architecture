export interface PlanFeatureItem {
  featureId: string;
  key: string;
  name: string;
  description: string | null;
  isEnabled: boolean;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  priceMonthly: number;
  isActive: boolean;
  tenantCount: number;
  features: PlanFeatureItem[];
}

export interface AdminTenant {
  id: string;
  name: string;
  slug: string;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED' | 'BANNED';
  plan: {
    id: string;
    name: string;
    slug: string;
    priceMonthly: number;
  };
  counts: {
    users: number;
    projects: number;
    apiKeys: number;
  };
  createdAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'TENANT_USER';
  isActive: boolean;
  createdAt: string;
  tenant: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export interface ProjectItem {
  id: string;
  tenantId: string;
  name: string;
  description: string | null;
  status: 'ACTIVE' | 'ARCHIVED' | 'COMPLETED';
  createdAt: string;
  updatedAt: string;
  createdBy: {
    id: string;
    fullName: string;
    email: string;
  };
}

export interface AnalyticsData {
  metrics: {
    totalProjects: number;
    projectsByStatus: {
      ACTIVE: number;
      COMPLETED: number;
      ARCHIVED: number;
    };
    activeMembers: number;
    activeApiKeys: number;
    auditEventsLast30d: number;
  };
}

export interface AuditLogItem {
  id: string;
  action: string;
  resource: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  } | null;
}

export interface ApiKeyItem {
  id: string;
  name: string;
  keyPrefix: string;
  isActive: boolean;
  lastUsedAt: string | null;
  createdAt: string;
  rawKey?: string;
}

export interface TeamMember {
  id: string;
  email: string;
  fullName: string;
  role: 'TENANT_ADMIN' | 'TENANT_USER';
  isActive: boolean;
  createdAt: string;
}
