'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BrandMark } from '@/components/BrandMark';
import { AuthForm } from '@/components/AuthForm';
import { useAuth } from '@/features/auth/AuthProvider';
import { register } from '@/features/auth/authApi';

export default function RegisterPage() {
  const router = useRouter();
  const auth = useAuth();

  useEffect(() => {
    if (auth.isReady && auth.isAuthenticated) {
      router.replace('/patients');
    }
  }, [auth.isAuthenticated, auth.isReady, router]);

  if (!auth.isReady) {
    return null;
  }

  return (
    <main className="grid min-h-screen px-5 py-6 md:px-8">
      <div className="mx-auto grid w-full max-w-6xl gap-8 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="surface-panel ring-soft relative overflow-hidden rounded-[2.5rem] p-8 md:p-12">
          <div className="hero-orb absolute right-10 top-8 h-28 w-28 rounded-full bg-ember-500/[0.15] blur-xl" />
          <BrandMark />
          <div className="mt-14 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.36em] text-brand-600">Launch a local MVP</p>
            <h1 className="font-display mt-4 text-5xl leading-[0.95] text-ink-950 md:text-6xl">
              Give your clinic team a sharp intake and follow-up cockpit.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-ink-500">
              Register a new account if you want to test a clean tenant, or use the seeded demo account from the login screen to explore the preloaded workflow immediately.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {[
              ['One board', 'Patients, notes, message history, and AI drafting live in a single workspace.'],
              ['Signal-driven', 'Urgency, momentum, and follow-up suggestions are surfaced automatically.'],
              ['Low-friction setup', 'Docker-backed Postgres plus root scripts keep the local startup path short.'],
              ['Demo-friendly', 'The default seed data is opinionated enough to feel like a product, not a scaffold.']
            ].map(([title, copy], index) => (
              <div key={title} className="surface-strong ring-soft rounded-[1.6rem] p-5" style={{ animationDelay: `${index * 80}ms` }}>
                <p className="text-sm font-semibold text-ink-950">{title}</p>
                <p className="mt-2 text-sm leading-6 text-ink-500">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center">
          <div className="w-full">
            <AuthForm
              title="Create account"
              description="Start a separate workspace for your own test data. Registration signs you in immediately and drops you into the patient board."
              submitLabel="Create workspace"
              onSubmit={async (values) => {
                const result = await register(values);
                auth.login(result.email);
                router.push('/patients');
              }}
            />
            <p className="mt-5 text-center text-sm text-ink-500">
              Already registered?{' '}
              <Link className="font-semibold text-brand-600" href="/login">
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
