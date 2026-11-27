import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { projectsService } from './projects.service';

export const projectsController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const projects = await projectsService.listByTenant(req.tenantId!);
    return sendSuccess(res, projects, 'Tenant projects retrieved');
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const projectId = String(req.params.projectId);
    const project = await projectsService.getById(req.tenantId!, projectId);
    return sendSuccess(res, project, 'Project retrieved successfully');
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const project = await projectsService.create(req.tenantId!, req.user!.id, req.body);
    return sendSuccess(res, project, 'Project created successfully', 201);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const projectId = String(req.params.projectId);
    const project = await projectsService.update(
      req.tenantId!,
      { id: req.user!.id, role: req.user!.role },
      projectId,
      req.body
    );
    return sendSuccess(res, project, 'Project updated successfully');
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const projectId = String(req.params.projectId);
    await projectsService.remove(req.tenantId!, req.user!.id, projectId);
    return sendSuccess(res, null, 'Project deleted successfully');
  }),
};
