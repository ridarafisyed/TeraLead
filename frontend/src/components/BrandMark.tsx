import Link from 'next/link';

type Props = {
  compact?: boolean;
  href?: string;
};

export function BrandMark({ compact = false, href = '/' }: Props) {
  return (
    <Link href={href} className="inline-flex items-center gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#0f8d77,#e26f44)] text-sm font-semibold uppercase tracking-[0.26em] text-white shadow-[0_18px_45px_rgba(15,141,119,0.24)]">
        TL
      </span>
      {compact ? null : (
        <span className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-[0.34em] text-brand-600">Patient intelligence</span>
          <span className="text-lg font-semibold tracking-[-0.03em] text-ink-950">TeraLead</span>
        </span>
      )}
    </Link>
  );
}
