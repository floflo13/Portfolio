import { tr } from '@/i18n';
import type { ReactNode } from 'react';
import { Reveal } from '@/components/ui/Reveal';

export function SectionHeading({
  index,
  label,
  title,
  em,
  intro,
  aside,
  id,
}: {
  index: string;
  label: string;
  title: string;
  em?: string;
  intro?: ReactNode;
  aside?: ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-12 grid gap-8 md:mb-16 lg:grid-cols-12 lg:items-end">
      <Reveal className="lg:col-span-7">
        <p className="meta mb-5 flex items-center gap-3">
          <span className="text-mint-200">{tr(index)}</span>
          <span className="h-px w-8 bg-ink-500" />
          {tr(label)}
        </p>
        <h2 id={id} className="display text-[clamp(2.25rem,5.2vw,4.25rem)] leading-[1.02] text-ink-50">
          {tr(title)} {em && <span className="text-mint-200">{tr(em)}</span>}
        </h2>
      </Reveal>
      {(intro || aside) && (
        <Reveal delay={0.1} className="lg:col-span-5 lg:pb-2">
          {intro && <p className="max-w-md text-base leading-relaxed text-ink-200 md:text-lg">{tr(intro)}</p>}
          {tr(aside)}
        </Reveal>
      )}
    </div>
  );
}
