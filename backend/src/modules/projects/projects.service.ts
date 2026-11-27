import { ProjectStatus, Role } from '../../types/enums';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { recordAuditLog } from '../../utils/auditLog';

export const projectsService = {
  async listByTenant(tenantId: string) {
    return prisma.project.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });
  },

  async getById(tenantId: string, projectId: string) {
    // Strictly scoped to req.tenantId — another tenant can NEVER read this record
    const project = await prisma.project.findFirst({
      where: { id: projectId, tenantId },
      include: {
        createdBy: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });

    if (!project) {
      throw new AppError(
        'Project not found in your organization (or belongs to another tenant)',
        404,
        'PROJECT_NOT_FOUND'
      );
    }

    return project;
  },

  async create(
    tenantId: string,
    userId: string,
    input: { name: string; description?: string; status?: ProjectStatus }
  ) {
    const project = await prisma.project.create({
      data: {
        tenantId,
        createdById: userId,
        name: input.name,
        description: input.description,
        status: input.status ?? ProjectStatus.ACTIVE,
      },
      include: {
        createdBy: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });

    await recordAuditLog({
      tenantId,
      userId,
      action: 'PROJECT_CREATED',
      resource: 'Project',
      metadata: { projectId: project.id, name: project.name },
    });

    return project;
  },

  async update(
    tenantId: string,
    user: { id: string; role: Role },
    projectId: string,
    input: { name?: string; description?: string | null; status?: ProjectStatus }
  ) {
    // Strict tenant-scoped lookup prevents cross-tenant IDOR
    const existing = await prisma.project.findFirst({
      where: { id: projectId, tenantId },
    });

    if (!existing) {
      throw new AppError(
        'Project not found in your organization (or belongs to another tenant)',
        404,
        'PROJECT_NOT_FOUND'
      );
    }

    // Standard TENANT_USER can only update their own posts/projects; TENANT_ADMIN can update any within their tenant
    if (user.role === Role.TENANT_USER && existing.createdById !== user.id) {
      throw new AppError(
        'You can only update projects you created',
        403,
        'FORBIDDEN_PROJECT_OWNER'
      );
    }

    await prisma.project.updateMany({
      where: { id: existing.id, tenantId },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
      },
    });

    const updated = await prisma.project.findFirstOrThrow({
      where: { id: existing.id, tenantId },
      include: {
        createdBy: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });

    await recordAuditLog({
      tenantId,
      userId: user.id,
      action: 'PROJECT_UPDATED',
      resource: 'Project',
      metadata: { projectId: updated.id, changes: input },
    });

    return updated;
  },

  async remove(tenantId: string, userId: string, projectId: string) {
    // Strict tenant-scoped lookup + deleteMany ensures atomic tenant isolation
    const existing = await prisma.project.findFirst({
      where: { id: projectId, tenantId },
    });

    if (!existing) {
      throw new AppError(
        'Project not found in your organization (or belongs to another tenant)',
        404,
        'PROJECT_NOT_FOUND'
      );
    }

    await prisma.project.deleteMany({
      where: { id: projectId, tenantId },
    });

    await recordAuditLog({
      tenantId,
      userId,
      action: 'PROJECT_DELETED',
      resource: 'Project',
      metadata: { projectId, name: existing.name },
    });
  },
};
