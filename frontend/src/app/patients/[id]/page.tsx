'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BrandMark } from '@/components/BrandMark';
import { useAuth } from '@/features/auth/AuthProvider';
import { listMessages, sendChat, type Message, type MessageListResponse } from '@/features/chat/chatApi';
import {
  buildPatientInsight,
  formatDate,
  formatRelativeDate,
  getInitials,
  getPatientAge
} from '@/features/patients/patientInsights';
import { getPatient } from '@/features/patients/patientApi';

const QUICK_PROMPTS = [
  'Draft a same-day response that sounds calm, clear, and helpful.',
  'Summarize the next best follow-up step for this patient.',
  'Write a short message that includes reassurance plus red-flag guidance.'
];

export default function PatientChatPage() {
  const params = useParams<{ id: string }>();
  const patientId = params.id;
  const router = useRouter();
  const auth = useAuth();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [sendError, setSendError] = useState<string | null>(null);
  const [aiWarning, setAiWarning] = useState<string | null>(null);

  useEffect(() => {
    if (auth.isReady && !auth.isAuthenticated) {
      router.replace('/login');
    }
  }, [auth.isAuthenticated, auth.isReady, router]);

  const patientQuery = useQuery({
    queryKey: ['patient', patientId],
    queryFn: () => getPatient(patientId),
    enabled: auth.isReady && auth.isAuthenticated
  });

  const messagesQuery = useQuery({
    queryKey: ['messages', patientId],
    queryFn: () => listMessages(patientId, 100),
    enabled: auth.isReady && auth.isAuthenticated
  });

  const sendMutation = useMutation({
    mutationFn: sendChat,
    onMutate: async ({ message }) => {
      setAiWarning(null);
      setSendError(null);
      await queryClient.cancelQueries({ queryKey: ['messages', patientId] });
      const previous = queryClient.getQueryData<MessageListResponse>(['messages', patientId]);
      const optimisticUserMessage: Message = {
        id: `optimistic-user-${crypto.randomUUID()}`,
        patientId,
        role: 'USER',
        content: message,
        createdAt: new Date().toISOString()
      };

      queryClient.setQueryData<MessageListResponse>(['messages', patientId], {
        items: [...(previous?.items ?? []), optimisticUserMessage]
      });

      return { previous };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['messages', patientId], context.previous);
      }
      setAiWarning(null);
      setSendError((error as Error).message);
    },
    onSuccess: (data) => {
      setAiWarning(data.warning ?? null);
      queryClient.setQueryData<MessageListResponse>(['messages', patientId], (current) => ({
        items: [
          ...(current?.items ?? []),
          {
            id: `optimistic-ai-${crypto.randomUUID()}`,
            patientId,
            role: 'AI',
            content: data.reply,
            createdAt: new Date().toISOString()
          }
        ]
      }));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', patientId] });
    }
  });

  const patient = useMemo(() => {
    if (!patientQuery.data) {
      return null;
    }

    const messages = messagesQuery.data?.items ?? [];
    const lastMessage = messages[messages.length - 1];

    return {
      ...patientQuery.data,
      messageCount: messages.length,
      lastMessageAt: lastMessage?.createdAt ?? null,
      lastMessagePreview: lastMessage?.content ?? null
    };
  }, [messagesQuery.data?.items, patientQuery.data]);

  const insight = useMemo(() => (patient ? buildPatientInsight(patient) : null), [patient]);
  const messageItems = messagesQuery.data?.items ?? [];

  if (!auth.isReady || !auth.isAuthenticated) {
    return null;
  }

  return (
    <main className="min-h-screen px-4 py-5 md:px-8 md:py-7">
      <div className="mx-auto max-w-7xl">
        <header className="mb-5 flex flex-col gap-4 rounded-[2rem] border border-ink-950/[0.08] bg-white/[0.65] px-5 py-4 backdrop-blur md:flex-row md:items-center md:justify-between md:px-7">
          <div className="flex items-center gap-4">
            <BrandMark href="/" compact />
            <div className="text-sm text-ink-500">
              <p className="font-semibold text-ink-950">Patient workspace</p>
              <p>{patientQuery.data?.name ?? 'Loading patient'}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/patients"
              className="rounded-full border border-ink-950/10 bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-ink-950"
            >
              Back to board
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

        {patientQuery.isLoading ? (
          <div className="surface-strong ring-soft h-[28rem] animate-pulse rounded-[2.4rem]" />
        ) : null}

        {patientQuery.error ? (
          <div className="surface-strong ring-soft rounded-[2rem] p-6 text-sm text-red-700">
            {(patientQuery.error as Error).message}
          </div>
        ) : null}

        {patient && insight ? (
          <>
            <section className="surface-panel ring-soft relative overflow-hidden rounded-[2.6rem] px-6 py-7 md:px-8 md:py-9">
              <div className="hero-orb absolute right-0 top-0 h-36 w-36 rounded-full bg-brand-500/10 blur-3xl" />
              <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                <div className="max-w-3xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.34em] text-brand-600">Patient brief</p>
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-[1.6rem] bg-ink-950 text-base font-semibold uppercase tracking-[0.22em] text-white">
                      {getInitials(patient.name)}
                    </div>
                    <div>
                      <h1 className="font-display text-5xl leading-none text-ink-950">{patient.name}</h1>
                      <p className="mt-2 text-sm text-ink-500">
                        {patient.email} · {patient.phone}
                      </p>
                    </div>
                  </div>
                  <p className="mt-6 max-w-2xl text-base leading-7 text-ink-500">
                    {patient.medicalNotes?.trim() || 'No notes yet. Use the copilot to draft the next response and expand the patient context.'}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {insight.tags.map((tag) => (
                      <span key={tag} className="rounded-full border border-ink-950/10 bg-white/75 px-3 py-1 text-xs font-medium text-ink-500">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                  {[
                    ['Priority score', `${insight.priorityScore}/100`],
                    ['Last activity', formatRelativeDate(patient.lastMessageAt ?? patient.createdAt)],
                    ['Conversation turns', String(patient.messageCount ?? 0)]
                  ].map(([label, value]) => (
                    <div key={label} className="surface-strong ring-soft rounded-[1.7rem] p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ink-500">{label}</p>
                      <p className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-ink-950">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="mt-6 grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
              <aside className="space-y-5">
                <div className="surface-strong ring-soft rounded-[2rem] p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-600">Profile facts</p>
                  <div className="mt-4 grid gap-4 text-sm text-ink-500 sm:grid-cols-2 xl:grid-cols-1">
                    <div className="rounded-[1.5rem] bg-white/80 px-4 py-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-500">Age</p>
                      <p className="mt-2 text-lg font-semibold text-ink-950">{getPatientAge(patient.dob)} years</p>
                    </div>
                    <div className="rounded-[1.5rem] bg-white/80 px-4 py-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-500">Added</p>
                      <p className="mt-2 text-lg font-semibold text-ink-950">{formatDate(patient.createdAt)}</p>
                    </div>
                    <div className="rounded-[1.5rem] bg-white/80 px-4 py-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-500">Status</p>
                      <p className="mt-2 text-lg font-semibold text-ink-950">{insight.label}</p>
                    </div>
                    <div className="rounded-[1.5rem] bg-white/80 px-4 py-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-500">Next move</p>
                      <p className="mt-2 text-sm leading-6 text-ink-950">{insight.nextAction}</p>
                    </div>
                  </div>
                </div>

                <div className="surface-strong ring-soft rounded-[2rem] p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-600">Copilot prompt starters</p>
                  <div className="mt-4 space-y-3">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        className="w-full rounded-[1.4rem] border border-ink-950/[0.08] bg-white/80 px-4 py-4 text-left text-sm leading-6 text-ink-500 transition hover:border-brand-500/30 hover:text-ink-950"
                        onClick={() => setText(prompt)}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="surface-strong ring-soft rounded-[2rem] p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-600">Care framing</p>
                  <div className="mt-4 space-y-3 text-sm leading-6 text-ink-500">
                    <p className="rounded-[1.4rem] bg-white/80 px-4 py-4">
                      Use the AI copilot to draft first-pass responses, then adjust tone and treatment detail before sending externally.
                    </p>
                    <p className="rounded-[1.4rem] bg-white/80 px-4 py-4">
                      For urgent symptoms, the safest pattern is reassurance plus a clear escalation path.
                    </p>
                  </div>
                </div>
              </aside>

              <section className="surface-strong ring-soft flex min-h-[42rem] flex-col rounded-[2rem] p-6">
                <div className="flex flex-col gap-3 border-b border-ink-950/[0.08] pb-5 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-600">AI copilot</p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink-950">Conversation workspace</h2>
                  </div>
                  <p className="max-w-sm text-sm leading-6 text-ink-500">
                    This thread is advisory-only. Use it to shape a thoughtful patient reply or internal follow-up brief.
                  </p>
                </div>

                <div className="mt-5 flex-1 space-y-4 overflow-y-auto pr-1">
                  {aiWarning ? (
                    <div className="rounded-[1.5rem] border border-amber-300/60 bg-amber-50 px-4 py-4 text-sm leading-6 text-amber-900">
                      {aiWarning}
                    </div>
                  ) : null}
                  {messagesQuery.isLoading ? (
                    Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="h-24 animate-pulse rounded-[1.5rem] bg-sand-200/60" />
                    ))
                  ) : null}

                  {!messagesQuery.isLoading && messageItems.length === 0 ? (
                    <div className="rounded-[1.7rem] border border-dashed border-ink-950/[0.12] bg-white/70 px-5 py-6 text-sm leading-6 text-ink-500">
                      No messages yet. Start the conversation with a prompt such as “Draft a same-day response.”
                    </div>
                  ) : null}

                  {messageItems.map((message) => (
                    <div key={message.id} className={message.role === 'USER' ? 'flex justify-end' : 'flex justify-start'}>
                      <div
                        className={`max-w-[85%] rounded-[1.6rem] px-4 py-4 text-sm leading-6 ${
                          message.role === 'USER'
                            ? 'bg-ink-950 text-white shadow-[0_20px_40px_rgba(17,27,25,0.12)]'
                            : 'bg-sand-100 text-ink-950'
                        }`}
                      >
                        <p>{message.content}</p>
                        <p className={`mt-3 text-[11px] uppercase tracking-[0.18em] ${message.role === 'USER' ? 'text-white/60' : 'text-ink-500'}`}>
                          {message.role === 'USER' ? 'Team note' : 'AI draft'} · {formatDate(message.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                  {sendMutation.isPending ? <p className="text-sm text-ink-500">Copilot is drafting a response...</p> : null}
                </div>

                <div className="mt-5 border-t border-ink-950/[0.08] pt-5">
                  <form
                    className="space-y-4"
                    onSubmit={async (event) => {
                      event.preventDefault();
                      const message = text.trim();
                      if (!message) {
                        return;
                      }

                      setText('');
                      await sendMutation.mutateAsync({ patientId, message });
                    }}
                  >
                    <textarea
                      className="hairline min-h-32 w-full rounded-[1.6rem] bg-white/[0.85] px-4 py-4 text-sm leading-6 outline-none transition focus:border-transparent focus:ring-2 focus:ring-brand-500/30"
                      value={text}
                      onChange={(event) => setText(event.target.value)}
                      placeholder="Ask the copilot to draft a response, summarize next steps, or create an internal callback brief."
                    />
                    {sendError ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{sendError}</p> : null}
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <p className="text-sm text-ink-500">
                        Tip: mention tone, urgency, and desired outcome to get a more usable draft.
                      </p>
                      <button
                        className="rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={sendMutation.isPending}
                        type="submit"
                      >
                        Draft response
                      </button>
                    </div>
                  </form>
                </div>
              </section>
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
