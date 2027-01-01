import { tr } from '@/i18n';
import { useMemo, useState } from 'react';
import { ArrowLeft, RotateCcw, Sigma } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Disclaimer } from '@/components/ui/Disclaimer';
import { Reveal } from '@/components/ui/Reveal';
import { LineChart, BarList, ShareBar } from '@/components/charts/Charts';
import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  REGIONS, COUNTRIES, CATEGORIES, CHANNELS, PERIODS, DEFAULT_FILTERS, DAX_MEASURES,
  facts, filterRows, computeKpis, byRegion, byCountry, byCategory, byChannel, byMonth, monthLabel,
  type Filters,
} from '@/lib/biData';
import { formatCHF, formatCompact, formatInt, formatPct } from '@/lib/text';

const selectCls = 'w-full rounded-lg border border-ink-500 bg-ink-900 px-3 py-2 text-sm text-ink-50 focus:border-mint-200/60 focus:outline-none';

function KpiCard({ label, value, sub, delta }: { label: string; value: string; sub?: string; delta?: number | null }) {
  return (
    <div className="panel p-5">
      <p className="meta">{tr(label)}</p>
      <p className="mt-2 display text-3xl text-ink-50">{tr(value)}</p>
      <div className="mt-1.5 flex items-center gap-2 text-xs">
        {delta != null && (
          <span className={`font-mono ${delta >= 0 ? 'text-success-300' : 'text-error-300'}`}>{tr(formatPct(delta * 100, 1))}</span>
        )}
        {sub && <span className="text-ink-300">{tr(sub)}</span>}
      </div>
    </div>
  );
}

