import { useMemo, useState } from 'react';
import { ClipboardPaste, FileText, Info, Trash2 } from 'lucide-react';
import { analyzeJob, isAnalyzable, countWords, MIN_WORDS_REQUIRED, MAX_CHARS } from '@/lib/jobMatch';
import type { MatchReport } from '@/lib/jobMatch';
import { Link } from 'react-router-dom';

const SAMPLES: { title: string; text: string }[] = [
  {
    title: 'Offre - Business Intelligence Analyst',
    text: `Nous recherchons un Business Intelligence Analyst pour renforcer notre équipe data. Missions : concevoir et maintenir des modèles de données SSAS Tabular, développer des rapports Power BI, créer des mesures DAX et des KPI pour les départements Commerce et Finance. Participer aux ateliers de recueil des besoins et rédiger les spécifications fonctionnelles. Formation des utilisateurs et support de production. Environnement Microsoft, Azure DevOps, méthodologie Scrum. 3 à 5 ans d'expérience exigés. Poste basé à Genève, anglais technique requis.`,
  },
  {
    title: 'Offre - Applied AI Specialist',
    text: `Intégration de l'IA générative dans nos produits : appels d'API LLM (OpenAI, Claude), automatisation de workflows de contenu, synthèse vocale, prototypage rapide de fonctionnalités IA. En étroite collaboration avec le produit. Python et machine learning appréciés. Expérience de mise en production exigée.`,
  },
  {
    title: 'Offre - Business Analyst',
    text: `Recueil et analyse des besoins métiers, rédaction de spécifications, conduite du changement et formation des utilisateurs. Gestion de projet agile, interface entre les métiers et l'IT. Master en école de commerce exigé, 5 ans d'expérience minimum. La connaissance d'un ERP type SAP est un plus.`,
  },
  {
    title: 'Offre - Product Owner',
    text: `Piloter le backlog, prioriser, rédiger les user stories et animer les sprints. Esprit produit, culture MVP et tests utilisateurs indispensables. Expérience Product Owner de 3 ans sur un produit digital exigé. Angular et node.js sont un plus. La compréhension des enjeux data est attendue.`,
  },
  {
    title: 'Offre - Data Scientist',
    text: `Modélisation prédictive, machine learning, deep learning. Python (pandas, scikit-learn), Spark, Databricks. Thèse ou doctorat apprécié. MLOps et déploiement de modèles en production. 4 ans d'expérience en data science requis. Allemand courant souhaité.`,
  },
];

const STATUS_STYLE = {
  match: { label: 'Démontré', cls: 'border-success-300/40 bg-success-900/30 text-success-300' },
  transfer: { label: 'Transférable', cls: 'border-warning-500/40 bg-warning-900/30 text-warning-300' },
  gap: { label: 'Non démontré', cls: 'border-error/40 bg-error-900/30 text-error-300' },
} as const;

