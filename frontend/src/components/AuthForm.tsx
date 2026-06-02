'use client';

import { useState } from 'react';

type Props = {
  description: string;
  demoCredentials?: {
    email: string;
    password: string;
  };
  title: string;
  submitLabel: string;
  onSubmit: (values: { email: string; password: string }) => Promise<void>;
};

export function AuthForm({ title, description, demoCredentials, submitLabel, onSubmit }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="surface-strong ring-soft mx-auto w-full max-w-md rounded-[2rem] p-7 text-ink-950">
      <div className="mb-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.32em] text-brand-600">Clinic access</p>
        <h1 className="font-display text-4xl leading-none text-ink-950">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-ink-500">{description}</p>
      </div>
      <form
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setSubmitting(true);
          setError(null);
          try {
            await onSubmit({ email, password });
          } catch (err) {
            setError((err as Error).message);
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.26em] text-ink-500">Email</span>
          <input
            className="hairline w-full rounded-2xl bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-brand-500/[0.35]"
            placeholder="you@clinic.com"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.26em] text-ink-500">Password</span>
          <input
            className="hairline w-full rounded-2xl bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-brand-500/[0.35]"
            placeholder="At least 8 characters"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </label>
        {demoCredentials ? (
          <button
            type="button"
            className="rounded-full border border-brand-500/20 bg-brand-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-brand-600 transition hover:border-brand-500/40"
            onClick={() => {
              setEmail(demoCredentials.email);
              setPassword(demoCredentials.password);
            }}
          >
            Use demo account
          </button>
        ) : null}
        {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}
        <button
          className="w-full rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold uppercase tracking-[0.22em] text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={submitting}
          type="submit"
        >
          {submitting ? 'Please wait...' : submitLabel}
        </button>
      </form>
    </div>
  );
}
