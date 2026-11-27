import { prisma } from '../config/database';

export async function recordAuditLog(params: {
  tenantId: string;
  userId?: string;
  action: string;
  resource: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  await prisma.auditLog.create({
    data: {
      tenantId: params.tenantId,
      userId: params.userId,
      action: params.action,
      resource: params.resource,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
    },
  });
}
