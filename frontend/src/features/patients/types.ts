export type Patient = {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender?: string | null;
  address?: string | null;
  bloodGroup?: string | null;
  medicalNotes: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  messageCount?: number;
  lastMessageAt?: string | null;
  lastMessagePreview?: string | null;
};

export type PaginatedPatients = {
  items: Patient[];
  page: number;
  limit: number;
  total: number;
};
