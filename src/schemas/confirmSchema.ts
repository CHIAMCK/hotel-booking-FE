import { z } from 'zod';

export const confirmSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Full name is required')
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name is too long'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required')
    .min(7, 'Enter a valid phone number')
    .max(20, 'Phone number is too long')
    .regex(/^[+\d\s()-]+$/, 'Phone number contains invalid characters'),
  specialRequests: z
    .string()
    .trim()
    .max(500, 'Special requests must be 500 characters or less')
    .optional()
    .or(z.literal('')),
});

export type ConfirmFormValues = z.infer<typeof confirmSchema>;
