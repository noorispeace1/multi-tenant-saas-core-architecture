import { z } from 'zod';

export const createPlanSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(50).trim(),
    slug: z
      .string()
      .min(2)
      .max(40)
      .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens')
      .trim(),
    description: z.string().max(250).optional(),
    priceMonthly: z.number().int().min(0).default(0),
  }),
});

export const togglePlanFeatureSchema = z.object({
  params: z.object({
    planId: z.string().min(1),
    featureId: z.string().min(1),
  }),
  body: z.object({
    isEnabled: z.boolean(),
  }),
});
