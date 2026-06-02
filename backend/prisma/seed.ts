import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import { MessageRole, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;

function ago(days: number, hours = 0) {
  return new Date(Date.now() - days * DAY - hours * 60 * 60 * 1000);
}

function fromNow(days: number, hours = 0) {
  return new Date(Date.now() + days * DAY + hours * 60 * 60 * 1000);
}

function dateOnly(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

type SeedMessage = {
  role: MessageRole;
  content: string;
  createdAt: Date;
};

type SeedMedicalHistory = {
  name: string;
  category?: string;
  status?: string;
  diagnosedDate?: Date;
  notes?: string;
};

type SeedAllergy = {
  name: string;
  severity?: string;
  reaction?: string;
  notes?: string;
};

type SeedMedication = {
  medicineName: string;
  dosage?: string;
  frequency?: string;
  startDate?: Date;
  endDate?: Date;
  notes?: string;
};

type SeedDentalHistory = {
  issueName?: string;
  description?: string;
  treatmentDone?: string;
  toothNumber?: string;
  recordedAt?: Date;
};

type SeedDentalChart = {
  toothNumber: string;
  condition?: string;
  notes?: string;
  updatedAt?: Date;
};

type SeedPrescription = {
  items: Array<{
    medicineName: string;
    dosage?: string;
    frequency?: string;
    duration?: string;
    instructions?: string;
  }>;
};

type SeedTreatmentPlan = {
  title?: string;
  description?: string;
  status?: string;
  estimatedCost?: number;
  items: Array<{
    procedureName: string;
    toothNumber?: string;
    cost?: number;
    status?: string;
    notes?: string;
  }>;
};

type SeedAttachment = {
  fileName?: string;
  fileUrl: string;
  fileType?: string;
  description?: string;
};

type SeedPayment = {
  amount: number;
  paymentMethod?: string;
  paymentDate?: Date;
  notes?: string;
};

type SeedConsultation = {
  symptoms?: string;
  diagnosis?: string;
  treatmentPlan?: string;
  clinicalNotes?: string;
  followUpDate?: Date;
  createdAt?: Date;
  prescriptions?: SeedPrescription[];
  treatmentPlans?: SeedTreatmentPlan[];
  attachments?: SeedAttachment[];
};

type SeedAppointment = {
  appointmentDate: Date;
  reasonForVisit?: string;
  status?: string;
  consultation?: SeedConsultation;
  invoice?: {
    totalAmount: number;
    discount?: number;
    finalAmount: number;
    status?: string;
    payments?: SeedPayment[];
  };
};

type SeedPatient = {
  name: string;
  email: string;
  phone: string;
  dob: Date;
  gender?: string;
  address?: string;
  bloodGroup?: string;
  medicalNotes?: string;
  notes?: string;
  emergencyContact: {
    fullName: string;
    relationship?: string;
    phoneNumber: string;
    alternatePhone?: string;
    address?: string;
  };
  medicalHistory: SeedMedicalHistory[];
  allergies: SeedAllergy[];
  medications: SeedMedication[];
  dentalHistory: SeedDentalHistory[];
  dentalChart: SeedDentalChart[];
  appointments: SeedAppointment[];
  messages: SeedMessage[];
};

const demoPatients: SeedPatient[] = [
  {
    name: 'Sarah Lee',
    email: 'sarah.lee@example.com',
    phone: '+1-555-101-2201',
    dob: dateOnly('1990-05-14'),
    gender: 'female',
    address: '1920 Harbor Ave, Seattle, WA',
    bloodGroup: 'O+',
    medicalNotes:
      'Tooth sensitivity on cold drinks; no known allergies; wants a fast reply before travel next week.',
    notes: 'Prefers text reminders and travel-friendly treatment scheduling.',
    emergencyContact: {
      fullName: 'Grace Lee',
      relationship: 'Sister',
      phoneNumber: '+1-555-201-3301',
      alternatePhone: '+1-555-201-3391',
      address: '1920 Harbor Ave, Seattle, WA'
    },
    medicalHistory: [
      {
        name: 'Dentin hypersensitivity',
        category: 'dental',
        status: 'active',
        diagnosedDate: dateOnly('2026-02-11'),
        notes: 'Cold sensitivity strongest on upper left premolars.'
      }
    ],
    allergies: [],
    medications: [
      {
        medicineName: 'Potassium nitrate toothpaste',
        dosage: 'Pea-sized application',
        frequency: 'Twice daily',
        startDate: dateOnly('2026-05-10'),
        notes: 'Use after evening brushing.'
      }
    ],
    dentalHistory: [
      {
        issueName: 'Post-cleaning sensitivity',
        description: 'Brief cold sensitivity after prophylaxis.',
        treatmentDone: 'Monitor and reinforce desensitizing home care.',
        toothNumber: '14',
        recordedAt: ago(4, 6)
      }
    ],
    dentalChart: [
      {
        toothNumber: '14',
        condition: 'Sensitivity',
        notes: 'Monitor after desensitizing regimen.',
        updatedAt: ago(3, 5)
      }
    ],
    appointments: [
      {
        appointmentDate: ago(5, 2),
        reasonForVisit: 'Routine cleaning and sensitivity review',
        status: 'completed',
        consultation: {
          symptoms: 'Cold sensitivity after cleaning',
          diagnosis: 'Mild dentin hypersensitivity',
          treatmentPlan:
            'Home desensitizing care first; add varnish if sensitivity persists before travel.',
          clinicalNotes: 'No swelling or fracture signs. Reviewed travel timing and warning symptoms.',
          followUpDate: fromNow(2),
          createdAt: ago(5, 1),
          treatmentPlans: [
            {
              title: 'Sensitivity stabilization',
              description: 'Reduce sensitivity before upcoming travel.',
              status: 'in_progress',
              estimatedCost: 85,
              items: [
                {
                  procedureName: 'Desensitizing varnish',
                  toothNumber: '14',
                  cost: 85,
                  status: 'pending',
                  notes: 'Apply only if symptoms persist.'
                }
              ]
            }
          ],
          attachments: [
            {
              fileName: 'post-cleaning-care.pdf',
              fileUrl: 'https://files.teralead.local/sarah-lee/post-cleaning-care.pdf',
              fileType: 'application/pdf',
              description: 'Home care instructions for sensitivity after cleaning.'
            }
          ]
        },
        invoice: {
          totalAmount: 140,
          discount: 20,
          finalAmount: 120,
          status: 'paid',
          payments: [
            {
              amount: 120,
              paymentMethod: 'card',
              paymentDate: ago(5, 1),
              notes: 'Paid at checkout.'
            }
          ]
        }
      },
      {
        appointmentDate: fromNow(2, 3),
        reasonForVisit: 'Sensitivity follow-up before travel',
        status: 'scheduled'
      }
    ],
    messages: [
      { role: MessageRole.USER, content: 'Hi, I still have sensitivity after my cleaning. Is that normal?', createdAt: ago(4, 5) },
      { role: MessageRole.AI, content: 'Mild short-term sensitivity can happen after a cleaning. Avoid very cold drinks today and monitor whether it settles over the next 24 to 48 hours.', createdAt: ago(4, 4) },
      { role: MessageRole.USER, content: 'I fly out on Friday. Should I come in before then if it stays the same?', createdAt: ago(3, 6) },
      { role: MessageRole.AI, content: 'If the sensitivity is unchanged by tomorrow, a quick follow-up exam before travel would be a sensible option.', createdAt: ago(3, 5) }
    ]
  },
  {
    name: 'Michael Chen',
    email: 'michael.chen@example.com',
    phone: '+1-555-101-2202',
    dob: dateOnly('1984-11-02'),
    gender: 'male',
    address: '808 Cedar St, Bellevue, WA',
    bloodGroup: 'A+',
    medicalNotes:
      'Recent root canal follow-up, mild gum irritation, prefers direct instructions and same-day updates.',
    notes: 'Responds best to concise care instructions and same-day phone follow-up.',
    emergencyContact: {
      fullName: 'Lena Chen',
      relationship: 'Spouse',
      phoneNumber: '+1-555-201-3302',
      address: '808 Cedar St, Bellevue, WA'
    },
    medicalHistory: [
      {
        name: 'Hypertension',
        category: 'systemic',
        status: 'active',
        diagnosedDate: dateOnly('2021-06-04'),
        notes: 'Controlled with daily medication.'
      },
      {
        name: 'Endodontic follow-up',
        category: 'dental',
        status: 'active',
        diagnosedDate: dateOnly('2026-04-28'),
        notes: 'Recent root canal on tooth 30.'
      }
    ],
    allergies: [
      {
        name: 'Penicillin',
        severity: 'moderate',
        reaction: 'Rash',
        notes: 'Avoid beta-lactam antibiotics when alternatives are suitable.'
      }
    ],
    medications: [
      {
        medicineName: 'Lisinopril',
        dosage: '10 mg',
        frequency: 'Once daily',
        startDate: dateOnly('2021-06-05'),
        notes: 'For hypertension management.'
      },
      {
        medicineName: 'Ibuprofen',
        dosage: '400 mg',
        frequency: 'Every 8 hours as needed',
        startDate: dateOnly('2026-05-12'),
        notes: 'Short-term use after endodontic care.'
      }
    ],
    dentalHistory: [
      {
        issueName: 'Root canal therapy',
        description: 'Completed root canal with follow-up tenderness.',
        treatmentDone: 'Observe bite and soft tissue healing.',
        toothNumber: '30',
        recordedAt: ago(2, 8)
      }
    ],
    dentalChart: [
      {
        toothNumber: '30',
        condition: 'Recent endodontic treatment',
        notes: 'Check bite if tenderness persists.',
        updatedAt: ago(1, 9)
      }
    ],
    appointments: [
      {
        appointmentDate: ago(2, 9),
        reasonForVisit: 'Root canal follow-up',
        status: 'completed',
        consultation: {
          symptoms: 'Tenderness on biting and mild gingival irritation',
          diagnosis: 'Post-endodontic occlusal tenderness',
          treatmentPlan: 'Adjust bite if tenderness remains and continue gentle home care.',
          clinicalNotes:
            'No acute infection signs. Reinforced warm salt-water rinses and warning symptoms.',
          followUpDate: fromNow(3),
          createdAt: ago(2, 8),
          prescriptions: [
            {
              items: [
                {
                  medicineName: 'Chlorhexidine rinse',
                  dosage: '15 mL',
                  frequency: 'Twice daily',
                  duration: '7 days',
                  instructions: 'Do not eat or drink for 30 minutes after use.'
                }
              ]
            }
          ],
          treatmentPlans: [
            {
              title: 'Endodontic stabilization',
              description: 'Relieve bite pressure and monitor healing.',
              status: 'in_progress',
              estimatedCost: 65,
              items: [
                {
                  procedureName: 'Occlusal adjustment',
                  toothNumber: '30',
                  cost: 65,
                  status: 'pending',
                  notes: 'Proceed if biting pain persists.'
                }
              ]
            }
          ]
        },
        invoice: {
          totalAmount: 210,
          discount: 0,
          finalAmount: 210,
          status: 'partially_paid',
          payments: [
            {
              amount: 100,
              paymentMethod: 'card',
              paymentDate: ago(2, 7),
              notes: 'Initial follow-up payment.'
            }
          ]
        }
      },
      {
        appointmentDate: fromNow(3, 1),
        reasonForVisit: 'Bite recheck if tenderness continues',
        status: 'scheduled'
      }
    ],
    messages: [
      { role: MessageRole.USER, content: 'The gum around the treated tooth still feels irritated.', createdAt: ago(2, 8) },
      { role: MessageRole.AI, content: 'Continue gentle brushing and warm salt-water rinses. If swelling increases or chewing becomes painful, the clinic should reassess promptly.', createdAt: ago(2, 7) },
      { role: MessageRole.USER, content: 'It is not severe, but it feels tender when I bite down.', createdAt: ago(1, 9) },
      { role: MessageRole.AI, content: 'That is worth a short follow-up check. The team can review the bite and make sure the area is healing as expected.', createdAt: ago(1, 8) }
    ]
  },
  {
    name: 'Amira Patel',
    email: 'amira.patel@example.com',
    phone: '+1-555-101-2203',
    dob: dateOnly('1996-08-19'),
    gender: 'female',
    address: '455 Market St, Redmond, WA',
    bloodGroup: 'B+',
    medicalNotes: 'Interested in aligners and whitening; no active pain; values flexible scheduling after work.',
    notes: 'Cosmetic consult prospect. Evenings are preferred.',
    emergencyContact: {
      fullName: 'Ravi Patel',
      relationship: 'Brother',
      phoneNumber: '+1-555-201-3303',
      address: '455 Market St, Redmond, WA'
    },
    medicalHistory: [
      {
        name: 'Orthodontic crowding',
        category: 'dental',
        status: 'active',
        diagnosedDate: dateOnly('2026-04-30'),
        notes: 'Mild anterior crowding; evaluating clear aligners.'
      }
    ],
    allergies: [],
    medications: [],
    dentalHistory: [
      {
        issueName: 'Cosmetic consult planning',
        description: 'Interested in aligners and whitening combination.',
        treatmentDone: 'Counseled on staged cosmetic timeline.',
        toothNumber: '6-11',
        recordedAt: ago(6, 2)
      }
    ],
    dentalChart: [
      {
        toothNumber: '8',
        condition: 'Mild rotation',
        notes: 'Candidate for aligner correction.',
        updatedAt: ago(6, 2)
      }
    ],
    appointments: [
      {
        appointmentDate: ago(6, 3),
        reasonForVisit: 'Aligner and whitening consultation',
        status: 'completed',
        consultation: {
          symptoms: 'No pain; aesthetic concerns about crowding and shade',
          diagnosis: 'Mild anterior crowding with cosmetic whitening goals',
          treatmentPlan: 'Discuss aligners first, then whitening after alignment improves.',
          clinicalNotes: 'Patient motivated and prefers phased plan with evening appointments.',
          createdAt: ago(6, 2),
          treatmentPlans: [
            {
              title: 'Cosmetic alignment plan',
              description: 'Clear aligners followed by whitening.',
              status: 'planned',
              estimatedCost: 4200,
              items: [
                {
                  procedureName: 'Aligner records and scan',
                  cost: 250,
                  status: 'pending'
                },
                {
                  procedureName: 'Clear aligner therapy',
                  cost: 3500,
                  status: 'pending'
                },
                {
                  procedureName: 'Post-alignment whitening',
                  cost: 450,
                  status: 'pending'
                }
              ]
            }
          ]
        },
        invoice: {
          totalAmount: 180,
          discount: 30,
          finalAmount: 150,
          status: 'paid',
          payments: [
            {
              amount: 150,
              paymentMethod: 'card',
              paymentDate: ago(6, 2),
              notes: 'Consultation paid in full.'
            }
          ]
        }
      },
      {
        appointmentDate: fromNow(5, 4),
        reasonForVisit: 'Digital scan for aligner planning',
        status: 'scheduled'
      }
    ],
    messages: [
      { role: MessageRole.USER, content: 'Can I book a consult for aligners and maybe whitening too?', createdAt: ago(6, 3) },
      { role: MessageRole.AI, content: 'Yes. A consult can cover both options, and the team can outline a phased treatment plan if needed.', createdAt: ago(6, 2) },
      { role: MessageRole.USER, content: 'Great. Evenings are best for me.', createdAt: ago(5, 8) }
    ]
  },
  {
    name: 'Daniel Kim',
    email: 'daniel.kim@example.com',
    phone: '+1-555-101-2204',
    dob: dateOnly('1978-03-21'),
    gender: 'male',
    address: '144 Pine Ridge Dr, Kirkland, WA',
    bloodGroup: 'AB+',
    medicalNotes:
      'Post-extraction patient reporting swelling; monitor closely; clinic should be ready for escalation if symptoms worsen.',
    notes: 'Needs close post-op monitoring. Call if swelling expands or fever develops.',
    emergencyContact: {
      fullName: 'Mina Kim',
      relationship: 'Spouse',
      phoneNumber: '+1-555-201-3304',
      address: '144 Pine Ridge Dr, Kirkland, WA'
    },
    medicalHistory: [
      {
        name: 'Type 2 diabetes',
        category: 'systemic',
        status: 'active',
        diagnosedDate: dateOnly('2018-09-10'),
        notes: 'Well controlled per patient report.'
      },
      {
        name: 'Recent extraction',
        category: 'dental',
        status: 'active',
        diagnosedDate: dateOnly('2026-05-12'),
        notes: 'Post-op swelling under review.'
      }
    ],
    allergies: [
      {
        name: 'Codeine',
        severity: 'moderate',
        reaction: 'Nausea',
        notes: 'Avoid codeine-containing pain control.'
      }
    ],
    medications: [
      {
        medicineName: 'Metformin',
        dosage: '500 mg',
        frequency: 'Twice daily',
        startDate: dateOnly('2018-09-11')
      },
      {
        medicineName: 'Clindamycin',
        dosage: '300 mg',
        frequency: 'Every 6 hours',
        startDate: dateOnly('2026-05-13'),
        endDate: dateOnly('2026-05-20'),
        notes: 'Prescribed after extraction due to increasing swelling.'
      }
    ],
    dentalHistory: [
      {
        issueName: 'Tooth extraction',
        description: 'Lower molar extracted with post-op swelling concerns.',
        treatmentDone: 'Aftercare reviewed and urgent follow-up scheduled.',
        toothNumber: '19',
        recordedAt: ago(1, 6)
      }
    ],
    dentalChart: [
      {
        toothNumber: '19',
        condition: 'Extracted',
        notes: 'Warm swelling reported on follow-up.',
        updatedAt: ago(0, 10)
      }
    ],
    appointments: [
      {
        appointmentDate: ago(1, 6),
        reasonForVisit: 'Urgent post-extraction follow-up',
        status: 'completed',
        consultation: {
          symptoms: 'Cheek swelling and warmth after extraction',
          diagnosis: 'Post-extraction inflammatory swelling, monitor for infection',
          treatmentPlan: 'Start antibiotic coverage and re-evaluate within 24 to 48 hours.',
          clinicalNotes: 'No airway compromise. Reviewed escalation symptoms and direct-call protocol.',
          followUpDate: fromNow(1),
          createdAt: ago(1, 5),
          prescriptions: [
            {
              items: [
                {
                  medicineName: 'Clindamycin',
                  dosage: '300 mg',
                  frequency: 'Every 6 hours',
                  duration: '7 days',
                  instructions: 'Take with water and complete the course unless advised otherwise.'
                }
              ]
            }
          ],
          attachments: [
            {
              fileName: 'post-extraction-checklist.pdf',
              fileUrl: 'https://files.teralead.local/daniel-kim/post-extraction-checklist.pdf',
              fileType: 'application/pdf',
              description: 'Escalation checklist for swelling after extraction.'
            }
          ]
        },
        invoice: {
          totalAmount: 260,
          discount: 0,
          finalAmount: 260,
          status: 'unpaid'
        }
      },
      {
        appointmentDate: fromNow(1, 2),
        reasonForVisit: '48-hour swelling reassessment',
        status: 'scheduled'
      }
    ],
    messages: [
      { role: MessageRole.USER, content: 'My cheek looks more swollen this morning after the extraction.', createdAt: ago(1, 5) },
      { role: MessageRole.AI, content: 'Use the prescribed aftercare instructions and watch for fever, worsening pain, or spreading swelling. Those would justify a prompt call to the clinic.', createdAt: ago(1, 4) },
      { role: MessageRole.USER, content: 'There is still swelling tonight and it feels warm.', createdAt: ago(0, 10) },
      { role: MessageRole.AI, content: 'Because the swelling is persisting and feels warm, the clinic should review this case directly as soon as possible.', createdAt: ago(0, 9) }
    ]
  },
  {
    name: 'Olivia Brooks',
    email: 'olivia.brooks@example.com',
    phone: '+1-555-101-2205',
    dob: dateOnly('1969-12-11'),
    gender: 'female',
    address: '12 Lakeview Cir, Tacoma, WA',
    bloodGroup: 'A-',
    medicalNotes:
      'Routine recall candidate, overdue cleaning, asks practical questions about insurance and appointment timing.',
    notes: 'Insurance-driven questions are important before booking treatment.',
    emergencyContact: {
      fullName: 'Noah Brooks',
      relationship: 'Son',
      phoneNumber: '+1-555-201-3305',
      address: '12 Lakeview Cir, Tacoma, WA'
    },
    medicalHistory: [
      {
        name: 'Hypertension',
        category: 'systemic',
        status: 'active',
        diagnosedDate: dateOnly('2017-03-18'),
        notes: 'Stable and monitored by PCP.'
      }
    ],
    allergies: [
      {
        name: 'Latex',
        severity: 'mild',
        reaction: 'Skin irritation',
        notes: 'Use latex-free gloves where possible.'
      }
    ],
    medications: [
      {
        medicineName: 'Amlodipine',
        dosage: '5 mg',
        frequency: 'Once daily',
        startDate: dateOnly('2017-03-19')
      }
    ],
    dentalHistory: [
      {
        issueName: 'Overdue recall',
        description: 'Past due for prophylaxis and periodontal chart update.',
        treatmentDone: 'Recall outreach initiated.',
        recordedAt: ago(8, 6)
      }
    ],
    dentalChart: [
      {
        toothNumber: '3',
        condition: 'Existing crown',
        notes: 'Monitor margin at next recall.',
        updatedAt: ago(8, 5)
      }
    ],
    appointments: [
      {
        appointmentDate: fromNow(6, 2),
        reasonForVisit: 'Routine cleaning and periodontal charting',
        status: 'scheduled'
      }
    ],
    messages: [
      { role: MessageRole.USER, content: 'I am overdue for a cleaning. Do you have anything next week?', createdAt: ago(8, 6) },
      { role: MessageRole.AI, content: 'The clinic can help with that. It is also a good time to confirm recall timing and insurance details before booking.', createdAt: ago(8, 5) }
    ]
  },
  {
    name: 'Jordan Rivera',
    email: 'jordan.rivera@example.com',
    phone: '+1-555-101-2206',
    dob: dateOnly('1992-01-09'),
    gender: 'non-binary',
    address: '940 Summit Ave, Seattle, WA',
    bloodGroup: 'O-',
    medicalNotes:
      'Considering veneers, a little anxious about the process, responds well to reassuring language and clear timelines.',
    notes: 'Anxiety is mainly around prep and recovery; prefers low-pressure consultations.',
    emergencyContact: {
      fullName: 'Elena Rivera',
      relationship: 'Partner',
      phoneNumber: '+1-555-201-3306',
      address: '940 Summit Ave, Seattle, WA'
    },
    medicalHistory: [
      {
        name: 'Dental anxiety',
        category: 'behavioral',
        status: 'active',
        diagnosedDate: dateOnly('2025-12-03'),
        notes: 'Responds well to step-by-step explanations.'
      }
    ],
    allergies: [],
    medications: [],
    dentalHistory: [
      {
        issueName: 'Cosmetic veneer inquiry',
        description: 'Exploring veneers with emphasis on conservative options.',
        treatmentDone: 'Discussed staged mock-up and smile design process.',
        toothNumber: '7-10',
        recordedAt: ago(7, 4)
      }
    ],
    dentalChart: [
      {
        toothNumber: '8',
        condition: 'Incisal edge wear',
        notes: 'Cosmetic concern with smile line symmetry.',
        updatedAt: ago(7, 3)
      }
    ],
    appointments: [
      {
        appointmentDate: ago(7, 4),
        reasonForVisit: 'Veneer consultation',
        status: 'completed',
        consultation: {
          symptoms: 'No active pain; cosmetic concern and treatment anxiety',
          diagnosis: 'Cosmetic veneer candidate with mild incisal wear',
          treatmentPlan:
            'Start with photo mock-up and conservative smile design review before final decision.',
          clinicalNotes:
            'Patient appreciated reassurance and wants a no-pressure decision point before prep.',
          createdAt: ago(7, 3),
          treatmentPlans: [
            {
              title: 'Smile design evaluation',
              description: 'Confirm veneer candidacy through diagnostics before prep.',
              status: 'planned',
              estimatedCost: 980,
              items: [
                {
                  procedureName: 'Diagnostic wax-up / mock-up',
                  cost: 280,
                  status: 'pending'
                },
                {
                  procedureName: 'Veneer prep planning visit',
                  cost: 700,
                  status: 'pending'
                }
              ]
            }
          ]
        }
      },
      {
        appointmentDate: fromNow(8, 1),
        reasonForVisit: 'Mock-up review and design discussion',
        status: 'scheduled'
      }
    ],
    messages: [
      { role: MessageRole.USER, content: 'I want to improve my smile but I am nervous about veneers.', createdAt: ago(7, 4) },
      { role: MessageRole.AI, content: 'That is completely understandable. A consultation can walk through timeline, prep, and whether less invasive options fit your goals first.', createdAt: ago(7, 3) },
      { role: MessageRole.USER, content: 'A low-pressure consult would help.', createdAt: ago(6, 6) }
    ]
  }
];

function buildEmbedding(text: string) {
  const length = text.length;
  return [
    Number((length / 1000).toFixed(3)),
    Number(((length % 97) / 97).toFixed(3)),
    Number(((length % 53) / 53).toFixed(3)),
    Number(((length % 29) / 29).toFixed(3))
  ];
}

function buildChunks(content: string) {
  const sentences = content
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  if (sentences.length <= 2) {
    return sentences;
  }

  const midpoint = Math.ceil(sentences.length / 2);
  return [sentences.slice(0, midpoint).join(' '), sentences.slice(midpoint).join(' ')].filter(Boolean);
}

async function clearPatientData(patientId: string) {
  await prisma.ragEmbedding.deleteMany({
    where: {
      document: {
        is: { patientId }
      }
    }
  });
  await prisma.ragDocument.deleteMany({ where: { patientId } });
  await prisma.attachment.deleteMany({
    where: {
      OR: [{ patientId }, { consultation: { is: { patientId } } }]
    }
  });
  await prisma.payment.deleteMany({
    where: {
      invoice: {
        is: { patientId }
      }
    }
  });
  await prisma.invoice.deleteMany({ where: { patientId } });
  await prisma.prescriptionItem.deleteMany({
    where: {
      prescription: {
        is: { patientId }
      }
    }
  });
  await prisma.prescription.deleteMany({ where: { patientId } });
  await prisma.treatmentPlanItem.deleteMany({
    where: {
      treatmentPlan: {
        is: { patientId }
      }
    }
  });
  await prisma.treatmentPlan.deleteMany({ where: { patientId } });
  await prisma.dentalChart.deleteMany({ where: { patientId } });
  await prisma.dentalHistory.deleteMany({ where: { patientId } });
  await prisma.consultation.deleteMany({ where: { patientId } });
  await prisma.appointment.deleteMany({ where: { patientId } });
  await prisma.currentMedication.deleteMany({ where: { patientId } });
  await prisma.patientAllergy.deleteMany({ where: { patientId } });
  await prisma.patientMedicalHistory.deleteMany({ where: { patientId } });
  await prisma.emergencyContact.deleteMany({ where: { patientId } });
  await prisma.message.deleteMany({ where: { patientId } });
  await prisma.auditLog.deleteMany({
    where: {
      tableName: 'Patient',
      recordId: patientId
    }
  });
}

async function main() {
  const roleSeeds = ['clinic-admin', 'care-coordinator', 'doctor'] as const;
  const roleMap = new Map<string, string>();

  for (const roleName of roleSeeds) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName }
    });
    roleMap.set(roleName, role.id);
  }

  const demoPassword = 'DemoPass123!';
  const doctorPassword = 'DoctorPass123!';
  const [demoPasswordHash, doctorPasswordHash] = await Promise.all([
    bcrypt.hash(demoPassword, 12),
    bcrypt.hash(doctorPassword, 12)
  ]);

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@teralead.app' },
    update: {
      fullName: 'TeraLead Demo Coordinator',
      phone: '+1-555-000-4000',
      passwordHash: demoPasswordHash,
      roleId: roleMap.get('care-coordinator'),
      isActive: true
    },
    create: {
      fullName: 'TeraLead Demo Coordinator',
      email: 'demo@teralead.app',
      phone: '+1-555-000-4000',
      passwordHash: demoPasswordHash,
      roleId: roleMap.get('care-coordinator'),
      isActive: true
    }
  });

  const doctorUser = await prisma.user.upsert({
    where: { email: 'dr.maya.shah@teralead.app' },
    update: {
      fullName: 'Dr. Maya Shah',
      phone: '+1-555-000-4100',
      passwordHash: doctorPasswordHash,
      roleId: roleMap.get('doctor'),
      isActive: true
    },
    create: {
      fullName: 'Dr. Maya Shah',
      email: 'dr.maya.shah@teralead.app',
      phone: '+1-555-000-4100',
      passwordHash: doctorPasswordHash,
      roleId: roleMap.get('doctor'),
      isActive: true
    }
  });

  const doctor = await prisma.doctor.upsert({
    where: { userId: doctorUser.id },
    update: {
      specialization: 'Restorative and Cosmetic Dentistry',
      licenseNumber: 'WA-DDS-48291'
    },
    create: {
      userId: doctorUser.id,
      specialization: 'Restorative and Cosmetic Dentistry',
      licenseNumber: 'WA-DDS-48291'
    }
  });

  const conditionCatalog = new Map<string, string>();
  for (const history of demoPatients.flatMap((patient) => patient.medicalHistory)) {
    const condition = await prisma.medicalCondition.upsert({
      where: { name: history.name },
      update: { category: history.category },
      create: { name: history.name, category: history.category }
    });
    conditionCatalog.set(history.name, condition.id);
  }

  const allergyCatalog = new Map<string, string>();
  for (const allergySeed of demoPatients.flatMap((patient) => patient.allergies)) {
    const allergy = await prisma.allergy.upsert({
      where: { name: allergySeed.name },
      update: {},
      create: { name: allergySeed.name }
    });
    allergyCatalog.set(allergySeed.name, allergy.id);
  }

  for (const patientInput of demoPatients) {
    const patient = await prisma.patient.upsert({
      where: {
        userId_email: {
          userId: demoUser.id,
          email: patientInput.email
        }
      },
      update: {
        assignedDoctorId: doctor.id,
        name: patientInput.name,
        phone: patientInput.phone,
        dob: patientInput.dob,
        gender: patientInput.gender,
        address: patientInput.address,
        bloodGroup: patientInput.bloodGroup,
        medicalNotes: patientInput.medicalNotes,
        notes: patientInput.notes
      },
      create: {
        userId: demoUser.id,
        assignedDoctorId: doctor.id,
        name: patientInput.name,
        email: patientInput.email,
        phone: patientInput.phone,
        dob: patientInput.dob,
        gender: patientInput.gender,
        address: patientInput.address,
        bloodGroup: patientInput.bloodGroup,
        medicalNotes: patientInput.medicalNotes,
        notes: patientInput.notes
      }
    });

    await clearPatientData(patient.id);

    await prisma.emergencyContact.create({
      data: {
        patientId: patient.id,
        ...patientInput.emergencyContact
      }
    });

    for (const history of patientInput.medicalHistory) {
      await prisma.patientMedicalHistory.create({
        data: {
          patientId: patient.id,
          conditionId: conditionCatalog.get(history.name)!,
          status: history.status ?? 'active',
          diagnosedDate: history.diagnosedDate,
          notes: history.notes
        }
      });
    }

    for (const allergy of patientInput.allergies) {
      await prisma.patientAllergy.create({
        data: {
          patientId: patient.id,
          allergyId: allergyCatalog.get(allergy.name)!,
          severity: allergy.severity,
          reaction: allergy.reaction,
          notes: allergy.notes
        }
      });
    }

    for (const medication of patientInput.medications) {
      await prisma.currentMedication.create({
        data: {
          patientId: patient.id,
          ...medication
        }
      });
    }

    for (const entry of patientInput.dentalHistory) {
      await prisma.dentalHistory.create({
        data: {
          patientId: patient.id,
          issueName: entry.issueName,
          description: entry.description,
          treatmentDone: entry.treatmentDone,
          toothNumber: entry.toothNumber,
          recordedAt: entry.recordedAt
        }
      });
    }

    for (const chartEntry of patientInput.dentalChart) {
      await prisma.dentalChart.create({
        data: {
          patientId: patient.id,
          toothNumber: chartEntry.toothNumber,
          condition: chartEntry.condition,
          notes: chartEntry.notes,
          updatedAt: chartEntry.updatedAt
        }
      });
    }

    await prisma.message.createMany({
      data: patientInput.messages.map((message) => ({
        id: randomUUID(),
        patientId: patient.id,
        role: message.role,
        content: message.content,
        createdAt: message.createdAt
      }))
    });

    const consultationSummaries: Array<{
      sourceType: string;
      sourceId: string;
      title: string;
      content: string;
    }> = [];

    for (const appointmentInput of patientInput.appointments) {
      const appointment = await prisma.appointment.create({
        data: {
          patientId: patient.id,
          doctorId: doctor.id,
          appointmentDate: appointmentInput.appointmentDate,
          reasonForVisit: appointmentInput.reasonForVisit,
          status: appointmentInput.status ?? 'scheduled'
        }
      });

      let consultationId: string | null = null;

      if (appointmentInput.consultation) {
        const consultation = await prisma.consultation.create({
          data: {
            appointmentId: appointment.id,
            patientId: patient.id,
            doctorId: doctor.id,
            symptoms: appointmentInput.consultation.symptoms,
            diagnosis: appointmentInput.consultation.diagnosis,
            treatmentPlan: appointmentInput.consultation.treatmentPlan,
            clinicalNotes: appointmentInput.consultation.clinicalNotes,
            followUpDate: appointmentInput.consultation.followUpDate,
            createdAt: appointmentInput.consultation.createdAt ?? appointmentInput.appointmentDate
          }
        });

        consultationId = consultation.id;
        consultationSummaries.push({
          sourceType: 'consultation',
          sourceId: consultation.id,
          title: `${patient.name} consultation summary`,
          content: [
            `Reason for visit: ${appointmentInput.reasonForVisit ?? 'Follow-up review'}.`,
            appointmentInput.consultation.symptoms
              ? `Symptoms: ${appointmentInput.consultation.symptoms}.`
              : '',
            appointmentInput.consultation.diagnosis
              ? `Diagnosis: ${appointmentInput.consultation.diagnosis}.`
              : '',
            appointmentInput.consultation.treatmentPlan
              ? `Plan: ${appointmentInput.consultation.treatmentPlan}.`
              : '',
            appointmentInput.consultation.clinicalNotes
              ? `Notes: ${appointmentInput.consultation.clinicalNotes}.`
              : ''
          ]
            .filter(Boolean)
            .join(' ')
        });

        for (const treatmentPlanSeed of appointmentInput.consultation.treatmentPlans ?? []) {
          const treatmentPlan = await prisma.treatmentPlan.create({
            data: {
              patientId: patient.id,
              doctorId: doctor.id,
              consultationId: consultation.id,
              title: treatmentPlanSeed.title,
              description: treatmentPlanSeed.description,
              status: treatmentPlanSeed.status ?? 'planned',
              estimatedCost: treatmentPlanSeed.estimatedCost
            }
          });

          for (const item of treatmentPlanSeed.items) {
            await prisma.treatmentPlanItem.create({
              data: {
                treatmentPlanId: treatmentPlan.id,
                procedureName: item.procedureName,
                toothNumber: item.toothNumber,
                cost: item.cost,
                status: item.status ?? 'pending',
                notes: item.notes
              }
            });
          }
        }

        for (const prescriptionSeed of appointmentInput.consultation.prescriptions ?? []) {
          const prescription = await prisma.prescription.create({
            data: {
              consultationId: consultation.id,
              patientId: patient.id,
              doctorId: doctor.id
            }
          });

          for (const item of prescriptionSeed.items) {
            await prisma.prescriptionItem.create({
              data: {
                prescriptionId: prescription.id,
                medicineName: item.medicineName,
                dosage: item.dosage,
                frequency: item.frequency,
                duration: item.duration,
                instructions: item.instructions
              }
            });
          }
        }

        for (const attachment of appointmentInput.consultation.attachments ?? []) {
          await prisma.attachment.create({
            data: {
              patientId: patient.id,
              consultationId: consultation.id,
              uploadedById: doctorUser.id,
              fileName: attachment.fileName,
              fileUrl: attachment.fileUrl,
              fileType: attachment.fileType,
              description: attachment.description
            }
          });
        }
      }

      if (appointmentInput.invoice) {
        const invoice = await prisma.invoice.create({
          data: {
            patientId: patient.id,
            appointmentId: appointment.id,
            totalAmount: appointmentInput.invoice.totalAmount,
            discount: appointmentInput.invoice.discount ?? 0,
            finalAmount: appointmentInput.invoice.finalAmount,
            status: appointmentInput.invoice.status ?? 'unpaid'
          }
        });

        for (const payment of appointmentInput.invoice.payments ?? []) {
          await prisma.payment.create({
            data: {
              invoiceId: invoice.id,
              amount: payment.amount,
              paymentMethod: payment.paymentMethod,
              paymentDate: payment.paymentDate,
              notes: payment.notes
            }
          });
        }
      }

      if (!consultationId && appointmentInput.status === 'scheduled') {
        consultationSummaries.push({
          sourceType: 'appointment',
          sourceId: appointment.id,
          title: `${patient.name} appointment plan`,
          content: `Upcoming appointment scheduled for ${appointmentInput.reasonForVisit ?? 'patient follow-up'} on ${appointmentInput.appointmentDate.toISOString()}.`
        });
      }
    }

    const ragDocuments = [
      {
        sourceType: 'patient-intake',
        sourceId: patient.id,
        title: `${patient.name} intake summary`,
        content: [
          `Patient: ${patient.name}.`,
          patient.medicalNotes ? `Medical notes: ${patient.medicalNotes}.` : '',
          patient.notes ? `Clinic notes: ${patient.notes}.` : '',
          patientInput.allergies.length
            ? `Allergies: ${patientInput.allergies.map((item) => item.name).join(', ')}.`
            : 'Allergies: none documented.',
          patientInput.medications.length
            ? `Current medications: ${patientInput.medications.map((item) => item.medicineName).join(', ')}.`
            : 'Current medications: none documented.'
        ]
          .filter(Boolean)
          .join(' ')
      },
      ...consultationSummaries.map((summary) => ({
        sourceType: summary.sourceType,
        sourceId: summary.sourceId,
        title: summary.title,
        content: summary.content
      }))
    ];

    for (const ragDocument of ragDocuments) {
      const document = await prisma.ragDocument.create({
        data: {
          patientId: patient.id,
          ...ragDocument
        }
      });

      for (const chunkText of buildChunks(ragDocument.content)) {
        await prisma.ragEmbedding.create({
          data: {
            documentId: document.id,
            chunkText,
            embedding: buildEmbedding(chunkText)
          }
        });
      }
    }

    await prisma.auditLog.create({
      data: {
        userId: demoUser.id,
        action: 'seed_patient_profile',
        tableName: 'Patient',
        recordId: patient.id,
        newData: {
          patientName: patient.name,
          assignedDoctorId: doctor.id,
          seededAppointments: patientInput.appointments.length,
          seededMessages: patientInput.messages.length
        }
      }
    });
  }

  console.log('Seed complete');
  console.log(`Coordinator email: ${demoUser.email}`);
  console.log(`Coordinator password: ${demoPassword}`);
  console.log(`Doctor email: ${doctorUser.email}`);
  console.log(`Doctor password: ${doctorPassword}`);
  console.log(`Demo patients: ${demoPatients.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
