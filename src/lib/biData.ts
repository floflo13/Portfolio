// Synthetic, deterministic BI dataset - a fictional retail network. Not related to any employer data.
export const MONTHS: string[] = (() => {
  const out: string[] = [];
  for (let y = 2025; y <= 2026; y++) {
    const last = y === 2026 ? 11 : 12;
    for (let m = 1; m <= last; m++) out.push(`${y}-${String(m).padStart(2, '0')}`);
  }
  return out;
})();

export const REGIONS = ['Léman', 'Plateau', 'Jura', 'Alpes'];
export const COUNTRIES = ['Suisse', 'France', 'Belgique'];
export const CATEGORIES = ['Audio', 'Maison', 'Textile', 'Accessoires'];
export const CHANNELS = ['Boutique', 'E-commerce', 'Partenaire', 'Marketplace'];

export type FactRow = {
  m: string;
  region: string;
  country: string;
  category: string;
  channel: string;
  orders: number;
  revenue: number;
  margin: number;
};

const REGION_W: Record<string, number> = { Léman: 1.35, Plateau: 1.1, Jura: 0.7, Alpes: 0.85 };
const COUNTRY_W: Record<string, number> = { Suisse: 1.3, France: 1.0, Belgique: 0.55 };
const CATEGORY_W: Record<string, number> = { Audio: 1.2, Maison: 0.9, Textile: 1.05, Accessoires: 0.8 };
const CHANNEL_W: Record<string, number> = { Boutique: 1.2, 'E-commerce': 1.35, Partenaire: 0.7, Marketplace: 0.5 };
const CATEGORY_MARGIN: Record<string, number> = { Audio: 0.34, Maison: 0.46, Textile: 0.55, Accessoires: 0.42 };
const CHANNEL_BASKET: Record<string, number> = { Boutique: 240, 'E-commerce': 165, Partenaire: 310, Marketplace: 120 };
const SEASON = [0.85, 0.8, 0.9, 0.95, 1.0, 1.0, 0.9, 0.9, 1.05, 1.1, 1.25, 1.35];

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FACTS: FactRow[] = (() => {
  const rnd = mulberry32(42);
  const rows: FactRow[] = [];
  MONTHS.forEach((m, i) => {
    const month = Number(m.slice(5)) - 1;
    const trend = Math.pow(1.009, i);
    for (const region of REGIONS)
      for (const country of COUNTRIES)
        for (const category of CATEGORIES)
          for (const channel of CHANNELS) {
            if (rnd() < 0.12) continue; // some combos have no activity
            const noise = 0.75 + rnd() * 0.5;
            const revenue =
              6000 *
              REGION_W[region] *
              COUNTRY_W[country] *
              CATEGORY_W[category] *
              CHANNEL_W[channel] *
              SEASON[month] *
              trend *
              noise;
            const basket = CHANNEL_BASKET[channel] * (0.8 + rnd() * 0.5);
            const orders = Math.max(1, Math.round(revenue / basket));
            const mr = CATEGORY_MARGIN[category] + (rnd() - 0.5) * 0.05;
            rows.push({ m, region, country, category, channel, orders, revenue, margin: revenue * mr });
          }
  });
  return rows;
})();

export const facts = FACTS;

export type PeriodKey = 'm12' | 'y2026' | 'y2025' | 'all';

export const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: 'm12', label: '12 derniers mois' },
  { key: 'y2026', label: 'Année 2026' },
  { key: 'y2025', label: 'Année 2025' },
  { key: 'all', label: 'Tout l’historique' },
];

export function periodMonths(key: PeriodKey): string[] {
  if (key === 'all') return MONTHS;
  if (key === 'y2025') return MONTHS.filter((m) => m.startsWith('2025'));
  if (key === 'y2026') return MONTHS.filter((m) => m.startsWith('2026'));
  return MONTHS.slice(-12);
}

function previousMonths(key: PeriodKey): string[] | null {
  if (key === 'y2026') return periodMonths('y2025').slice(0, periodMonths('y2026').length);
  if (key === 'y2025' || key === 'all') return null;
  const cur = periodMonths(key);
  const start = MONTHS.indexOf(cur[0]);
  const prev = MONTHS.slice(start - cur.length, start);
  return prev.length === cur.length ? prev : null;
}

export type Filters = {
  period: PeriodKey;
  region: string; // 'all' or value
  country: string;
  category: string;
  channel: string;
};

export const DEFAULT_FILTERS: Filters = { period: 'm12', region: 'all', country: 'all', category: 'all', channel: 'all' };

export function filterRows(f: Filters, months?: string[]): FactRow[] {
  const ms = months ?? periodMonths(f.period);
  return FACTS.filter(
    (r) =>
      ms.includes(r.m) &&
      (f.region === 'all' || r.region === f.region) &&
      (f.country === 'all' || r.country === f.country) &&
      (f.category === 'all' || r.category === f.category) &&
      (f.channel === 'all' || r.channel === f.channel),
  );
}

export type Kpis = { revenue: number; margin: number; marginRate: number; orders: number; basket: number; target: number; targetGapPct: number };

