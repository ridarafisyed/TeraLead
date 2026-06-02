import { z } from 'zod';

export const patientFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(7, 'Phone number is required'),
  dob: z.string().min(1, 'Date of birth is required'),
  medicalNotes: z.string().optional()
});

export type PatientFormValues = z.infer<typeof patientFormSchema>;
