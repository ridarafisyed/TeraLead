DO $$
BEGIN
  CREATE TYPE "MessageRole" AS ENUM ('USER', 'AI');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "Role" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "User" (
  "id" UUID NOT NULL,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "fullName" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "phone" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "roleId" UUID;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE IF NOT EXISTS "Doctor" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "specialization" TEXT,
  "licenseNumber" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Doctor_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Patient" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "dob" TIMESTAMP(3) NOT NULL,
  "medicalNotes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Patient_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Patient" ADD COLUMN IF NOT EXISTS "assignedDoctorId" UUID;
ALTER TABLE "Patient" ADD COLUMN IF NOT EXISTS "gender" TEXT;
ALTER TABLE "Patient" ADD COLUMN IF NOT EXISTS "address" TEXT;
ALTER TABLE "Patient" ADD COLUMN IF NOT EXISTS "bloodGroup" TEXT;
ALTER TABLE "Patient" ADD COLUMN IF NOT EXISTS "notes" TEXT;

CREATE TABLE IF NOT EXISTS "Message" (
  "id" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "role" "MessageRole" NOT NULL,
  "content" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "EmergencyContact" (
  "id" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "fullName" TEXT NOT NULL,
  "relationship" TEXT,
  "phoneNumber" TEXT NOT NULL,
  "alternatePhone" TEXT,
  "address" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "EmergencyContact_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "MedicalCondition" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "category" TEXT,
  CONSTRAINT "MedicalCondition_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "PatientMedicalHistory" (
  "id" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "conditionId" UUID NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'active',
  "diagnosedDate" DATE,
  "notes" TEXT,
  "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PatientMedicalHistory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Allergy" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  CONSTRAINT "Allergy_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "PatientAllergy" (
  "id" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "allergyId" UUID NOT NULL,
  "severity" TEXT,
  "reaction" TEXT,
  "notes" TEXT,
  "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PatientAllergy_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "CurrentMedication" (
  "id" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "medicineName" TEXT NOT NULL,
  "dosage" TEXT,
  "frequency" TEXT,
  "startDate" DATE,
  "endDate" DATE,
  "notes" TEXT,
  CONSTRAINT "CurrentMedication_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Appointment" (
  "id" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "doctorId" UUID,
  "appointmentDate" TIMESTAMP(3) NOT NULL,
  "reasonForVisit" TEXT,
  "status" TEXT NOT NULL DEFAULT 'scheduled',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Consultation" (
  "id" UUID NOT NULL,
  "appointmentId" UUID,
  "patientId" UUID NOT NULL,
  "doctorId" UUID,
  "symptoms" TEXT,
  "diagnosis" TEXT,
  "treatmentPlan" TEXT,
  "clinicalNotes" TEXT,
  "followUpDate" DATE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Consultation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "DentalHistory" (
  "id" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "issueName" TEXT,
  "description" TEXT,
  "treatmentDone" TEXT,
  "toothNumber" TEXT,
  "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DentalHistory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "DentalChart" (
  "id" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "toothNumber" TEXT NOT NULL,
  "condition" TEXT,
  "notes" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DentalChart_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "TreatmentPlan" (
  "id" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "doctorId" UUID,
  "consultationId" UUID,
  "title" TEXT,
  "description" TEXT,
  "status" TEXT NOT NULL DEFAULT 'planned',
  "estimatedCost" DECIMAL(10,2),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TreatmentPlan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "TreatmentPlanItem" (
  "id" UUID NOT NULL,
  "treatmentPlanId" UUID NOT NULL,
  "procedureName" TEXT NOT NULL,
  "toothNumber" TEXT,
  "cost" DECIMAL(10,2),
  "status" TEXT NOT NULL DEFAULT 'pending',
  "notes" TEXT,
  CONSTRAINT "TreatmentPlanItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Prescription" (
  "id" UUID NOT NULL,
  "consultationId" UUID,
  "patientId" UUID NOT NULL,
  "doctorId" UUID,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Prescription_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "PrescriptionItem" (
  "id" UUID NOT NULL,
  "prescriptionId" UUID NOT NULL,
  "medicineName" TEXT NOT NULL,
  "dosage" TEXT,
  "frequency" TEXT,
  "duration" TEXT,
  "instructions" TEXT,
  CONSTRAINT "PrescriptionItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Invoice" (
  "id" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "appointmentId" UUID,
  "totalAmount" DECIMAL(10,2) NOT NULL DEFAULT 0,
  "discount" DECIMAL(10,2) NOT NULL DEFAULT 0,
  "finalAmount" DECIMAL(10,2) NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'unpaid',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Invoice_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Payment" (
  "id" UUID NOT NULL,
  "invoiceId" UUID NOT NULL,
  "amount" DECIMAL(10,2) NOT NULL,
  "paymentMethod" TEXT,
  "paymentDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "notes" TEXT,
  CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Attachment" (
  "id" UUID NOT NULL,
  "patientId" UUID,
  "consultationId" UUID,
  "fileName" TEXT,
  "fileUrl" TEXT NOT NULL,
  "fileType" TEXT,
  "description" TEXT,
  "uploadedById" UUID,
  "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Attachment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "RagDocument" (
  "id" UUID NOT NULL,
  "patientId" UUID NOT NULL,
  "sourceType" TEXT,
  "sourceId" TEXT,
  "title" TEXT,
  "content" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RagDocument_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "RagEmbedding" (
  "id" UUID NOT NULL,
  "documentId" UUID NOT NULL,
  "chunkText" TEXT NOT NULL,
  "embedding" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RagEmbedding_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "AuditLog" (
  "id" UUID NOT NULL,
  "userId" UUID,
  "action" TEXT,
  "tableName" TEXT,
  "recordId" TEXT,
  "oldData" JSONB,
  "newData" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Role_name_key" ON "Role"("name");
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");
CREATE INDEX IF NOT EXISTS "User_roleId_idx" ON "User"("roleId");
CREATE UNIQUE INDEX IF NOT EXISTS "Doctor_userId_key" ON "Doctor"("userId");
CREATE UNIQUE INDEX IF NOT EXISTS "Doctor_licenseNumber_key" ON "Doctor"("licenseNumber");
CREATE INDEX IF NOT EXISTS "Patient_userId_createdAt_idx" ON "Patient"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "Patient_assignedDoctorId_idx" ON "Patient"("assignedDoctorId");
CREATE UNIQUE INDEX IF NOT EXISTS "Patient_userId_email_key" ON "Patient"("userId", "email");
CREATE INDEX IF NOT EXISTS "Message_patientId_createdAt_idx" ON "Message"("patientId", "createdAt");
CREATE INDEX IF NOT EXISTS "EmergencyContact_patientId_idx" ON "EmergencyContact"("patientId");
CREATE UNIQUE INDEX IF NOT EXISTS "MedicalCondition_name_key" ON "MedicalCondition"("name");
CREATE INDEX IF NOT EXISTS "PatientMedicalHistory_patientId_recordedAt_idx" ON "PatientMedicalHistory"("patientId", "recordedAt");
CREATE INDEX IF NOT EXISTS "PatientMedicalHistory_conditionId_idx" ON "PatientMedicalHistory"("conditionId");
CREATE UNIQUE INDEX IF NOT EXISTS "Allergy_name_key" ON "Allergy"("name");
CREATE INDEX IF NOT EXISTS "PatientAllergy_patientId_recordedAt_idx" ON "PatientAllergy"("patientId", "recordedAt");
CREATE INDEX IF NOT EXISTS "PatientAllergy_allergyId_idx" ON "PatientAllergy"("allergyId");
CREATE INDEX IF NOT EXISTS "CurrentMedication_patientId_idx" ON "CurrentMedication"("patientId");
CREATE INDEX IF NOT EXISTS "Appointment_patientId_appointmentDate_idx" ON "Appointment"("patientId", "appointmentDate");
CREATE INDEX IF NOT EXISTS "Appointment_doctorId_appointmentDate_idx" ON "Appointment"("doctorId", "appointmentDate");
CREATE UNIQUE INDEX IF NOT EXISTS "Consultation_appointmentId_key" ON "Consultation"("appointmentId");
CREATE INDEX IF NOT EXISTS "Consultation_patientId_createdAt_idx" ON "Consultation"("patientId", "createdAt");
CREATE INDEX IF NOT EXISTS "Consultation_doctorId_createdAt_idx" ON "Consultation"("doctorId", "createdAt");
CREATE INDEX IF NOT EXISTS "DentalHistory_patientId_recordedAt_idx" ON "DentalHistory"("patientId", "recordedAt");
CREATE INDEX IF NOT EXISTS "DentalChart_patientId_updatedAt_idx" ON "DentalChart"("patientId", "updatedAt");
CREATE UNIQUE INDEX IF NOT EXISTS "DentalChart_patientId_toothNumber_key" ON "DentalChart"("patientId", "toothNumber");
CREATE INDEX IF NOT EXISTS "TreatmentPlan_patientId_createdAt_idx" ON "TreatmentPlan"("patientId", "createdAt");
CREATE INDEX IF NOT EXISTS "TreatmentPlan_doctorId_createdAt_idx" ON "TreatmentPlan"("doctorId", "createdAt");
CREATE INDEX IF NOT EXISTS "TreatmentPlan_consultationId_idx" ON "TreatmentPlan"("consultationId");
CREATE INDEX IF NOT EXISTS "Prescription_consultationId_idx" ON "Prescription"("consultationId");
CREATE INDEX IF NOT EXISTS "Prescription_patientId_createdAt_idx" ON "Prescription"("patientId", "createdAt");
CREATE INDEX IF NOT EXISTS "Prescription_doctorId_createdAt_idx" ON "Prescription"("doctorId", "createdAt");
CREATE UNIQUE INDEX IF NOT EXISTS "Invoice_appointmentId_key" ON "Invoice"("appointmentId");
CREATE INDEX IF NOT EXISTS "Invoice_patientId_createdAt_idx" ON "Invoice"("patientId", "createdAt");
CREATE INDEX IF NOT EXISTS "Payment_invoiceId_paymentDate_idx" ON "Payment"("invoiceId", "paymentDate");
CREATE INDEX IF NOT EXISTS "Attachment_patientId_uploadedAt_idx" ON "Attachment"("patientId", "uploadedAt");
CREATE INDEX IF NOT EXISTS "Attachment_consultationId_uploadedAt_idx" ON "Attachment"("consultationId", "uploadedAt");
CREATE INDEX IF NOT EXISTS "RagDocument_patientId_createdAt_idx" ON "RagDocument"("patientId", "createdAt");
CREATE INDEX IF NOT EXISTS "RagEmbedding_documentId_createdAt_idx" ON "RagEmbedding"("documentId", "createdAt");
CREATE INDEX IF NOT EXISTS "AuditLog_userId_createdAt_idx" ON "AuditLog"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "AuditLog_tableName_recordId_idx" ON "AuditLog"("tableName", "recordId");

DO $$
BEGIN
  ALTER TABLE "User"
    ADD CONSTRAINT "User_roleId_fkey"
    FOREIGN KEY ("roleId")
    REFERENCES "Role"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Doctor"
    ADD CONSTRAINT "Doctor_userId_fkey"
    FOREIGN KEY ("userId")
    REFERENCES "User"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Patient"
    ADD CONSTRAINT "Patient_userId_fkey"
    FOREIGN KEY ("userId")
    REFERENCES "User"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Patient"
    ADD CONSTRAINT "Patient_assignedDoctorId_fkey"
    FOREIGN KEY ("assignedDoctorId")
    REFERENCES "Doctor"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Message"
    ADD CONSTRAINT "Message_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "EmergencyContact"
    ADD CONSTRAINT "EmergencyContact_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "PatientMedicalHistory"
    ADD CONSTRAINT "PatientMedicalHistory_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "PatientMedicalHistory"
    ADD CONSTRAINT "PatientMedicalHistory_conditionId_fkey"
    FOREIGN KEY ("conditionId")
    REFERENCES "MedicalCondition"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "PatientAllergy"
    ADD CONSTRAINT "PatientAllergy_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "PatientAllergy"
    ADD CONSTRAINT "PatientAllergy_allergyId_fkey"
    FOREIGN KEY ("allergyId")
    REFERENCES "Allergy"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "CurrentMedication"
    ADD CONSTRAINT "CurrentMedication_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Appointment"
    ADD CONSTRAINT "Appointment_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Appointment"
    ADD CONSTRAINT "Appointment_doctorId_fkey"
    FOREIGN KEY ("doctorId")
    REFERENCES "Doctor"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Consultation"
    ADD CONSTRAINT "Consultation_appointmentId_fkey"
    FOREIGN KEY ("appointmentId")
    REFERENCES "Appointment"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Consultation"
    ADD CONSTRAINT "Consultation_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Consultation"
    ADD CONSTRAINT "Consultation_doctorId_fkey"
    FOREIGN KEY ("doctorId")
    REFERENCES "Doctor"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "DentalHistory"
    ADD CONSTRAINT "DentalHistory_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "DentalChart"
    ADD CONSTRAINT "DentalChart_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "TreatmentPlan"
    ADD CONSTRAINT "TreatmentPlan_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "TreatmentPlan"
    ADD CONSTRAINT "TreatmentPlan_doctorId_fkey"
    FOREIGN KEY ("doctorId")
    REFERENCES "Doctor"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "TreatmentPlan"
    ADD CONSTRAINT "TreatmentPlan_consultationId_fkey"
    FOREIGN KEY ("consultationId")
    REFERENCES "Consultation"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "TreatmentPlanItem"
    ADD CONSTRAINT "TreatmentPlanItem_treatmentPlanId_fkey"
    FOREIGN KEY ("treatmentPlanId")
    REFERENCES "TreatmentPlan"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Prescription"
    ADD CONSTRAINT "Prescription_consultationId_fkey"
    FOREIGN KEY ("consultationId")
    REFERENCES "Consultation"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Prescription"
    ADD CONSTRAINT "Prescription_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Prescription"
    ADD CONSTRAINT "Prescription_doctorId_fkey"
    FOREIGN KEY ("doctorId")
    REFERENCES "Doctor"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "PrescriptionItem"
    ADD CONSTRAINT "PrescriptionItem_prescriptionId_fkey"
    FOREIGN KEY ("prescriptionId")
    REFERENCES "Prescription"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Invoice"
    ADD CONSTRAINT "Invoice_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Invoice"
    ADD CONSTRAINT "Invoice_appointmentId_fkey"
    FOREIGN KEY ("appointmentId")
    REFERENCES "Appointment"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Payment"
    ADD CONSTRAINT "Payment_invoiceId_fkey"
    FOREIGN KEY ("invoiceId")
    REFERENCES "Invoice"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Attachment"
    ADD CONSTRAINT "Attachment_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Attachment"
    ADD CONSTRAINT "Attachment_consultationId_fkey"
    FOREIGN KEY ("consultationId")
    REFERENCES "Consultation"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Attachment"
    ADD CONSTRAINT "Attachment_uploadedById_fkey"
    FOREIGN KEY ("uploadedById")
    REFERENCES "User"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "RagDocument"
    ADD CONSTRAINT "RagDocument_patientId_fkey"
    FOREIGN KEY ("patientId")
    REFERENCES "Patient"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "RagEmbedding"
    ADD CONSTRAINT "RagEmbedding_documentId_fkey"
    FOREIGN KEY ("documentId")
    REFERENCES "RagDocument"("id")
    ON DELETE CASCADE
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "AuditLog"
    ADD CONSTRAINT "AuditLog_userId_fkey"
    FOREIGN KEY ("userId")
    REFERENCES "User"("id")
    ON DELETE SET NULL
    ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
