import { knowledge, unknownAnswer, type KnowledgeRef } from '@/data/knowledge';
import { supabase } from '@/lib/supabase';
import { normalize } from '@/lib/text';

export type AssistantAnswer = { summary: string; points: string[]; refs: KnowledgeRef[]; known: boolean };
export type AssistantMode = 'llm' | 'demo';
export type AssistantResult = { mode: AssistantMode; answer: AssistantAnswer };
export type HistoryTurn = { role: 'user' | 'assistant'; content: string };

export const MAX_QUESTION_LENGTH = 500;

export class AssistantError extends Error {
  constructor(public code: 'rate_limited' | 'too_long' | 'network' | 'server') {
    super(code);
  }
}

export function answerLocally(question: string): AssistantAnswer {
  const q = ` ${normalize(question).replace(/[^a-z0-9 ]/g, ' ')} `;
  const synonyms: Record<string,string> = {skills:'competences',work:'parcours',background:'parcours',experience:'experience',education:'formation',career:'parcours',projects:'projets',project:'projet',management:'gestion',availability:'disponibilite',location:'mobilite',languages:'langues',english:'anglais',products:'produits',ai:'ia',tools:'outils',role:'poste',roles:'poste',strengths:'competences',dashboard:'tableau de bord'};
  const query=q+q.split(' ').map(word=>synonyms[word]||'').join(' ')+' ';
  let best: { score: number; entry: (typeof knowledge)[number] } | null = null;
  for (const entry of knowledge) {
    let score = 0;
    for (const kw of entry.keywords) {
      const k = normalize(kw);
      if (query.includes(` ${k} `)) score += k.length > 3 ? 3 : 2;
      else if (k.length > 4 && query.includes(k)) score += 1;
    }
    if (score > (best?.score ?? 0)) best = { score, entry };
  }
  if (!best || best.score < 2) return { ...unknownAnswer, known: false };
  const { summary, points, refs } = best.entry;
  return { summary, points, refs, known: true };
}

let serverMode: AssistantMode | null = null;

export async function askFlorian(question: string, history: HistoryTurn[]): Promise<AssistantResult> {
  const trimmed = question.trim();
  if (trimmed.length > MAX_QUESTION_LENGTH) throw new AssistantError('too_long');

  if (serverMode !== 'demo' && supabase) {
    const { data, error } = await supabase.functions.invoke('ask-florian', { body: { question: trimmed, history } });
    if (error) {
      const status = (error as { context?: Response }).context?.status;
      if (status === 429) throw new AssistantError('rate_limited');
      if (status && status >= 500) throw new AssistantError('server');
      throw new AssistantError('network');
    }
    if (data?.mode === 'llm' && data.answer && typeof data.answer.summary === 'string') {
      serverMode = 'llm';
      return { mode: 'llm', answer: data.answer as AssistantAnswer };
    }
    if (data?.mode === 'demo') serverMode = 'demo';
  }

  await new Promise((r) => setTimeout(r, 450));
  return { mode: 'demo', answer: answerLocally(trimmed) };
}