export default function BiLab() {
  usePageMeta('BI Lab - Tableau de bord de démonstration', 'Laboratoire décisionnel interactif : données synthétiques, filtres réels, modèle en étoile et mesures DAX expliquées.');
  const [params]=useSearchParams();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const set = (k: keyof Filters, v: string) => setFilters((f) => ({ ...f, [k]: v }));

  const rows = useMemo(() => filterRows(filters), [filters]);
  const kpi = useMemo(() => computeKpis(filters), [filters]);
  const trend = useMemo(() => byMonth(rows), [rows]);
  const regions = useMemo(() => byRegion(rows), [rows]);
  const countries = useMemo(() => byCountry(rows), [rows]);
  const categories = useMemo(() => byCategory(rows), [rows]);
  const channels = useMemo(() => byChannel(rows), [rows]);

  const prev = kpi.previous;
  const delta = (cur: number, p: number | undefined) => (prev && p != null && p > 0 ? cur / p - 1 : null);

  const church=params.get('demo')==='eglise'
  useEffect(()=>{if(church)location.replace('/suivi/')},[church])
  if(church)return <a href="/suivi/">{tr("Ouvrir le tableau de bord")}</a>
  return (
    <div className="fg-lab-page fg-bi-page pb-24 pt-28 md:pt-36">
      <div className="shell">
        <Link to="/" className="meta inline-flex items-center gap-2 text-ink-300 transition-colors hover:text-ink-50">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />{tr(" Retour au portfolio")}</Link>
        <header className="mt-8">
          <p className="meta text-lavender-300">{tr("BI Lab - démonstration interactive")}</p>
          <h1 className="display mt-4 text-[clamp(2.2rem,5.5vw,4.25rem)] leading-[1.02] text-ink-50">{tr("Pilotage commercial")}<span className="text-mint-200">.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-200">{tr("Explorez les performances d’un réseau commercial fictif. Les filtres recalculent les indicateurs, les objectifs et les graphiques.")}</p>
          <div className="mt-6">
            <Disclaimer tone="lavender">{tr("Données 100 % fictives générées de façon déterministe (graine fixe) - aucun chiffre réel, aucune donnée d'ancien employeur.")}</Disclaimer>
          </div>
        </header>

        {/* Filters */}
        <section className="panel mt-12 p-5" aria-label={tr("Filtres")}>
          <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <label className="block">
              <span className="meta mb-1.5 block">{tr("Période")}</span>
              <select className={selectCls} value={filters.period} onChange={(e) => set('period', e.target.value)}>
                {PERIODS.map((p) => (
                  <option key={p.key} value={p.key}>{tr(p.label)}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="meta mb-1.5 block">{tr("Région")}</span>
              <select className={selectCls} value={filters.region} onChange={(e) => set('region', e.target.value)}>
                <option value="all">{tr("Toutes")}</option>
                {REGIONS.map((r) => <option key={r} value={r}>{tr(r)}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="meta mb-1.5 block">{tr("Pays")}</span>
              <select className={selectCls} value={filters.country} onChange={(e) => set('country', e.target.value)}>
                <option value="all">{tr("Tous")}</option>
                {COUNTRIES.map((c) => <option key={c} value={c}>{tr(c)}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="meta mb-1.5 block">{tr("Catégorie")}</span>
              <select className={selectCls} value={filters.category} onChange={(e) => set('category', e.target.value)}>
                <option value="all">{tr("Toutes")}</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{tr(c)}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="meta mb-1.5 block">{tr("Canal")}</span>
              <select className={selectCls} value={filters.channel} onChange={(e) => set('channel', e.target.value)}>
                <option value="all">{tr("Tous")}</option>
                {CHANNELS.map((c) => <option key={c} value={c}>{tr(c)}</option>)}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-ink-500 px-4 text-sm text-ink-100 transition-colors hover:border-ink-300 hover:text-ink-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />{tr(" Réinitialiser")}</button>
          </div>
        </section>

        {/* KPIs */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label={tr("Indicateurs clés")}>
          <KpiCard label="Chiffre d'affaires" value={formatCompact(kpi.current.revenue)} delta={delta(kpi.current.revenue, prev?.revenue)} sub={prev ? 'vs même période N-1' : 'Pas de période comparable'} />
          <KpiCard label="Marge" value={formatCompact(kpi.current.margin)} delta={delta(kpi.current.margin, prev?.margin)} sub={`taux ${Math.round(kpi.current.marginRate * 100)} %`} />
          <KpiCard label="Commandes" value={formatInt(kpi.current.orders)} delta={delta(kpi.current.orders, prev?.orders)} sub={`${formatInt(rows.length)} lignes de ventes`} />
          <KpiCard label="Panier moyen" value={formatCHF(kpi.current.basket)} delta={delta(kpi.current.basket, prev?.basket)} sub="par commande" />
        </section>

        {/* Objective progress */}
        <section className="panel mt-6 p-6" aria-label={tr("Objectif")}>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="meta">{tr("Atteinte de l'objectif de CA")}</p>
            <p className="font-mono text-sm" style={{ color: kpi.current.targetGapPct >= 0 ? 'var(--series-b)' : 'var(--negative)' }}>
              {tr(formatPct(kpi.current.targetGapPct * 100, 1))}{tr(" vs objectif")}</p>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-ink-600/40">
            <div
              className="h-full rounded-full transition-[width] duration-700"
              style={{ width: `${Math.min(100, Math.max(0, (kpi.current.revenue / kpi.current.target) * 100))}%`, background: kpi.current.targetGapPct >= 0 ? 'var(--series-b)' : 'var(--warm)' }}
            />
          </div>
          <p className="mt-2 text-xs text-ink-300">{tr("Réalisé ")}{tr(formatCompact(kpi.current.revenue))}{tr(" · Objectif ")}{tr(formatCompact(kpi.current.target))}{tr(" - objectifs mensuels saisonnalisés (fictifs).")}</p>
        </section>

        {/* Trend */}
        <section className="panel mt-6 p-6" aria-label={tr("Évolution mensuelle")}>
          <p className="meta mb-4">{tr("Évolution mensuelle - CA et marge")}</p>
          {trend.length > 1 ? (
            <LineChart
              labels={trend.map((t) => monthLabel(t.m))}
              series={[
                { key: 'CA', color: 'var(--series-a)', values: trend.map((t) => t.revenue) },
                { key: 'Marge', color: 'var(--series-b)', values: trend.map((t) => t.margin) },
              ]}
              formatValue={(n) => formatCompact(n)}
            />
          ) : (
            <p className="py-12 text-center text-sm text-ink-300">{tr("Pas assez de mois dans la sélection pour tracer une courbe.")}</p>
          )}
        </section>

        {/* Dimensions */}
        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="panel p-6" aria-label={tr("Par région")}>
            <p className="meta mb-4">{tr("Par région")}</p>
            {regions.length ? <BarList points={regions} color="var(--series-a)" /> : <p className="text-sm text-ink-300">{tr("Aucune donnée sur la sélection.")}</p>}
          </div>
          <div className="panel p-6" aria-label={tr("Par catégorie")}>
            <p className="meta mb-4">{tr("Par catégorie")}</p>
            {categories.length ? <BarList points={categories} color="var(--series-b)" /> : <p className="text-sm text-ink-300">{tr("Aucune donnée sur la sélection.")}</p>}
          </div>
          <div className="panel p-6" aria-label={tr("Par canal")}>
            <p className="meta mb-4">{tr("Par canal de vente")}</p>
            {channels.length ? <ShareBar points={channels} colors={['var(--series-b)', 'var(--series-a)', 'var(--series-c)', 'var(--series-d)']} /> : <p className="text-sm text-ink-300">{tr("Aucune donnée sur la sélection.")}</p>}
          </div>
          <div className="panel p-6" aria-label={tr("Par pays")}>
            <p className="meta mb-4">{tr("Par pays")}</p>
            {countries.length ? <ShareBar points={countries} colors={['var(--series-c)', 'var(--series-a)', 'var(--series-b)']} /> : <p className="text-sm text-ink-300">{tr("Aucune donnée sur la sélection.")}</p>}
          </div>
        </section>

        {/* Model + DAX */}
        <section className="mt-16">
          <Reveal>
            <p className="meta flex items-center gap-3">
              <span className="text-mint-200">{tr("Modèle")}</span>
              <span className="h-px w-8 bg-ink-500" />{tr(" Modèle en étoile & DAX")}</p>
            <h2 className="display mt-4 text-[clamp(1.8rem,4vw,3rem)] leading-[1.05] text-ink-50">{tr("La logique derrière les chiffres.")}</h2>
          </Reveal>
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <Reveal className="panel p-6 lg:col-span-5">
              <p className="meta mb-4">{tr("Modèle en étoile")}</p>
              <div className="flex flex-col items-center gap-2">
                <div className="flex w-full justify-center gap-2">
                  {['DimDate', 'DimCanal'].map((d) => (
                    <span key={d} className="rounded-lg border border-lavender-300/40 bg-lavender-900/40 px-3 py-2 text-xs text-lavender-200">{tr(d)}</span>
                  ))}
                </div>
                <svg width="2" height="20" aria-hidden><line x1="1" y1="0" x2="1" y2="20" stroke="var(--stroke)" strokeWidth="2" /></svg>
                <div className="rounded-xl border border-mint-200/50 bg-mint-900/40 px-6 py-4 text-center">
                  <p className="text-sm font-medium text-mint-200">{tr("FaitsVentes")}</p>
                  <p className="mt-1 font-mono text-[10px] text-ink-300">{tr("CA · marge · commandes")}</p>
                </div>
                <svg width="2" height="20" aria-hidden><line x1="1" y1="0" x2="1" y2="20" stroke="var(--stroke)" strokeWidth="2" /></svg>
                <div className="flex w-full justify-center gap-2">
                  {['DimGeographie', 'DimProduit'].map((d) => (
                    <span key={d} className="rounded-lg border border-lavender-300/40 bg-lavender-900/40 px-3 py-2 text-xs text-lavender-200">{tr(d)}</span>
                  ))}
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-ink-300">{tr("Une table de faits centrale reliée à quatre dimensions. Les faits sont agrégés par mois, zone, catégorie et canal. Le modèle d’objectifs suit le même grain.")}</p>
            </Reveal>
            <div className="lg:col-span-7">
              <div className="grid gap-4">
                {DAX.map((d) => (
                  <Reveal key={d.name} className="panel p-5">
                    <p className="flex items-center gap-2 text-sm font-medium text-ink-50">
                      <Sigma className="h-3.5 w-3.5 text-mint-200" aria-hidden /> {tr(d.name)}
                    </p>
                    <pre className="mt-2 overflow-x-auto rounded-lg border border-ink-600 bg-ink-950/80 p-3 font-mono text-xs leading-relaxed text-mint-200 scrollbar-none">{tr(d.code)}</pre>
                    <p className="mt-2 text-xs leading-relaxed text-ink-300">{tr(d.note)}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-14">
          <Disclaimer tone="mint">{tr("Le lab utilise ")}{tr(formatInt(facts.length))}{tr(" lignes de ventes fictives couvrant ")}{new Set(facts.map((f) => f.m)).size}{tr(" mois. La logique (filtres, agrégations, objectifs saisonnalisés) reflète celle d'un vrai modèle décisionnel.")}</Disclaimer>
        </footer>
      </div>
    </div>
  );
}

const DAX = DAX_MEASURES;
