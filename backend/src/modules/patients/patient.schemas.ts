import { z } from 'zod';

export const patientInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().min(7).max(30),
  dob: z.coerce.date(),
  gender: z
    .string()
    .trim()
    .max(20)
    .optional()
    .nullable()
    .transform((value) => (value === '' ? null : value)),
  address: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .transform((value) => (value === '' ? null : value)),
  bloodGroup: z
    .string()
    .trim()
    .max(10)
    .optional()
    .nullable()
    .transform((value) => (value === '' ? null : value)),
  medicalNotes: z
    .string()
    .trim()
    .max(5000)
    .optional()
    .nullable()
    .transform((value) => (value === '' ? null : value)),
  notes: z
    .string()
    .trim()
    .max(5000)
    .optional()
    .nullable()
    .transform((value) => (value === '' ? null : value))
});

export const listPatientsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  q: z.string().trim().max(120).optional()
});

export const patientIdParamsSchema = z.object({
  id: z.string().uuid()
});

export const patientUpdateInputSchema = patientInputSchema.partial().refine((val) => Object.keys(val).length > 0, {
  message: 'At least one field is required'
});

export type PatientInput = z.infer<typeof patientInputSchema>;
export type PatientUpdateInput = z.infer<typeof patientUpdateInputSchema>;
export type ListPatientsQuery = z.infer<typeof listPatientsQuerySchema>;

export const listPatientsSchema = z.object({
  body: z.object({}).optional().default({}),
  query: listPatientsQuerySchema,
  params: z.object({}).optional().default({})
});

export const patientIdSchema = z.object({
  body: z.object({}).optional().default({}),
  query: z.object({}).optional().default({}),
  params: patientIdParamsSchema
});

export const createPatientSchema = z.object({
  body: patientInputSchema,
  query: z.object({}).optional().default({}),
  params: z.object({}).optional().default({})
});

export const updatePatientSchema = z.object({
  body: patientUpdateInputSchema,
  query: z.object({}).optional().default({}),
  params: patientIdParamsSchema
});
