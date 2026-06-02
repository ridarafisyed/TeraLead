'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BrandMark } from '@/components/BrandMark';
import { AuthForm } from '@/components/AuthForm';
import { useAuth } from '@/features/auth/AuthProvider';
import { login } from '@/features/auth/authApi';

export default function LoginPage() {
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
      <div className="mx-auto grid w-full max-w-6xl gap-8 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="surface-panel ring-soft grid-noise relative overflow-hidden rounded-[2.5rem] p-8 md:p-12">
          <div className="hero-orb absolute right-[-5rem] top-[-3rem] h-40 w-40 rounded-full bg-brand-500/10 blur-2xl" />
          <div className="hero-orb absolute bottom-[-4rem] left-[-2rem] h-44 w-44 rounded-full bg-ember-500/[0.15] blur-2xl" />
          <BrandMark />
          <div className="mt-14 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.36em] text-brand-600">Clinic</p>
            <h1 className="font-display mt-4 text-5xl leading-[0.95] text-ink-950 md:text-6xl">
              Turn every patient conversation into a guided next step.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-ink-500">
              TeraLead combines intake, follow-up, and AI-assisted response drafting in one local MVP that is built to demo well and run fast on your machine.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ['Faster response', 'Use AI prompts to answer concerns, schedule callbacks, and reduce drop-off.'],
              ['Better visibility', 'See urgent patients, new intakes, and warm follow-ups without switching tools.'],
              ['Local-first demo', 'Seed data, Dockerized Postgres, and one-command setup for a clean local workflow.']
            ].map(([title, copy]) => (
              <div key={title} className="surface-strong ring-soft rounded-[1.6rem] p-5">
                <p className="text-sm font-semibold text-ink-950">{title}</p>
                <p className="mt-2 text-sm leading-6 text-ink-500">{copy}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-[1.8rem] bg-ink-950 px-6 py-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-100">Demo credentials</p>
            <div className="mt-3 flex flex-wrap gap-6 text-sm">
              <p><span className="text-white/60">Email</span> demo@teralead.app</p>
              <p><span className="text-white/60">Password</span> DemoPass123!</p>
            </div>
          </div>
        </section>

        <section className="flex items-center">
          <div className="w-full">
            <AuthForm
              title="Welcome back"
              description="Sign in to review the live patient board, open a workspace, and test the AI copilot against seeded demo records."
              demoCredentials={{ email: 'demo@teralead.app', password: 'DemoPass123!' }}
              submitLabel="Login"
              onSubmit={async (values) => {
                const result = await login(values);
                auth.login(result.email);
                router.push('/patients');
              }}
            />
            <p className="mt-5 text-center text-sm text-ink-500">
              No account yet?{' '}
              <Link className="font-semibold text-brand-600" href="/register">
                Register here
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
