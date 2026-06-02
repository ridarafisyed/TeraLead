'use client';

import Link from 'next/link';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { BrandMark } from '@/components/BrandMark';
import { PatientModal } from '@/components/PatientModal';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  buildPatientInsight,
  buildPortfolioMetrics,
  formatRelativeDate,
  getInitials,
  type PatientSegment
} from '@/features/patients/patientInsights';
import { createPatient, deletePatient, listPatients, updatePatient } from '@/features/patients/patientApi';
import type { Patient } from '@/features/patients/types';

type BoardPatient = Patient & {
  insight: ReturnType<typeof buildPatientInsight>;
};

const SEGMENT_OPTIONS: Array<{ key: PatientSegment; label: string }> = [
  { key: 'all', label: 'All patients' },
  { key: 'attention', label: 'Needs attention' },
  { key: 'follow-up', label: 'Follow-up ready' },
  { key: 'intake', label: 'New intake' },
  { key: 'stable', label: 'Stable' }
];

function toneClasses(tone: BoardPatient['insight']['tone']) {
  switch (tone) {
    case 'critical':
      return 'bg-ember-500/[0.12] text-ember-700';
    case 'watch':
      return 'bg-amber-100 text-amber-700';
    case 'active':
      return 'bg-brand-50 text-brand-600';
    default:
      return 'bg-ink-950/[0.06] text-ink-500';
  }
}

function byPriority(left: BoardPatient, right: BoardPatient) {
  return right.insight.priorityScore - left.insight.priorityScore;
}

