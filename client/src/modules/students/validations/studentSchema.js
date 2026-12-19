import { z } from 'zod';

export const createStudentSchema = z.object({
  email: z.string().min(1, 'Email address is required').email('Invalid email address'),
  password: z.string().optional(),
  registerNumber: z.string().min(1, 'Register number is required'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().optional(),
  batchYear: z.string().min(1, 'Batch year is required (e.g. 2022-2026)'),
  currentSemester: z.coerce.number().min(1).max(8),
  section: z.string().default('A'),
  phone: z.string().optional(),
  parentPhone: z.string().optional()
});

export const learnerStatusSchema = z.object({
  learnerCategory: z.enum(['Normal', 'Slow Learner', 'Advanced Learner']),
  learnerNotes: z.string().optional()
});
