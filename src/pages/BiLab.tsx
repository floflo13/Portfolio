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
      <p className="meta">{label}</p>
      <p className="mt-2 display text-3xl text-ink-50">{value}</p>
      <div className="mt-1.5 flex items-center gap-2 text-xs">
        {delta != null && (
          <span className={`font-mono ${delta >= 0 ? 'text-success-300' : 'text-error-300'}`}>{formatPct(delta * 100, 1)}</span>
        )}
        {sub && <span className="text-ink-300">{sub}</span>}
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
  if(church)return <a href="/suivi/">Ouvrir le tableau de bord</a>
  return (
    <div className="fg-lab-page fg-bi-page pb-24 pt-28 md:pt-36">
      <div className="shell">
        <Link to="/lab" className="meta inline-flex items-center gap-2 text-ink-300 transition-colors hover:text-ink-50">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Retour aux démos
        </Link>
        <header className="mt-8">
          <p className="meta text-lavender-300">BI Lab - démonstration interactive</p>
          <h1 className="display mt-4 text-[clamp(2.2rem,5.5vw,4.25rem)] leading-[1.02] text-ink-50">
            Pilotage commercial<span className="text-mint-200">.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-200">
            Explorez les performances d’un réseau commercial fictif. Les filtres recalculent les indicateurs, les objectifs et les graphiques.
          </p>
          <div className="mt-6">
            <Disclaimer tone="lavender">Données 100 % fictives générées de façon déterministe (graine fixe) - aucun chiffre réel, aucune donnée d'ancien employeur.</Disclaimer>
          </div>
        </header>

        {/* Filters */}
        <section className="panel mt-12 p-5" aria-label="Filtres">
          <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <label className="block">
              <span className="meta mb-1.5 block">Période</span>
              <select className={selectCls} value={filters.period} onChange={(e) => set('period', e.target.value)}>
                {PERIODS.map((p) => (
                  <option key={p.key} value={p.key}>{p.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="meta mb-1.5 block">Région</span>
              <select className={selectCls} value={filters.region} onChange={(e) => set('region', e.target.value)}>
                <option value="all">Toutes</option>
                {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="meta mb-1.5 block">Pays</span>
              <select className={selectCls} value={filters.country} onChange={(e) => set('country', e.target.value)}>
                <option value="all">Tous</option>
                {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="meta mb-1.5 block">Catégorie</span>
              <select className={selectCls} value={filters.category} onChange={(e) => set('category', e.target.value)}>
                <option value="all">Toutes</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="meta mb-1.5 block">Canal</span>
              <select className={selectCls} value={filters.channel} onChange={(e) => set('channel', e.target.value)}>
                <option value="all">Tous</option>
                {CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-ink-500 px-4 text-sm text-ink-100 transition-colors hover:border-ink-300 hover:text-ink-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Réinitialiser
            </button>
          </div>
        </section>

        {/* KPIs */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Indicateurs clés">
          <KpiCard label="Chiffre d'affaires" value={formatCompact(kpi.current.revenue)} delta={delta(kpi.current.revenue, prev?.revenue)} sub={prev ? 'vs même période N-1' : 'Pas de période comparable'} />
          <KpiCard label="Marge" value={formatCompact(kpi.current.margin)} delta={delta(kpi.current.margin, prev?.margin)} sub={`taux ${Math.round(kpi.current.marginRate * 100)} %`} />
          <KpiCard label="Commandes" value={formatInt(kpi.current.orders)} delta={delta(kpi.current.orders, prev?.orders)} sub={`${formatInt(rows.length)} lignes de ventes`} />
          <KpiCard label="Panier moyen" value={formatCHF(kpi.current.basket)} delta={delta(kpi.current.basket, prev?.basket)} sub="par commande" />
        </section>

        {/* Objective progress */}
        <section className="panel mt-6 p-6" aria-label="Objectif">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="meta">Atteinte de l'objectif de CA</p>
            <p className="font-mono text-sm" style={{ color: kpi.current.targetGapPct >= 0 ? 'var(--tw-color-success-300, #8FE9B3)' : '#F6A5A0' }}>
              {formatPct(kpi.current.targetGapPct * 100, 1)} vs objectif
            </p>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-ink-600/40">
            <div
              className="h-full rounded-full transition-[width] duration-700"
              style={{ width: `${Math.min(100, Math.max(0, (kpi.current.revenue / kpi.current.target) * 100))}%`, background: kpi.current.targetGapPct >= 0 ? '#8FE9B3' : '#E3A93A' }}
            />
          </div>
          <p className="mt-2 text-xs text-ink-300">
            Réalisé {formatCompact(kpi.current.revenue)} · Objectif {formatCompact(kpi.current.target)} - objectifs mensuels saisonnalisés (fictifs).
          </p>
        </section>

        {/* Trend */}
        <section className="panel mt-6 p-6" aria-label="Évolution mensuelle">
          <p className="meta mb-4">Évolution mensuelle - CA et marge</p>
          {trend.length > 1 ? (
            <LineChart
              labels={trend.map((t) => monthLabel(t.m))}
              series={[
                { key: 'CA', color: '#A9B5FF', values: trend.map((t) => t.revenue) },
                { key: 'Marge', color: '#B6F4CE', values: trend.map((t) => t.margin) },
              ]}
              formatValue={(n) => formatCompact(n)}
            />
          ) : (
            <p className="py-12 text-center text-sm text-ink-300">Pas assez de mois dans la sélection pour tracer une courbe.</p>
          )}
        </section>

        {/* Dimensions */}
        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="panel p-6" aria-label="Par région">
            <p className="meta mb-4">Par région</p>
            {regions.length ? <BarList points={regions} color="#A9B5FF" /> : <p className="text-sm text-ink-300">Aucune donnée sur la sélection.</p>}
          </div>
          <div className="panel p-6" aria-label="Par catégorie">
            <p className="meta mb-4">Par catégorie</p>
            {categories.length ? <BarList points={categories} color="#B6F4CE" /> : <p className="text-sm text-ink-300">Aucune donnée sur la sélection.</p>}
          </div>
          <div className="panel p-6" aria-label="Par canal">
            <p className="meta mb-4">Par canal de vente</p>
            {channels.length ? <ShareBar points={channels} colors={['#B6F4CE', '#A9B5FF', '#E9C6A9', '#7F8796']} /> : <p className="text-sm text-ink-300">Aucune donnée sur la sélection.</p>}
          </div>
          <div className="panel p-6" aria-label="Par pays">
            <p className="meta mb-4">Par pays</p>
            {countries.length ? <ShareBar points={countries} colors={['#E9C6A9', '#A9B5FF', '#B6F4CE']} /> : <p className="text-sm text-ink-300">Aucune donnée sur la sélection.</p>}
          </div>
        </section>

        {/* Model + DAX */}
        <section className="mt-16">
          <Reveal>
            <p className="meta flex items-center gap-3">
              <span className="text-mint-200">Modèle</span>
              <span className="h-px w-8 bg-ink-500" /> Modèle en étoile & DAX
            </p>
            <h2 className="display mt-4 text-[clamp(1.8rem,4vw,3rem)] leading-[1.05] text-ink-50">La logique derrière les chiffres.</h2>
          </Reveal>
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <Reveal className="panel p-6 lg:col-span-5">
              <p className="meta mb-4">Modèle en étoile</p>
              <div className="flex flex-col items-center gap-2">
                <div className="flex w-full justify-center gap-2">
                  {['DimDate', 'DimCanal'].map((d) => (
                    <span key={d} className="rounded-lg border border-lavender-300/40 bg-lavender-900/40 px-3 py-2 text-xs text-lavender-200">{d}</span>
                  ))}
                </div>
                <svg width="2" height="20" aria-hidden><line x1="1" y1="0" x2="1" y2="20" stroke="#353C49" strokeWidth="2" /></svg>
                <div className="rounded-xl border border-mint-200/50 bg-mint-900/40 px-6 py-4 text-center">
                  <p className="text-sm font-medium text-mint-200">FaitsVentes</p>
                  <p className="mt-1 font-mono text-[10px] text-ink-300">CA · marge · commandes</p>
                </div>
                <svg width="2" height="20" aria-hidden><line x1="1" y1="0" x2="1" y2="20" stroke="#353C49" strokeWidth="2" /></svg>
                <div className="flex w-full justify-center gap-2">
                  {['DimGeographie', 'DimProduit'].map((d) => (
                    <span key={d} className="rounded-lg border border-lavender-300/40 bg-lavender-900/40 px-3 py-2 text-xs text-lavender-200">{d}</span>
                  ))}
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-ink-300">
                Une table de faits centrale reliée à quatre dimensions. Les faits sont agrégés par mois, zone, catégorie et canal. Le modèle d’objectifs suit le même grain.
              </p>
            </Reveal>
            <div className="lg:col-span-7">
              <div className="grid gap-4">
                {DAX.map((d) => (
                  <Reveal key={d.name} className="panel p-5">
                    <p className="flex items-center gap-2 text-sm font-medium text-ink-50">
                      <Sigma className="h-3.5 w-3.5 text-mint-200" aria-hidden /> {d.name}
                    </p>
                    <pre className="mt-2 overflow-x-auto rounded-lg border border-ink-600 bg-ink-950/80 p-3 font-mono text-xs leading-relaxed text-mint-200 scrollbar-none">{d.code}</pre>
                    <p className="mt-2 text-xs leading-relaxed text-ink-300">{d.note}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-14">
          <Disclaimer tone="mint">
            Le lab utilise {formatInt(facts.length)} lignes de ventes fictives couvrant {new Set(facts.map((f) => f.m)).size} mois. La logique (filtres, agrégations, objectifs saisonnalisés) reflète celle d'un vrai modèle décisionnel.
          </Disclaimer>
        </footer>
      </div>
    </div>
  );
}

const DAX = DAX_MEASURES;
