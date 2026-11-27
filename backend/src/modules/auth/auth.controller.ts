import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { authService } from './auth.service';

export const authController = {
  login: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const data = await authService.login(email, password);
    return sendSuccess(res, data, 'Login successful');
  }),

  googleAuth: asyncHandler(async (req: Request, res: Response) => {
    const data = await authService.googleAuth(req.body);
    return sendSuccess(
      res,
      data,
      data.isNewUser ? 'Account created with Google' : 'Signed in with Google',
      data.isNewUser ? 201 : 200
    );
  }),

  listPublicTenants: asyncHandler(async (_req: Request, res: Response) => {
    const data = await authService.listActiveTenantsPublic();
    return sendSuccess(res, data, 'Active organizations retrieved');
  }),

  registerUser: asyncHandler(async (req: Request, res: Response) => {
    const data = await authService.registerUser(req.body);
    return sendSuccess(res, data, 'Account registered successfully', 201);
  }),

  registerTenant: asyncHandler(async (req: Request, res: Response) => {
    const data = await authService.registerTenant(req.body);
    return sendSuccess(res, data, 'Tenant organization registered successfully', 201);
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const data = await authService.refresh(refreshToken);
    return sendSuccess(res, data, 'Token refreshed successfully');
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    await authService.logout(refreshToken);
    return sendSuccess(res, null, 'Logged out successfully');
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    const data = await authService.getMe(req.user!.id);
    return sendSuccess(res, data, 'Authenticated session retrieved');
  }),
};