function monthlyTarget(m: string, f: Filters = DEFAULT_FILTERS): number {
  const i = MONTHS.indexOf(m);
  const month = Number(m.slice(5)) - 1;
  const weight = (values: Record<string, number>, selected: string) => selected === 'all' ? Object.values(values).reduce((a,b) => a+b,0) : (values[selected] ?? 0);
  // Synthetic budget based on expected revenue by dimension, independent of realized facts.
  return 6000 * 0.88 * 1.03 * SEASON[month] * Math.pow(1.009, i)
    * weight(REGION_W, f.region) * weight(COUNTRY_W, f.country)
    * weight(CATEGORY_W, f.category) * weight(CHANNEL_W, f.channel);
}

function sum(rows: FactRow[], months: string[], f: Filters): Kpis {
  const target = months.reduce((a, m) => a + monthlyTarget(m, f), 0);
  const k = rows.reduce(
    (a, r) => ({ revenue: a.revenue + r.revenue, margin: a.margin + r.margin, orders: a.orders + r.orders }),
    { revenue: 0, margin: 0, orders: 0 },
  );
  const marginRate = k.revenue > 0 ? k.margin / k.revenue : 0;
  return {
    revenue: k.revenue,
    margin: k.margin,
    marginRate,
    orders: k.orders,
    basket: k.orders > 0 ? k.revenue / k.orders : 0,
    target,
    targetGapPct: target > 0 ? (k.revenue - target) / target : 0,
  };
}

export type KpiSet = { current: Kpis; previous: Kpis | null };

export function computeKpis(f: Filters): KpiSet {
  const months = periodMonths(f.period);
  const rows = filterRows(f, months);
  const prev = previousMonths(f.period);
  return { current: sum(rows, months, f), previous: prev ? sum(filterRows(f, prev), prev, f) : null };
}

export type DimPoint = { key: string; revenue: number; margin: number; orders: number };

function group(rows: FactRow[], pick: (r: FactRow) => string): DimPoint[] {
  const map = new Map<string, DimPoint>();
  for (const r of rows) {
    const key = pick(r);
    const cur = map.get(key) ?? { key, revenue: 0, margin: 0, orders: 0 };
    cur.revenue += r.revenue;
    cur.margin += r.margin;
    cur.orders += r.orders;
    map.set(key, cur);
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue);
}

export const byRegion = (rows: FactRow[]) => group(rows, (r) => r.region);
export const byCountry = (rows: FactRow[]) => group(rows, (r) => r.country);
export const byCategory = (rows: FactRow[]) => group(rows, (r) => r.category);
export const byChannel = (rows: FactRow[]) => group(rows, (r) => r.channel);

export function byMonth(rows: FactRow[]): { m: string; revenue: number; margin: number; orders: number }[] {
  const map = new Map<string, { m: string; revenue: number; margin: number; orders: number }>();
  for (const r of rows) {
    const cur = map.get(r.m) ?? { m: r.m, revenue: 0, margin: 0, orders: 0 };
    cur.revenue += r.revenue;
    cur.margin += r.margin;
    cur.orders += r.orders;
    map.set(r.m, cur);
  }
  return [...map.values()].sort((a, b) => (a.m < b.m ? -1 : 1));
}

export const monthTarget = monthlyTarget;

export const monthLabel = (m: string) => {
  const [y, mo] = m.split('-');
  const d = new Date(Number(y), Number(mo) - 1, 1);
  return d.toLocaleDateString('fr-CH', { month: 'short', year: '2-digit' });
};

export const DAX_MEASURES: { name: string; code: string; note: string }[] = [
  {
    name: 'Chiffre d’affaires',
    code: 'CA = SUM ( FaitsVentes[CA] )',
    note: 'Somme du chiffre d’affaires agrégé dans les faits synthétiques.',
  },
  {
    name: 'Marge',
    code: 'Marge = SUM ( FaitsVentes[Marge] )',
    note: 'La marge est déjà calculée au grain de la table de faits.',
  },
  {
    name: 'Taux de marge',
    code: 'Taux de marge = DIVIDE ( [Marge], [CA] )',
    note: 'DIVIDE gère la division par zéro - ici quand aucune vente ne correspond aux filtres.',
  },
  {
    name: 'Panier moyen',
    code: 'Panier moyen = DIVIDE ( [CA], SUM ( FaitsVentes[Commandes] ) )',
    note: 'Les volumes de commandes sont déjà agrégés au grain des faits.',
  },
  {
    name: 'CA période précédente',
    code: 'CA P-1 = CALCULATE ( [CA], SAMEPERIODLASTYEAR ( DimDate[Date] ) )',
    note: 'La logique derrière les variations affichées dans les KPI.',
  },
  {
    name: 'Écart à l’objectif',
    code: 'Écart objectif = DIVIDE ( [CA] - [Objectif CA], [Objectif CA] )',
    note: 'Objectif CA = SUM ( FaitsObjectifs[CA cible] ). Les objectifs synthétiques suivent le grain des ventes.',
  },
];
