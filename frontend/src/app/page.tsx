import Link from 'next/link';
import { BrandMark } from '@/components/BrandMark';

export default function Home() {
  return (
    <main className="px-5 py-6 md:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="surface-panel ring-soft grid-noise relative overflow-hidden rounded-[2.8rem] px-6 py-8 md:px-10 md:py-10">
          <div className="hero-orb absolute right-[-4rem] top-[-2rem] h-40 w-40 rounded-full bg-brand-500/10 blur-3xl" />
          <div className="hero-orb absolute bottom-[-5rem] left-10 h-48 w-48 rounded-full bg-ember-500/[0.12] blur-3xl" />
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <BrandMark />
              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.36em] text-brand-600">Clinic growth engine</p>
              <h1 className="font-display mt-4 text-5xl leading-[0.92] text-ink-950 md:text-7xl">
                A small local MVP that already feels like a real patient operations product.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-500">
                TeraLead now presents itself for dental clinics: intake, patient notes, AI-assisted follow-up, and a demo-ready board that runs locally without guesswork.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/login"
                  className="rounded-full bg-ink-950 px-6 py-3 text-sm font-semibold uppercase tracking-[0.22em] text-white transition hover:bg-brand-600"
                >
                  Open the app
                </Link>
                <Link
                  href="/register"
                  className="rounded-full border border-ink-950/10 bg-white/70 px-6 py-3 text-sm font-semibold uppercase tracking-[0.22em] text-ink-950 transition hover:border-brand-500/30"
                >
                  Create workspace
                </Link>
              </div>
            </div>

            <div className="surface-strong ring-soft w-full max-w-md rounded-[2rem] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-600">Run locally</p>
              <div className="mt-4 space-y-4 text-sm text-ink-500">
                <div className="rounded-[1.4rem] bg-white/80 p-4">
                  <p className="font-semibold text-ink-950">1. Bootstrap</p>
                  <p className="mt-2 font-mono text-[13px] text-ink-500">npm run setup</p>
                </div>
                <div className="rounded-[1.4rem] bg-white/80 p-4">
                  <p className="font-semibold text-ink-950">2. Start web + API</p>
                  <p className="mt-2 font-mono text-[13px] text-ink-500">npm run dev</p>
                </div>
                <div className="rounded-[1.4rem] bg-white/80 p-4">
                  <p className="font-semibold text-ink-950">3. Start live AI</p>
                  <p className="mt-2 font-mono text-[13px] text-ink-500">cd ai-service &amp;&amp; uvicorn app.main:app --reload --port 8000</p>
                </div>
                <div className="rounded-[1.4rem] bg-ink-950 p-4 text-white">
                  <p className="font-semibold">Demo login</p>
                  <p className="mt-2 text-white/75">demo@teralead.app</p>
                  <p className="text-white/75">DemoPass123!</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="surface-panel ring-soft rounded-[2.3rem] p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-600">What changed</p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                ['TeraLead UI', 'A stronger dashboard shell, richer patient cards, and a clearer detail workspace.'],
                ['Demo depth', 'More realistic seed data so the product looks alive the first time it boots.'],
                ['Local workflow', 'Root scripts and aligned env defaults for a faster local startup path.']
              ].map(([title, copy]) => (
                <div key={title} className="rounded-[1.6rem] border border-ink-950/[0.08] bg-white/75 p-5">
                  <p className="text-sm font-semibold text-ink-950">{title}</p>
                  <p className="mt-2 text-sm leading-6 text-ink-500">{copy}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-panel ring-soft rounded-[2.3rem] p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-brand-600">Built for the MVP demo</p>
            <ul className="mt-6 space-y-4 text-sm leading-6 text-ink-500">
              <li className="rounded-[1.3rem] bg-white/75 px-4 py-4">Patient list with prioritization, search, notes context, and AI activity signals.</li>
              <li className="rounded-[1.3rem] bg-white/75 px-4 py-4">Per-patient copilot view for response drafting and follow-up planning.</li>
              <li className="rounded-[1.3rem] bg-white/75 px-4 py-4">JWT auth, seeded demo account, Dockerized Postgres, and optional AI service integration.</li>
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
