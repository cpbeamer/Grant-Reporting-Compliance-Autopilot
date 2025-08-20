import { z } from 'zod';

export const createGrantSchema = z.object({
  name: z.string().min(1),
  agency: z.string().min(1),
  awardNumber: z.string().optional(),
  awardAmount: z.number().positive().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  nofoDocumentId: z.string().optional(),
});

export const updateGrantSchema = z.object({
  name: z.string().min(1).optional(),
  agency: z.string().min(1).optional(),
  awardNumber: z.string().optional(),
  awardAmount: z.number().positive().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  status: z.string().optional(),
});

export type CreateGrantRequest = z.infer<typeof createGrantSchema>;
export type UpdateGrantRequest = z.infer<typeof updateGrantSchema>;