import type { Patient, Prisma } from '@prisma/client';
import { prisma } from '../../db/prisma.js';
import { patientListInclude, type PatientListRecord } from './patient.presenter.js';
import type { ListPatientsQuery, PatientInput, PatientUpdateInput } from './patient.schemas.js';

function buildPatientSearchWhere(userId: string, q?: string): Prisma.PatientWhereInput {
  const query = q?.trim();

  if (!query) {
    return { userId };
  }

  return {
    userId,
    OR: [
      { name: { contains: query, mode: 'insensitive' } },
      { email: { contains: query, mode: 'insensitive' } },
      { phone: { contains: query, mode: 'insensitive' } }
    ]
  };
}

export class PatientRepository {
  async listForUser(userId: string, query: ListPatientsQuery): Promise<{ items: PatientListRecord[]; total: number }> {
    const where = buildPatientSearchWhere(userId, query.q);
    const skip = (query.page - 1) * query.limit;

    const [items, total] = await prisma.$transaction([
      prisma.patient.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: patientListInclude
      }),
      prisma.patient.count({ where })
    ]);

    return { items, total };
  }

  createForUser(userId: string, input: PatientInput): Promise<Patient> {
    return prisma.patient.create({
      data: {
        ...input,
        userId
      }
    });
  }

  findByIdForUser(userId: string, patientId: string): Promise<Patient | null> {
    return prisma.patient.findFirst({
      where: {
        id: patientId,
        userId
      }
    });
  }

  findContextByIdForUser(userId: string, patientId: string) {
    return prisma.patient.findFirst({
      where: {
        id: patientId,
        userId
      },
      select: {
        id: true,
        name: true,
        medicalNotes: true,
        notes: true,
        medicalHistory: {
          orderBy: { recordedAt: 'desc' },
          take: 5,
          select: {
            status: true,
            notes: true,
            condition: {
              select: {
                name: true
              }
            }
          }
        },
        allergies: {
          orderBy: { recordedAt: 'desc' },
          take: 5,
          select: {
            severity: true,
            reaction: true,
            allergy: {
              select: {
                name: true
              }
            }
          }
        },
        currentMedications: {
          take: 5,
          select: {
            medicineName: true,
            dosage: true,
            frequency: true
          }
        },
        treatmentPlans: {
          orderBy: { createdAt: 'desc' },
          take: 3,
          select: {
            title: true,
            description: true,
            status: true,
            items: {
              take: 5,
              select: {
                procedureName: true,
                toothNumber: true
              }
            }
          }
        },
        consultations: {
          orderBy: { createdAt: 'desc' },
          take: 2,
          select: {
            diagnosis: true,
            treatmentPlan: true,
            clinicalNotes: true
          }
        },
        appointments: {
          where: {
            appointmentDate: {
              gte: new Date()
            }
          },
          orderBy: { appointmentDate: 'asc' },
          take: 3,
          select: {
            appointmentDate: true,
            reasonForVisit: true,
            status: true
          }
        }
      }
    });
  }

  updateById(patientId: string, input: PatientUpdateInput): Promise<Patient> {
    return prisma.patient.update({
      where: { id: patientId },
      data: input
    });
  }

  deleteByIdForUser(userId: string, patientId: string): Promise<number> {
    return prisma.patient
      .deleteMany({
        where: {
          id: patientId,
          userId
        }
      })
      .then((result) => result.count);
  }
}

export const patientRepository = new PatientRepository();
