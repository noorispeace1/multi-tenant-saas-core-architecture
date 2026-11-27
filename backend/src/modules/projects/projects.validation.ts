import { z } from 'zod';

export const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Project name must be at least 2 characters').max(100).trim(),
    description: z.string().max(500).optional(),
    status: z.enum(['ACTIVE', 'ARCHIVED', 'COMPLETED']).optional().default('ACTIVE'),
  }),
});

export const updateProjectSchema = z.object({
  params: z.object({
    projectId: z.string().min(1),
  }),
  body: z
    .object({
      name: z.string().min(2).max(100).trim().optional(),
      description: z.string().max(500).nullable().optional(),
      status: z.enum(['ACTIVE', 'ARCHIVED', 'COMPLETED']).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field is required to update',
    }),
});
