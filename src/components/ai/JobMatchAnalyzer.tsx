import { tr, useLanguage } from '@/i18n';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, ChevronLeft, ChevronRight, FileText, LockKeyhole, Pencil, RotateCcw, ScanLine } from 'lucide-react';
import { analyzeJob, countWords, MAX_CHARS, MIN_WORDS_REQUIRED, type MatchReport } from '@/lib/jobMatch';
import { englishSummary, englishRequirement } from '@/lib/jobEnglish';
import type { MatchStatus } from '@/data/jobLexicon';
import { readOffer } from '@/lib/readOffer';
import { MatchGalaxy } from './MatchGalaxy';
import './jobMatch.css';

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

const categories = {
  match: 'Démontrées',
  transfer: 'Transférables',
  gap: 'Non démontrées',
};
const statusLabel = { match: 'Démontrée', transfer: 'Transférable', gap: 'Non démontrée' };
const groups = Object.keys(categories) as MatchStatus[];
const PAGE_SIZE = 7;

function EvidenceMap({ report }: { report: MatchReport }) {
  const lang=useLanguage();
  const [filter, setFilter] = useState<MatchStatus | 'all'>('all');
  const [selected, setSelected] = useState(0);
  const [focused, setFocused] = useState(false);
  function select(index:number) {
    setSelected(index);
    setFocused(true);
  }
  const items = report.concepts.filter(item => filter === 'all' || item.status === filter);
  const current = items[selected];
  const start = Math.floor(selected / PAGE_SIZE) * PAGE_SIZE;
  const visible = items.slice(start, start + PAGE_SIZE);
  const slot = selected - start;
  const pages = Math.ceil(items.length / PAGE_SIZE);

  function show(next: MatchStatus | 'all') {
    setFilter(next);
    setSelected(0);
    setFocused(false);
  }

  return <>
    <div className="match-filters" role="group" aria-label={tr("Filtrer les compétences")}>
      <button type="button" aria-pressed={filter === 'all'} onClick={() => show('all')}>
        <strong>{tr(report.concepts.length)}</strong>{tr("Toutes")}</button>
      {groups.map(key => <button key={key} type="button" data-kind={key}
        aria-pressed={filter === key} disabled={!report.counts[key]} onClick={() => show(key)}>
        <strong>{tr(report.counts[key])}</strong>{tr(categories[key])}
      </button>)}
    </div>
    <div className="match-columns">
      <div className="match-visual">
        <MatchGalaxy score={report.coverage} items={visible} active={slot} focused={focused} onBack={()=>setFocused(false)} onSelect={i => select(start+i)} />
        {pages > 1 && <div className="match-batches" role="group" aria-label={tr("Groupes de compétences")}>
          {Array.from({ length: pages }, (_, i) =>
            <button type="button" key={i} aria-pressed={i * PAGE_SIZE === start} onClick={() => {setSelected(i * PAGE_SIZE);setFocused(false);}}>
              {tr(i * PAGE_SIZE + 1)} - {tr(Math.min(items.length, (i + 1) * PAGE_SIZE))}
            </button>)}
        </div>}
      </div>
      <div className="match-reading" data-kind={current.status}>
        <span aria-hidden="true" className="match-impact"/>
        <div className="match-pager">
          <button type="button" aria-label={tr("Compétence précédente")} disabled={selected === 0} onClick={() => select(selected-1)}><ChevronLeft size={17}/></button>
          <span>{tr(String(selected+1).padStart(2,'0'))} / {tr(String(items.length).padStart(2,'0'))}</span>
          <button type="button" aria-label={tr("Compétence suivante")} disabled={selected === items.length-1} onClick={() => select(selected+1)}><ChevronRight size={17}/></button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <article key={current.id} data-kind={current.status} className="match-evidence">
            <span className="match-status">{tr(statusLabel[current.status])}</span>
            <h3>{tr(current.label)}</h3>
            <h4>{tr("Dans l’offre")}</h4>
            <blockquote>« {current.excerpt} »</blockquote>
            <h4>{tr(current.status === 'gap' ? 'À vérifier en entretien' : 'Dans mon parcours')}</h4>
            <p>{tr(current.evidence)}</p>
            {current.refs?.length ? <div className="match-links">
              {current.refs.map(ref => ref.to.startsWith('http') ?
                <a key={ref.to} href={ref.to} rel="noreferrer" target="_blank">{tr(ref.label)}</a> :
                <Link key={ref.to} to={ref.to}>{tr(ref.label)}</Link>)}
            </div> : null}
          </article>
        </div>
      </div>
    </div>
    <div className="match-summary">
      <h3>{tr("Synthèse")}</h3>
      {(lang==="en" ? englishSummary(report) : report.synthesis).map(line => <p key={line}>{tr(line)}</p>)}
      <details className="match-method">
        <summary>{tr("Comment lire le score ?")}</summary>
        <p>{tr("Chaque compétence démontrée vaut un point, chaque compétence transférable un demi-point. Le total est divisé par le nombre de compétences repérées, tous filtres confondus. Ce taux décrit la couverture de l’offre et ne prédit pas une embauche.")}</p>
      </details>
    </div>
  </>;
}

