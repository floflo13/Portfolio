export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`]/g, "'");

export const formatCHF = (n: number) =>
  new Intl.NumberFormat('fr-CH', { style: 'currency', currency: 'CHF', maximumFractionDigits: 0 }).format(n);

export const formatCompact = (n: number) =>
  new Intl.NumberFormat('fr-CH', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

export const formatPct = (n: number, digits = 1) =>
  `${n > 0 ? '+' : ''}${n.toLocaleString('fr-CH', { maximumFractionDigits: digits, minimumFractionDigits: digits })} %`;

export const formatInt = (n: number) => Math.round(n).toLocaleString('fr-CH');
