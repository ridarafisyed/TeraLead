import { z } from 'zod';

export const listMessagesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50)
});

export const createChatInputSchema = z.object({
  patientId: z.string().uuid(),
  message: z.string().trim().min(1).max(5000)
});

export type ListMessagesQuery = z.infer<typeof listMessagesQuerySchema>;
export type CreateChatInput = z.infer<typeof createChatInputSchema>;

export const listMessagesSchema = z.object({
  body: z.object({}).optional().default({}),
  query: listMessagesQuerySchema,
  params: z.object({
    id: z.string().uuid()
  })
});

export const createChatSchema = z.object({
  body: createChatInputSchema,
  query: z.object({}).optional().default({}),
  params: z.object({}).optional().default({})
});