export function JobMatchAnalyzer() {
  const lang=useLanguage();
  const [text, setText] = useState('');
  const [report, setReport] = useState<MatchReport | null>(null);
  const [example, setExample] = useState('');
  const input = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [fileStatus, setFileStatus] = useState('');
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const generation = useRef(0);

  async function importFile(file: File) {
    const id = ++generation.current;
    setReading(true);
    setFileStatus('Lecture en cours…');
    try {
      const content = await readOffer(file);
      if (id !== generation.current) return;
      setExample('');
      setText(content.slice(0, MAX_CHARS));
      setFileStatus(content.length > MAX_CHARS
        ? 'Seuls les 8 000 premiers caractères ont été importés. Vérifiez le texte avant l’analyse.'
        : 'Texte importé. Vous pouvez le corriger avant l’analyse.');
    } catch (error) {
      if (id === generation.current) setFileStatus(error instanceof Error ? error.message : 'Lecture impossible.');
    } finally {
      if (id === generation.current) setReading(false);
    }
  }

  function cancelImport() {
    generation.current++;
    setReading(false);
    setFileStatus('');
  }
  const summary = useRef<HTMLHeadingElement>(null);
  const words = countWords(text);
  const valid = words >= MIN_WORDS_REQUIRED;

  function edit(clear: boolean) {
    cancelImport();
    if (clear) {
      setText('');
      setExample('');
    }
    setReport(null);
    requestAnimationFrame(() => input.current?.focus({preventScroll:true}));
  }

  function analyze(value: string) {
    cancelImport();
    setReport(analyzeJob(value));
    requestAnimationFrame(() => {
      const heading = summary.current;
      if (!heading) return;
      heading.focus({preventScroll:true});
      const title = heading.closest('.offer-scene')?.querySelector('#offer-title') ?? heading;
      const offset = title.getBoundingClientRect().top - 92;
      if (Math.abs(offset) > 24) window.scrollBy({top:offset, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
  }

  return <div className="match-tool">
    {!report ? <form className="match-form" data-dragging={dragging}
      onDragOver={event => {
        if (event.dataTransfer.types.includes('Files')) {
          event.preventDefault();
          setDragging(true);
        }
      }}
      onDragLeave={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={event => {
        setDragging(false);
        const file = event.dataTransfer.files[0];
        if (file) {
          event.preventDefault();
          void importFile(file);
        }
      }}
      onSubmit={event => {
      event.preventDefault();
      if (valid && !reading) analyze(text);
    }}>
      <div className="match-top">
        <label htmlFor="jm-input"><FileText size={18} aria-hidden="true"/>{tr("Votre offre d’emploi")}</label>
        <button type="button" disabled={!text && !fileStatus} onClick={() => edit(true)}>{tr("Effacer")}</button>
      </div>
      <input type="file" hidden ref={picker} accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void importFile(file);
        }}/>
      <button type="button" className="match-upload" onClick={() => picker.current?.click()}>
        <Upload size={19} aria-hidden="true"/>
        <span>{tr("Importer une offre")}<small>{tr("PDF ou Word (.docx) · 10 Mo max.")}</small></span>
      </button>
      <p className="match-message" role="status">{tr(fileStatus)}</p>
      <textarea id="jm-input" ref={input} value={text} maxLength={MAX_CHARS} rows={4}
        aria-describedby="match-minimum match-privacy" spellCheck={false} autoComplete="off"
        placeholder={tr("Ou collez ici le texte de l’annonce…")}
        onPaste={event => {
          const field = event.currentTarget;
          const pasted = event.clipboardData.getData('text/plain');
          const remaining = MAX_CHARS - text.length + field.selectionEnd - field.selectionStart;
          if (pasted.length <= remaining) return;
          event.preventDefault();
          cancelImport();
          setExample('');
          setText(text.slice(0, field.selectionStart) + pasted.slice(0, remaining) + text.slice(field.selectionEnd));
          setFileStatus('Texte tronqué à 8 000 caractères. Vérifiez le contenu avant de lancer l’analyse.');
        }}
        onChange={event => { cancelImport(); setText(event.target.value); setExample(''); }}/>
      <div className="match-submit">
        <span id="match-minimum">{words}{tr(" mot")}{tr(words !== 1 ? 's' : '')} · {MIN_WORDS_REQUIRED}{tr(" minimum")}{text.length >= MAX_CHARS && <strong>{tr(" · Limite de 8 000 caractères atteinte")}</strong>}
        </span>
        <button type="submit" className="match-action" disabled={!valid || reading}><ScanLine size={18} aria-hidden="true"/>{tr("Analyser l’offre")}</button>
      </div>
      <fieldset className="match-examples">
        <legend>{tr("Essayer avec une offre fictive")}</legend>
        {SAMPLES.map(sample => {
          const label = sample.title.replace('Offre - ', '');
          return <button type="button" key={label} onClick={() => {
            setExample(label);
            setText(tr(sample.text));
            analyze(tr(sample.text));
          }}>{tr(label)}</button>;
        })}
      </fieldset>
      <p id="match-privacy"><LockKeyhole size={14} aria-hidden="true"/>{tr("Analyse locale dans votre navigateur. L’offre reste sur votre appareil.")}</p>
    </form> : <div className="match-results">
      <div className="match-toolbar">
        <h3 ref={summary} tabIndex={-1}>{tr(example || 'Votre offre')}<small>{tr(example ? 'Exemple fictif · ' : '')}{tr(report.wordCount)}{tr(" mots")}</small></h3>
        <div><button type="button" onClick={() => edit(false)}><Pencil size={15}/>{tr(" Modifier l’offre")}</button>
          <button type="button" onClick={() => edit(true)}><RotateCcw size={15}/>{tr(" Réinitialiser")}</button></div>
      </div>
      {report.coverage === null && <p className="match-note" role="status">
        {tr(report.concepts.length === 0 ? report.synthesis[0] : 'Moins de trois compétences reconnues. Le détail reste consultable.')}
        {' '}{tr("Le calcul du score nécessite trois compétences métier reconnues.")}</p>}
      {report.concepts.length > 0 && <EvidenceMap report={report}/>}
      {report.requirements.length > 0 && <details className="match-requirements">
        <summary>{tr("Autres exigences du poste (")}{tr(report.requirements.length)})</summary>
        {report.requirements.map(req => <div data-kind={req.status} key={req.id}>
          <strong>{tr(req.label)}</strong><span className="match-status">{tr(statusLabel[req.status])}</span>
          <p>{lang==="en"?englishRequirement(req):req.note}</p>
        </div>)}
      </details>}
      <Link to="/#contact" className="match-action">{tr("Échanger sur le poste")}</Link>
    </div>}
  </div>;
}
