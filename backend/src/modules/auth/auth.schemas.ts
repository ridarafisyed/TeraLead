import { z } from 'zod';

const email = z.string().trim().email().toLowerCase();
const password = z.string().min(8).max(72);

export const authInputSchema = z.object({
  email,
  password
});

export type AuthInput = z.infer<typeof authInputSchema>;

export const authSchema = z.object({
  body: authInputSchema,
  query: z.object({}).optional().default({}),
  params: z.object({}).optional().default({})
});
