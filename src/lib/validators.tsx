import { z } from 'zod'

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Invalid email address')
    .transform((value) => value.toLowerCase()),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
})

export const signUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, 'Name must be at least 3 characters long')
      .max(80, 'Name must be no longer than 80 characters'),
    email: z
      .string()
      .trim()
      .email('Invalid email address')
      .transform((value) => value.toLowerCase()),
    password: z.string().min(8, 'Password must be at least 8 characters long'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
