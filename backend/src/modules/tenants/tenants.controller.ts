import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { tenantsService } from './tenants.service';

export const tenantsController = {
  listTenants: asyncHandler(async (_req: Request, res: Response) => {
    const tenants = await tenantsService.listTenants();
    return sendSuccess(res, tenants, 'Tenants retrieved');
  }),

  createTenant: asyncHandler(async (req: Request, res: Response) => {
    const data = await tenantsService.createTenant(req.body);
    return sendSuccess(res, data, 'Tenant organization created', 201);
  }),

  updateTenant: asyncHandler(async (req: Request, res: Response) => {
    const tenantId = String(req.params.tenantId);
    const data = await tenantsService.updateTenant(tenantId, req.body);
    return sendSuccess(res, data, 'Tenant updated successfully');
  }),
};
