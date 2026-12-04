import { businessConcepts, otherRequirements, type Concept, type MatchStatus } from '@/data/jobLexicon';
import { normalize } from '@/lib/text';

export type DetectedConcept = Concept & { excerpt: string };
export type DetectedRequirement = { id: string; label: string; found: string; status: MatchStatus; note: string };

export type MatchReport = {
  wordCount: number;
  concepts: DetectedConcept[];
  requirements: DetectedRequirement[];
  counts: Record<MatchStatus, number>;
  coverage: number | null;
  synthesis: string[];
};

const MIN_WORDS = 25;
export const MAX_CHARS = 8000;

const toRegex = (source: string) => new RegExp(`(?<![a-z0-9])(?:${source})(?![a-z0-9])`);

const compiled = businessConcepts.map((c) => ({ concept: c, regexes: c.patterns.map(toRegex) }));

function excerptAround(text: string, index: number, length: number) {
  const start = Math.max(0, index - 50);
  const end = Math.min(text.length, index + length + 50);
  return `${start > 0 ? '…' : ''}${text.slice(start, end).replace(/\s+/g, ' ').trim()}${end < text.length ? '…' : ''}`;
}

export function countWords(raw: string) {
  return raw.trim().split(/\s+/).filter(Boolean).length;
}

export function isAnalyzable(raw: string) {
  return countWords(raw) >= MIN_WORDS;
}

export const MIN_WORDS_REQUIRED = MIN_WORDS;

export function analyzeJob(raw: string): MatchReport {
  const original = raw.slice(0, MAX_CHARS);
  const text = normalize(original);

  const concepts: DetectedConcept[] = [];
  for (const { concept, regexes } of compiled) {
    for (const re of regexes) {
      const m = re.exec(text);
      if (m) {
        concepts.push({ ...concept, excerpt: excerptAround(original, m.index, m[0].length) });
        break;
      }
    }
  }

  const requirements: DetectedRequirement[] = [];
  for (const req of otherRequirements) {
    const found = req.test(text);
    if (found) requirements.push({ id: req.id, label: req.label, found, ...req.assess(found) });
  }

  const counts: Record<MatchStatus, number> = { match: 0, transfer: 0, gap: 0 };
  concepts.forEach((c) => (counts[c.status] += 1));
  const total = concepts.length;
  const coverage = total >= 3 ? Math.round(((counts.match + counts.transfer * 0.5) / total) * 100) : null;

  return { wordCount: countWords(original), concepts, requirements, counts, coverage, synthesis: synthesize(concepts, requirements, counts) };
}

function list(items: string[]) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`;
}

function synthesize(concepts: DetectedConcept[], reqs: DetectedRequirement[], counts: Record<MatchStatus, number>) {
  const out: string[] = [];
  const matches = concepts.filter((c) => c.status === 'match').map((c) => c.label);
  const transfers = concepts.filter((c) => c.status === 'transfer').map((c) => c.label);
  const gaps = concepts.filter((c) => c.status === 'gap').map((c) => c.label);
  const biCore = concepts.some((c) => ['powerbi', 'dax', 'ssas', 'model', 'bi', 'kpi'].includes(c.id));
  const aiCore = concepts.some((c) => ['llm', 'prompt', 'automation', 'tts'].includes(c.id));
  const productCore = concepts.some((c) => ['product', 'po', 'mvp', 'specs', 'needs'].includes(c.id));

  if (!concepts.length) {
    out.push("Aucune compétence métier connue du référentiel n'a été repérée. Le texte est peut-être trop général ou porte sur un domaine hors du profil.");
    return out;
  }
  if (matches.length) out.push(`Points d'appui démontrés : ${list(matches.slice(0, 6))}${matches.length > 6 ? '…' : ''}.`);
  const angles = [biCore && 'Business Intelligence', aiCore && 'IA appliquée', productCore && 'produit / analyse fonctionnelle'].filter(Boolean) as string[];
  if (angles.length) out.push(`Le poste mobilise ${angles.length > 1 ? 'les dimensions' : 'la dimension'} ${list(angles)} du profil.`);
  if (transfers.length) out.push(`À argumenter comme compétences transférables : ${list(transfers)}.`);
  if (gaps.length) out.push(`Non démontré dans le profil : ${list(gaps)}. Ces points doivent être discutés plutôt que supposés.`);
  const reqGaps = reqs.filter((r) => r.status !== 'match').map((r) => r.label.toLowerCase());
  if (reqGaps.length) out.push(`Exigences hors compétences à vérifier : ${list(reqGaps)}.`);
  if (counts.gap === 0 && counts.match > 3) out.push("Aucune exigence technique identifiée n'est hors du périmètre documenté.");
  return out;
}