export function JobMatchAnalyzer() {
  const [text, setText] = useState('');
  const [report, setReport] = useState<MatchReport | null>(null);
  const [touched, setTouched] = useState(false);

  const words = useMemo(() => countWords(text), [text]);
  const ok = isAnalyzable(text);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <label htmlFor="jm-input" className="meta mb-2 block">
          Collez l’offre d’emploi ({words} / {MIN_WORDS_REQUIRED} mots min.)
        </label>
        <textarea
          id="jm-input"
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
          placeholder="Collez ici la description de poste…"
          className="w-full resize-none rounded-xl border border-ink-500 bg-ink-900/70 p-4 text-sm leading-relaxed text-ink-50 placeholder:text-ink-300 focus:border-mint-200/60 focus:outline-none"
        />
        <p className="mt-1.5 text-[11px] text-ink-300">
          Analyse 100 % locale, dans votre navigateur. Rien n’est envoyé, rien n’est conservé - rechargez la page et tout disparaît.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!ok}
            onClick={() => {
              setReport(analyzeJob(text));
              setTouched(true);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-mint-200 px-5 text-sm font-medium text-ink-900 transition-colors hover:bg-mint-100 disabled:opacity-40"
          >
            <ClipboardPaste className="h-4 w-4" aria-hidden /> Analyser l’offre
          </button>
          <button
            type="button"
            onClick={() => {
              setText('');
              setReport(null);
              setTouched(false);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-ink-500 px-4 text-sm text-ink-100 transition-colors hover:border-ink-300"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden /> Effacer
          </button>
        </div>
        {touched && !ok && (
          <p className="mt-3 text-xs text-warning-300">Il faut au moins {MIN_WORDS_REQUIRED} mots pour une analyse fiable ({words} mot{words > 1 ? 's' : ''} actuellement).</p>
        )}
        <div className="mt-6">
          <p className="meta mb-2 flex items-center gap-2">
            <FileText className="h-3.5 w-3.5" aria-hidden /> Exemples d’offres fictives
          </p>
          <ul className="flex flex-wrap gap-2">
            {SAMPLES.map((s) => (
              <li key={s.title}>
                <button
                  type="button"
                  onClick={() => {
                    setText(s.text);
                    setReport(analyzeJob(s.text));
                    setTouched(true);
                  }}
                  className="rounded-lg border border-ink-500 px-3.5 py-1.5 text-xs text-ink-200 transition-colors hover:border-mint-200/60 hover:text-ink-50"
                >
                  {s.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div aria-live="polite">
        {report ? (
          <div className="space-y-5">
            {/* Coverage */}
            <div className="panel p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="meta">Couverture des compétences métier</p>
                {report.coverage != null ? (
                  <p className="font-mono text-2xl text-ink-50">{report.coverage} %</p>
                ) : (
                  <p className="text-xs text-ink-300">non calculée</p>
                )}
              </div>
              {report.coverage != null && (
                <>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-ink-600/40">
                    <div className="h-full rounded-full bg-gradient-to-r from-lavender-300 to-mint-200 transition-[width] duration-700" style={{ width: `${report.coverage}%` }} />
                  </div>
                  <p className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-300">
                    <span>{report.counts.match} démontré{report.counts.match > 1 ? 's' : ''}</span>
                    <span>{report.counts.transfer} transférable{report.counts.transfer > 1 ? 's' : ''}</span>
                    <span>{report.counts.gap} non démontré{report.counts.gap > 1 ? 's' : ''}</span>
                  </p>
                </>
              )}
              <p className="mt-3 border-t border-ink-600/60 pt-3 text-[11px] leading-relaxed text-ink-300">
                Méthode : couverture = (compétences démontrées + 0,5 × transférables) ÷ compétences métier détectées. Non calculée sous 3 compétences détectées. C’est un repère de lecture, pas une probabilité d’embauche ni une évaluation exhaustive.
              </p>
            </div>

            {/* Synthesis */}
            <div className="panel p-5">
              <p className="meta mb-3">Synthèse argumentée</p>
              <ul className="space-y-2">
                {report.synthesis.map((s, i) => (
                  <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-ink-100">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-mint-200" aria-hidden />
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            {/* Concepts */}
            <div className="panel p-5">
              <p className="meta mb-3">Compétences repérées dans l’offre</p>
              <ul className="space-y-2">
                {report.concepts.map((c) => (
                  <li key={c.id} className="rounded-lg border border-ink-600 bg-ink-900/60 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-ink-50">{c.label}</p>
                      <span className={`rounded border px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] ${STATUS_STYLE[c.status].cls}`}>{STATUS_STYLE[c.status].label}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-300">{c.evidence}</p>
                    <p className="mt-1.5 rounded bg-ink-950/60 px-2 py-1 font-mono text-[10px] italic text-ink-400">« {c.excerpt} »</p>
                    {c.refs && c.refs.length > 0 && (
                      <p className="mt-2 flex flex-wrap gap-2">
                        {c.refs.map((r) =>
                          r.to.startsWith('http') ? (
                            <a key={r.to} href={r.to} target="_blank" rel="noopener noreferrer" className="text-[11px] text-mint-200 link-underline">{r.label} ↗</a>
                          ) : (
                            <Link key={r.to} to={r.to} className="text-[11px] text-mint-200 link-underline">{r.label} →</Link>
                          ),
                        )}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Other requirements */}
            {report.requirements.length > 0 && (
              <div className="panel p-5">
                <p className="meta mb-3">Exigences hors compétences</p>
                <ul className="space-y-2">
                  {report.requirements.map((r) => (
                    <li key={r.id} className="rounded-lg border border-ink-600 bg-ink-900/60 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-ink-50">{r.label}</p>
                        <span className={`rounded border px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] ${STATUS_STYLE[r.status].cls}`}>{STATUS_STYLE[r.status].label}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-ink-300">{r.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-ink-500 p-8 text-center">
            <Info className="h-5 w-5 text-ink-300" aria-hidden />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-300">
              Collez une offre ou choisissez un exemple fictif : correspondances, transferts possibles, limites - avec les preuves du portfolio.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