export default function PatientsPage() {
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [segment, setSegment] = useState<PatientSegment>('all');
  const [editing, setEditing] = useState<Patient | null>(null);
  const [creating, setCreating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const auth = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const patientsQuery = useQuery({
    queryKey: ['patients', deferredSearch],
    queryFn: () => listPatients({ limit: 100, q: deferredSearch }),
    enabled: auth.isReady && auth.isAuthenticated
  });

  const createMutation = useMutation({
    mutationFn: createPatient,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['patients'] })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof updatePatient>[1] }) => updatePatient(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['patients'] })
  });

  const deleteMutation = useMutation({
    mutationFn: deletePatient,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['patients'] })
  });

  useEffect(() => {
    if (auth.isReady && !auth.isAuthenticated) {
      router.replace('/login');
    }
  }, [auth.isAuthenticated, auth.isReady, router]);

  const patients = useMemo<BoardPatient[]>(
    () =>
      (patientsQuery.data?.items ?? [])
        .map((patient) => ({
          ...patient,
          insight: buildPatientInsight(patient)
        }))
        .sort(byPriority),
    [patientsQuery.data?.items]
  );

  const visiblePatients = useMemo(() => {
    if (segment === 'all') {
      return patients;
    }

    return patients.filter((patient) => patient.insight.segment === segment);
  }, [patients, segment]);

  const metrics = useMemo(() => buildPortfolioMetrics(patients), [patients]);
  const spotlight = visiblePatients[0] ?? patients[0] ?? null;
  const queue = visiblePatients.slice(0, 4);

  if (!auth.isReady || !auth.isAuthenticated) {
    return null;
  }

  return (
    <main className="min-h-screen px-4 py-5 md:px-8 md:py-7">
      <div className="mx-auto max-w-7xl">
        <header className="mb-5 flex flex-col gap-4 rounded-[2rem] border border-ink-950/[0.08] bg-white/[0.65] px-5 py-4 backdrop-blur md:flex-row md:items-center md:justify-between md:px-7">
          <div className="flex items-center gap-4">
            <BrandMark href="/" />
            <div className="text-sm text-ink-500">
              <p className="font-semibold text-ink-950">Clinic</p>
              <p>{auth.userEmail ?? 'Authenticated workspace'}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="rounded-full border border-ink-950/10 bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-ink-950"
            >
              Overview
            </Link>
            <button
              className="rounded-full border border-ink-950/10 bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-ink-950"
              onClick={async () => {
                await auth.logout();
                router.replace('/login');
              }}
            >
              Logout
            </button>
          </div>
        </header>

        <section className="surface-panel ring-soft relative overflow-hidden rounded-[2.6rem] px-6 py-7 md:px-8 md:py-9">
          <div className="hero-orb absolute right-[-4rem] top-[-2rem] h-40 w-40 rounded-full bg-brand-500/10 blur-3xl" />
          <div className="hero-orb absolute bottom-[-4rem] left-10 h-44 w-44 rounded-full bg-ember-500/[0.15] blur-3xl" />
          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr] xl:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.34em] text-brand-600">Morning huddle</p>
              <h1 className="font-display mt-4 text-5xl leading-[0.95] text-ink-950 md:text-6xl">
                A sharper patient board with AI-ready context built in.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-ink-500">
                Prioritize urgent follow-ups, spot new intakes, and move straight into a patient workspace without leaving the board.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  className="rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-600"
                  onClick={() => setCreating(true)}
                >
                  Add patient
                </button>
                <div className="flex min-w-[280px] flex-1 items-center gap-3 rounded-full border border-brand-500/20 bg-brand-50 px-4 py-3 text-brand-600">
                  <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">
                    Search
                  </span>
                  <label className="sr-only" htmlFor="patient-search">
                    Search patients by name, email, or phone
                  </label>
                  <input
                    id="patient-search"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-brand-600/70"
                    placeholder="Search patients by name, email, or phone"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                  {search ? (
                    <button
                      type="button"
                      className="shrink-0 rounded-full border border-brand-500/20 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-600"
                      onClick={() => setSearch('')}
                    >
                      Clear
                    </button>
                  ) : (
                    <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-brand-600/70">
                      Server-backed
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ['Patients in motion', String(metrics.totalPatients)],
                ['Need attention', String(metrics.attention)],
                ['AI-active records', String(metrics.activeChats)],
                ['Momentum score', `${metrics.momentumScore}%`]
              ].map(([label, value]) => (
                <div key={label} className="surface-strong ring-soft rounded-[1.7rem] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ink-500">{label}</p>
                  <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-ink-950">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.18fr_0.82fr]">
          <div className="space-y-5">
            <div className="surface-strong ring-soft rounded-[2rem] p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-600">Live board</p>
                  <p className="mt-2 text-sm leading-6 text-ink-500">
                    Filter by urgency, intake stage, or follow-up momentum. Search runs against name, email, and phone.
                  </p>
                </div>
                <div className="text-sm text-ink-500 lg:max-w-sm lg:text-right">
                  {deferredSearch ? (
                    <p>
                      Showing results for <span className="font-semibold text-ink-950">“{deferredSearch}”</span>
                    </p>
                  ) : (
                    <p>Use the hero search bar above to find patients by name, email, or phone.</p>
                  )}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {SEGMENT_OPTIONS.map((option) => (
                  <button
                    key={option.key}
                    className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] transition ${
                      segment === option.key
                        ? 'bg-ink-950 text-white'
                        : 'border border-ink-950/10 bg-white/70 text-ink-500 hover:border-brand-500/30 hover:text-ink-950'
                    }`}
                    onClick={() => setSegment(option.key)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {actionError ? <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p> : null}
            </div>

            <section className="space-y-4">
              {patientsQuery.isLoading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="surface-strong ring-soft h-48 animate-pulse rounded-[2rem]" />
                ))
              ) : null}

              {patientsQuery.error ? (
                <div className="surface-strong ring-soft rounded-[2rem] p-6 text-sm text-red-700">
                  {(patientsQuery.error as Error).message}
                </div>
              ) : null}

              {!patientsQuery.isLoading && !patientsQuery.error && visiblePatients.length === 0 ? (
                <div className="surface-strong ring-soft rounded-[2rem] p-8">
                  <p className="font-display text-3xl text-ink-950">No patients match this view.</p>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-ink-500">
                    Clear the current search or add a new patient to start building the board.
                  </p>
                </div>
              ) : null}

              {visiblePatients.map((patient, index) => (
                <article key={patient.id} className="surface-strong ring-soft fade-rise rounded-[2.1rem] p-6" style={{ animationDelay: `${index * 50}ms` }}>
                  <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                    <div className="flex gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.4rem] bg-ink-950 text-sm font-semibold uppercase tracking-[0.18em] text-white">
                        {getInitials(patient.name)}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-ink-950">{patient.name}</h2>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${toneClasses(patient.insight.tone)}`}>
                            {patient.insight.label}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-ink-500">
                          {patient.email} · {patient.phone}
                        </p>
                        <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-500">
                          {patient.medicalNotes?.trim() || 'No medical notes yet. Use the workspace to capture context and guide the next conversation.'}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-2 text-sm text-ink-500">
                      <p>
                        <span className="font-semibold text-ink-950">Priority</span> {patient.insight.priorityScore}/100
                      </p>
                      <p>
                        <span className="font-semibold text-ink-950">Last activity</span> {formatRelativeDate(patient.lastMessageAt ?? patient.createdAt)}
                      </p>
                      <p>
                        <span className="font-semibold text-ink-950">AI messages</span> {patient.messageCount ?? 0}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">Next move</p>
                      <p className="mt-2 text-sm leading-6 text-ink-950">{patient.insight.nextAction}</p>
                      <p className="mt-2 text-sm leading-6 text-ink-500">{patient.insight.summary}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {patient.insight.tags.map((tag) => (
                          <span key={tag} className="rounded-full border border-ink-950/10 bg-white/80 px-3 py-1 text-xs font-medium text-ink-500">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/patients/${patient.id}`}
                        className="rounded-full bg-ink-950 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-600"
                      >
                        Open workspace
                      </Link>
                      <button
                        className="rounded-full border border-ink-950/10 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink-950"
                        onClick={() => setEditing(patient)}
                      >
                        Edit
                      </button>
                      <button
                        className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-red-700"
                        onClick={async () => {
                          const confirmed = window.confirm(`Delete ${patient.name}? This also removes the message history.`);
                          if (!confirmed) {
                            return;
                          }

                          setActionError(null);
                          try {
                            await deleteMutation.mutateAsync(patient.id);
                          } catch (error) {
                            setActionError((error as Error).message);
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          </div>

          <aside className="space-y-5">
            <section className="surface-strong ring-soft rounded-[2rem] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-600">Priority spotlight</p>
              {spotlight ? (
                <>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-[1.4rem] bg-brand-500 text-sm font-semibold uppercase tracking-[0.18em] text-white">
                      {getInitials(spotlight.name)}
                    </div>
                    <div>
                      <h2 className="text-2xl font-semibold tracking-[-0.03em] text-ink-950">{spotlight.name}</h2>
                      <p className="text-sm text-ink-500">{spotlight.insight.label}</p>
                    </div>
                  </div>
                  <div className="mt-5 rounded-[1.6rem] bg-ink-950 px-5 py-5 text-white">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-100">Recommended action</p>
                    <p className="mt-3 text-lg leading-7">{spotlight.insight.nextAction}</p>
                    <p className="mt-3 text-sm leading-6 text-white/70">{spotlight.insight.summary}</p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {spotlight.insight.tags.map((tag) => (
                      <span key={tag} className="rounded-full border border-ink-950/10 bg-white/80 px-3 py-1 text-xs font-medium text-ink-500">
                        {tag}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <p className="mt-4 text-sm text-ink-500">The spotlight card fills once patient data is available.</p>
              )}
            </section>

            <section className="surface-strong ring-soft rounded-[2rem] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-600">Care queue</p>
              <div className="mt-4 space-y-3">
                {queue.length === 0 ? (
                  <p className="text-sm text-ink-500">No queue items yet.</p>
                ) : (
                  queue.map((patient) => (
                    <Link
                      key={patient.id}
                      href={`/patients/${patient.id}`}
                      className="block rounded-[1.4rem] border border-ink-950/[0.08] bg-white/80 px-4 py-4 transition hover:border-brand-500/30"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-ink-950">{patient.name}</p>
                        <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${toneClasses(patient.insight.tone)}`}>
                          {patient.insight.label}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-ink-500">{patient.insight.nextAction}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.2em] text-ink-500">
                        {formatRelativeDate(patient.lastMessageAt ?? patient.createdAt)} · score {patient.insight.priorityScore}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </section>

            <section className="surface-strong ring-soft rounded-[2rem] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-600">Board notes</p>
              <div className="mt-4 space-y-3 text-sm leading-6 text-ink-500">
                <p className="rounded-[1.4rem] bg-white/80 px-4 py-4">
                  This MVP now behaves like a real command board: triage signal, follow-up momentum, and workspace entry are all visible from one screen.
                </p>
                <p className="rounded-[1.4rem] bg-white/80 px-4 py-4">
                  The seeded demo data is intentionally varied so the board feels alive on first boot.
                </p>
                <p className="rounded-[1.4rem] bg-white/80 px-4 py-4">
                  Open any patient to use the AI copilot flow and continue a realistic conversation trail.
                </p>
              </div>
            </section>
          </aside>
        </section>
      </div>

      {creating ? (
        <PatientModal
          title="Add patient"
          onClose={() => {
            setActionError(null);
            setCreating(false);
          }}
          onSubmit={async (values) => {
            setActionError(null);
            await createMutation.mutateAsync(values);
          }}
        />
      ) : null}

      {editing ? (
        <PatientModal
          title="Update patient"
          initialValues={{
            ...editing,
            dob: editing.dob,
            medicalNotes: editing.medicalNotes ?? ''
          }}
          onClose={() => {
            setActionError(null);
            setEditing(null);
          }}
          onSubmit={async (values) => {
            setActionError(null);
            await updateMutation.mutateAsync({ id: editing.id, payload: values });
          }}
        />
      ) : null}
    </main>
  );
}
