import { tr } from '@/i18n';
import { useId, useMemo, useState } from 'react';
import { formatCompact } from '@/lib/text';

export type Series = { key: string; color: string; values: number[] };
export type ChartPoint = { label: string; series: Series };

function path(values: number[], w: number, h: number, max: number, zeroBase = false) {
  const min = zeroBase ? 0 : Math.min(...values) * 0.92;
  const span = max - min || 1;
  return values
    .map((v, i) => {
      const x = (i / (values.length - 1 || 1)) * w;
      const y = h - ((v - min) / span) * h;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
}

/** Line/area chart with hover tooltip. Values share one scale (first series). */
export function LineChart({ labels, series, height = 220, formatValue }: { labels: string[]; series: Series[]; height?: number; formatValue?: (n: number) => string }) {
  const gid = useId().replace(/[:]/g, '');
  const [hover, setHover] = useState<number | null>(null);
  const W = 600;
  const H = height;
  const pad = { l: 6, r: 6, t: 14, b: 22 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const max = useMemo(() => Math.max(...series.flatMap((s) => s.values)) * 1.06, [series]);
  const fmt = formatValue ?? ((n: number) => formatCompact(n));

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height }} role="img" aria-label={tr("Évolution mensuelle")}>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={pad.l} x2={W - pad.r} y1={pad.t + ih * (1 - f)} y2={pad.t + ih * (1 - f)} stroke="rgba(163,170,185,0.12)" strokeWidth="1" />
        ))}
        {series.map((s, si) => {
          const d = path(s.values.map((v) => v), iw, ih, max);
          const translate = `translate(${pad.l},${pad.t})`;
          if (si === 0) {
            return (
              <g key={s.key} transform={translate}>
                <path d={`${d} L${iw},${ih} L0,${ih} Z`} fill={`url(#fill-${gid})`} opacity="0.35" />
                <path d={d} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              </g>
            );
          }
          return <path key={s.key} transform={translate} d={d} fill="none" stroke={s.color} strokeWidth="1.6" strokeDasharray="5 5" opacity="0.85" />;
        })}
        {hover !== null && (
          <g transform={`translate(${pad.l},${pad.t})`}>
            <line x1={(hover / (labels.length - 1 || 1)) * iw} x2={(hover / (labels.length - 1 || 1)) * iw} y1={0} y2={ih} stroke="rgba(240,242,247,0.35)" strokeWidth="1" />
          </g>
        )}
        {labels.map((l, i) =>
          i % Math.ceil(labels.length / 8) === 0 || i === labels.length - 1 ? (
            <text key={l + i} x={pad.l + (i / (labels.length - 1 || 1)) * iw} y={H - 6} textAnchor="middle" fontSize="10" fill="#A3AAB9">
              {tr(l)}
            </text>
          ) : null,
        )}
        <defs>
          <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={series[0]?.color ?? '#B6F4CE'} stopOpacity="0.5" />
            <stop offset="100%" stopColor={series[0]?.color ?? '#B6F4CE'} stopOpacity="0" />
          </linearGradient>
        </defs>
        {labels.map((_, i) => (
          <rect
            key={i}
            x={pad.l + ((i - 0.5) / labels.length) * iw}
            y={0}
            width={iw / labels.length}
            height={H}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-lg border border-ink-500 bg-ink-900/95 px-3 py-2 text-xs shadow-xl"
          style={{ left: `${(hover / labels.length) * 100}%`, transform: hover > labels.length / 2 ? 'translateX(-105%)' : 'translateX(5%)' }}
        >
          <p className="meta mb-1">{tr(labels[hover])}</p>
          {series.map((s) => (
            <p key={s.key} className="flex items-center gap-2 text-ink-50">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} />
              {tr(s.key)}: <strong>{tr(fmt(s.values[hover]))}</strong>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

/** Horizontal ranked bars. */
export function BarList({ points, color, formatValue }: { points: { key: string; revenue: number; margin: number; orders: number }[]; color: string; formatValue?: (n: number) => string }) {
  const max = Math.max(...points.map((p) => p.revenue), 1);
  const fmt = formatValue ?? ((n: number) => formatCompact(n));
  return (
    <ul className="space-y-3">
      {points.map((p) => (
        <li key={p.key}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="text-ink-50">{tr(p.key)}</span>
            <span className="font-mono text-xs text-ink-200">
              {tr(fmt(p.revenue))} <span className="text-ink-300">· {tr(Math.round((p.margin / p.revenue) * 100))}{tr(" % marge")}</span>
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-ink-600/40">
            <div className="h-full rounded-full transition-[width] duration-500 ease-out" style={{ width: `${(p.revenue / max) * 100}%`, background: `linear-gradient(90deg, ${color}66, ${color})` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Compact stacked share bar with legend. */
export function ShareBar({ points, colors }: { points: { key: string; revenue: number }[]; colors: string[] }) {
  const total = points.reduce((a, p) => a + p.revenue, 0) || 1;
  return (
    <div>
      <div className="flex h-3.5 overflow-hidden rounded-full">
        {points.map((p, i) => (
          <div key={p.key} style={{ width: `${(p.revenue / total) * 100}%`, background: colors[i % colors.length] }} title={tr(`${p.key} · ${Math.round((p.revenue / total) * 100)} %`)} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-200">
        {points.map((p, i) => (
          <li key={p.key} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm" style={{ background: colors[i % colors.length] }} />
            {tr(p.key)} <span className="font-mono text-ink-300">{tr(Math.round((p.revenue / total) * 100))} %</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
