import { z } from 'zod';

export const createTenantSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(80).trim(),
    slug: z
      .string()
      .min(2)
      .max(40)
      .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens')
      .trim(),
    planId: z.string().min(1, 'Subscription plan ID is required'),
    adminFullName: z.string().min(2).max(80).trim(),
    adminEmail: z.string().email().toLowerCase().trim(),
    adminPassword: z.string().min(8),
  }),
});

export const updateTenantSchema = z.object({
  params: z.object({
    tenantId: z.string().min(1),
  }),
  body: z
    .object({
      planId: z.string().min(1).optional(),
      status: z.enum(['ACTIVE', 'PENDING', 'SUSPENDED', 'BANNED']).optional(),
      name: z.string().min(2).max(80).trim().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided to update',
    }),
});
