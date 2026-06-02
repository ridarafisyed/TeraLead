'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { patientFormSchema, type PatientFormValues } from '@/features/patients/patientSchema';

type Props = {
  initialValues?: Partial<PatientFormValues>;
  onClose: () => void;
  onSubmit: (values: PatientFormValues) => Promise<void>;
  title: string;
};

export function PatientModal({ initialValues, onClose, onSubmit, title }: Props) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    defaultValues: {
      name: initialValues?.name ?? '',
      email: initialValues?.email ?? '',
      phone: initialValues?.phone ?? '',
      dob: initialValues?.dob ? initialValues.dob.slice(0, 10) : '',
      medicalNotes: initialValues?.medicalNotes ?? ''
    }
  });

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#0d1312]/55 p-4 backdrop-blur-sm">
      <div className="surface-strong ring-soft w-full max-w-2xl rounded-[2rem] p-6 md:p-7">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-600">Patient record</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-ink-950">{title}</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-ink-500">
              Capture contact details, intake context, and enough clinical signal to drive a useful next-step recommendation.
            </p>
          </div>
          <button
            type="button"
            className="rounded-full border border-ink-950/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink-500"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <form
          className="mt-6 space-y-5"
          onSubmit={form.handleSubmit(async (values) => {
            setSubmitError(null);
            try {
              await onSubmit(values);
              onClose();
            } catch (error) {
              setSubmitError((error as Error).message);
            }
          })}
        >
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.22em] text-ink-500">Full name</span>
              <input className="hairline w-full rounded-[1.3rem] bg-white/80 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-500/30" placeholder="Sarah Lee" {...form.register('name')} />
              <p className="mt-2 text-xs text-red-600">{form.formState.errors.name?.message}</p>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.22em] text-ink-500">Email</span>
              <input className="hairline w-full rounded-[1.3rem] bg-white/80 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-500/30" placeholder="patient@example.com" {...form.register('email')} />
              <p className="mt-2 text-xs text-red-600">{form.formState.errors.email?.message}</p>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.22em] text-ink-500">Phone</span>
              <input className="hairline w-full rounded-[1.3rem] bg-white/80 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-500/30" placeholder="+1-555-101-2201" {...form.register('phone')} />
              <p className="mt-2 text-xs text-red-600">{form.formState.errors.phone?.message}</p>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.22em] text-ink-500">Date of birth</span>
              <input className="hairline w-full rounded-[1.3rem] bg-white/80 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-500/30" type="date" {...form.register('dob')} />
              <p className="mt-2 text-xs text-red-600">{form.formState.errors.dob?.message}</p>
            </label>
          </div>
          <label className="block">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.22em] text-ink-500">Medical notes</span>
            <textarea
              className="hairline min-h-36 w-full rounded-[1.4rem] bg-white/80 px-4 py-4 text-sm leading-6 outline-none focus:ring-2 focus:ring-brand-500/30"
              rows={4}
              placeholder="Sensitivity, treatment interest, recent follow-up details, allergies, or any context the team should keep in view."
              {...form.register('medicalNotes')}
            />
          </label>
          {submitError ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</p> : null}
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              className="rounded-full border border-ink-950/10 px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-ink-500"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-ink-950 px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-600"
            >
              Save patient
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
