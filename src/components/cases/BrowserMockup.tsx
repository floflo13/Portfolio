import { tr } from '@/i18n';
import { Lock, RotateCcw } from 'lucide-react';

/** A realistic browser window frame for product mockups. Content is a conceptual illustration. */
export function BrowserMockup({ theme, urlLabel, children }: { theme: { accent: string; surface: string; ink: string }; urlLabel: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 shadow-2xl" style={{ background: theme.surface }}>
      <div className="flex items-center gap-2 border-b border-white/10 bg-black/30 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        <span className="ml-3 flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-white/[0.07] px-3 py-1 font-mono text-[11px] text-white/60">
          <Lock className="h-3 w-3 shrink-0" aria-hidden />
          {tr(urlLabel)}
        </span>
      </div>
      {tr(children)}
    </div>
  );
}

/** Conceptual in-browser illustration of a product (clearly labelled, not a real screenshot). */
export function ConceptShot({ theme, title, rows, badge }: { theme: { accent: string; surface: string; ink: string }; title: string; rows: { label: string; value?: string }[]; badge?: string }) {
  return (
    <div className="p-6" style={{ color: theme.ink }}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm font-medium" style={{ color: theme.ink }}>
          {tr(title)}
        </p>
        {badge && (
          <span className="rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase" style={{ borderColor: `${theme.accent}55`, color: theme.accent }}>
            {tr(badge)}
          </span>
        )}
      </div>
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-xs" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <span>{tr(r.label)}</span>
            {r.value && <span className="font-mono" style={{ color: theme.accent }}>{tr(r.value)}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ConceptLabel() {
  return (
    <p className="meta mt-3 flex items-center gap-1.5">
      <RotateCcw className="h-3 w-3" aria-hidden />{tr(" Illustration conceptuelle - pas une capture d’écran du produit")}</p>
  );
}
