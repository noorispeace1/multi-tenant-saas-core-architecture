import { z } from 'zod';

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Valid email is required').toLowerCase().trim(),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  }),
});

export const registerUserSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Full name is required').max(80).trim(),
    email: z.string().email('Valid email is required').toLowerCase().trim(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    tenantSlug: z.string().trim().toLowerCase().optional(),
  }),
});

export const registerTenantSchema = z.object({
  body: z.object({
    organizationName: z.string().min(2, 'Organization name must be at least 2 characters').max(80).trim(),
    organizationSlug: z
      .string()
      .min(2)
      .max(40)
      .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens')
      .trim(),
    fullName: z.string().min(2, 'Full name is required').max(80).trim(),
    email: z.string().email('Valid email is required').toLowerCase().trim(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    planSlug: z.string().optional().default('free'),
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
  }),
});

export const googleAuthSchema = z.object({
  body: z.object({
    credential: z.string().min(10, 'Google ID token credential is required'),
    organizationName: z.string().min(2).max(80).trim().optional(),
    organizationSlug: z
      .string()
      .min(2)
      .max(40)
      .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens')
      .trim()
      .optional(),
    planSlug: z.string().optional().default('free'),
  }),
});
