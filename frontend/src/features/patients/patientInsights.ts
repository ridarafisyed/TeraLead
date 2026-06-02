import type { Patient } from './types';

export type PatientSegment = 'all' | 'attention' | 'follow-up' | 'intake' | 'stable';

export type PatientInsight = {
  segment: Exclude<PatientSegment, 'all'>;
  label: string;
  tone: 'critical' | 'watch' | 'active' | 'steady';
  priorityScore: number;
  nextAction: string;
  summary: string;
  tags: string[];
};

const URGENT_KEYWORDS = [
  'pain',
  'swelling',
  'bleeding',
  'infection',
  'canal',
  'sensitivity',
  'irritation',
  'urgent',
  'discomfort',
  'follow-up'
];

const COSMETIC_KEYWORDS = ['whitening', 'aligner', 'veneer', 'smile', 'cosmetic'];

function includesKeyword(text: string, keywords: string[]) {
  return keywords.some((keyword) => text.includes(keyword));
}

function differenceInDays(dateString: string) {
  const timestamp = new Date(dateString).getTime();
  return Math.max(0, Math.floor((Date.now() - timestamp) / (1000 * 60 * 60 * 24)));
}

export function getPatientAge(dob: string) {
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate());

  if (beforeBirthday) {
    age -= 1;
  }

  return age;
}

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function formatRelativeDate(value: string | null | undefined) {
  if (!value) {
    return 'No recent activity';
  }

  const days = differenceInDays(value);
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(value));
}

export function buildPatientInsight(patient: Patient): PatientInsight {
  const notes = (patient.medicalNotes ?? '').toLowerCase();
  const preview = (patient.lastMessagePreview ?? '').toLowerCase();
  const signalText = `${notes} ${preview}`.trim();
  const messageCount = patient.messageCount ?? 0;
  const patientAge = getPatientAge(patient.dob);
  const createdDaysAgo = differenceInDays(patient.createdAt);
  const lastActivityDaysAgo = differenceInDays(patient.lastMessageAt ?? patient.createdAt);
  const hasUrgentSignals = includesKeyword(signalText, URGENT_KEYWORDS);
  const hasCosmeticInterest = includesKeyword(signalText, COSMETIC_KEYWORDS);

  if (hasUrgentSignals) {
    return {
      segment: 'attention',
      label: 'Needs attention',
      tone: 'critical',
      priorityScore: Math.min(96, 74 + messageCount * 4 + Math.max(0, 14 - lastActivityDaysAgo)),
      nextAction: 'Same-day callback with care instructions',
      summary: 'Symptoms or follow-up language suggest this patient should be contacted quickly.',
      tags: ['Priority', patientAge >= 55 ? 'Senior care' : 'Clinical follow-up', hasCosmeticInterest ? 'Treatment upsell' : 'High touch']
    };
  }

  if (messageCount === 0 || createdDaysAgo <= 10) {
    return {
      segment: 'intake',
      label: 'New intake',
      tone: 'watch',
      priorityScore: Math.min(89, 58 + Math.max(0, 12 - createdDaysAgo) * 2),
      nextAction: 'Confirm first appointment and send welcome brief',
      summary: 'Fresh lead with limited history. This is where fast response matters most.',
      tags: ['New', hasCosmeticInterest ? 'Cosmetic interest' : 'Warm lead', patientAge < 30 ? 'Young adult' : 'Family profile']
    };
  }

  if (messageCount >= 2) {
    return {
      segment: 'follow-up',
      label: 'Follow-up ready',
      tone: 'active',
      priorityScore: Math.min(90, 63 + messageCount * 3 + Math.max(0, 9 - lastActivityDaysAgo)),
      nextAction: hasCosmeticInterest ? 'Offer a consultation package' : 'Send progress check and next-step plan',
      summary: 'Conversation is active enough to justify a guided follow-up instead of a passive wait.',
      tags: ['AI active', hasCosmeticInterest ? 'Cosmetic journey' : 'Care journey', lastActivityDaysAgo <= 3 ? 'Recently engaged' : 'Re-engage']
    };
  }

  return {
    segment: 'stable',
    label: 'Stable',
    tone: 'steady',
    priorityScore: Math.max(38, 52 - lastActivityDaysAgo),
    nextAction: 'Add to weekly reminder cadence',
    summary: 'No urgent signals right now. Keep the relationship warm with light-touch follow-up.',
    tags: ['Low risk', hasCosmeticInterest ? 'Future elective work' : 'Routine care', patientAge >= 45 ? 'Recall candidate' : 'Light touch']
  };
}

export function buildPortfolioMetrics(patients: Patient[]) {
  const insights = patients.map(buildPatientInsight);
  const activeChats = patients.filter((patient) => (patient.messageCount ?? 0) > 0).length;
  const attention = insights.filter((insight) => insight.segment === 'attention').length;
  const intake = insights.filter((insight) => insight.segment === 'intake').length;
  const followUp = insights.filter((insight) => insight.segment === 'follow-up').length;

  return {
    totalPatients: patients.length,
    attention,
    intake,
    followUp,
    activeChats,
    momentumScore:
      patients.length === 0 ? 0 : Math.round((activeChats * 1.4 + followUp * 1.2 + attention * 1.6) / patients.length * 25)
  };
}
