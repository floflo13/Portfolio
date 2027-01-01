import { tr } from '@/i18n';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ArrowUp, ArrowUpRight, RefreshCw, Sparkles } from 'lucide-react';
import { askFlorian, AssistantError, MAX_QUESTION_LENGTH, type HistoryTurn } from '@/lib/assistant';
import { suggestedQuestions } from '@/data/knowledge';

type Exchange = {
  id: number;
  question: string;
  summary: string;
  points: string[];
  refs: { label: string; to: string }[];
  known: boolean;
  mode: 'demo' | 'llm' | null;
};

let nextId = 1;

export function AssistantChat() {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [pending, setPending] = useState('');
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const last = exchanges[exchanges.length - 1];

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'auto' });
  }, [exchanges.length, busy]);

  async function send(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    if (question.length > MAX_QUESTION_LENGTH) {
      setError(`Question trop longue (${question.length} / ${MAX_QUESTION_LENGTH} caractères).`);
      return;
    }
    setError(null);
    setBusy(true);
    setPending(question);
    const history: HistoryTurn[] = exchanges.slice(-4).flatMap((e) => [
      { role: 'user' as const, content: e.question },
      { role: 'assistant' as const, content: e.summary },
    ]);
    try {
      const res = await askFlorian(question, history);
      setExchanges((prev) => [...prev, { id: nextId++, question, ...res.answer, mode: res.mode }]);
    } catch (e) {
      if (e instanceof AssistantError) {
        setError(
          { rate_limited: 'Trop de questions pour le moment - réessayez dans une heure.', too_long: `Question trop longue (${MAX_QUESTION_LENGTH} caractères max).`, network: 'Service momentanément indisponible. Réessayez.', server: 'Erreur côté serveur. Réessayez.' }[e.code],
        );
      } else setError('Une erreur est survenue. Réessayez.');
    } finally {
      setBusy(false);
      setPending('');
    }
  }

  return (
    <div className="fg-ask-window">
      <header className="fg-ask-toolbar">
        <div className="fg-ask-brand"><span className="fg-ask-symbol"><Sparkles size={20} aria-hidden="true"/></span><div><strong>Ask Florian</strong><small>{tr("Assistant de portfolio")}</small></div></div>
        <div className="fg-ask-toolbar-right">
          <span className="fg-ask-mode"><i/>{tr(last?.mode === 'llm' ? 'IA connectée' : last?.mode === 'demo' ? 'Mode démo' : 'Démo disponible')}</span>
          {exchanges.length > 0 && <button className="fg-ask-reset" type="button" disabled={busy} onClick={() => {setExchanges([]);setError(null);setShowAll(false);}}><RefreshCw size={15} aria-hidden="true"/><span>{tr("Recommencer")}</span></button>}
        </div>
      </header>
      <div ref={listRef} className={`fg-ask-body ${exchanges.length || busy ? 'fg-ask-conversation' : ''}`} aria-live="polite">
        {!exchanges.length && !busy && <div className="fg-ask-welcome">
          <div className="fg-ask-welcome-heading"><span>{tr("Explorez mon profil")}</span><h3>{tr("Par quoi souhaitez-vous commencer ?")}</h3></div>
          <div className="fg-ask-suggestions" aria-label={tr("Suggestions de questions")}>
            {suggestedQuestions.slice(0,showAll?8:4).map((q,i) => <button key={q} type="button" onClick={()=>void send(q)}><span><small>{tr(['Expérience','Réalisations','Expertise','Produit','Parcours','IA appliquée','Technologies','Gestion de projet'][i])}</small><strong>{tr(q)}</strong></span><ArrowUpRight size={17} aria-hidden="true"/></button>)}
          </div>
          <button type="button" className="fg-ask-more" aria-expanded={showAll} onClick={()=>setShowAll(v=>!v)}>{tr(showAll?'Moins de suggestions':'Plus de suggestions')} <span aria-hidden="true">{tr(showAll?'−':'+')}</span></button>
        </div>}
        {exchanges.map(e=><div key={e.id} className="fg-ask-exchange"><p className="fg-ask-question">{e.question}</p><div className="fg-ask-answer"><span className="fg-ask-answer-icon"><Sparkles size={16} aria-hidden="true"/></span><div><span className="fg-ask-answer-label">Ask Florian</span><p>{tr(e.summary)}</p>{e.points.length>0&&<ul>{e.points.map((point,i)=><li key={i}>{tr(point)}</li>)}</ul>}{e.refs.length>0&&<div className="fg-ask-references">{e.refs.map(r=>r.to.startsWith('http')?<a key={r.to} href={r.to} target="_blank" rel="noopener noreferrer">{tr(r.label)}<ArrowUpRight size={13}/></a>:<Link key={r.to} to={r.to}>{tr(r.label)}<ArrowRight size={13}/></Link>)}</div>}</div></div></div>)}
        {busy&&<div className="fg-ask-exchange"><p className="fg-ask-question">{pending}</p><div className="fg-ask-loading" role="status"><Sparkles size={16}/><span>{tr("Recherche dans le profil…")}</span><i/><i/><i/></div></div>}
      </div>
      {error&&<p className="fg-ask-error" role="alert"><AlertTriangle size={16}/>{tr(error)}</p>}
      <div className="fg-ask-bottom">
        <form className="fg-ask-composer" onSubmit={ev=>{ev.preventDefault();if(!busy&&input.trim()){void send(input);setInput('');}}}>
          <label className="sr-only" htmlFor="ask-input">{tr("Votre question")}</label>
          <textarea id="ask-input" rows={1} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();if(!busy&&input.trim()){void send(input);setInput('');}}}} maxLength={MAX_QUESTION_LENGTH} placeholder={tr("Posez votre question…")}/>
          <button type="submit" disabled={busy||!input.trim()} aria-label={tr("Envoyer la question")}><ArrowUp size={20}/></button>
        </form>
        <div className="fg-ask-note"><p>{tr(last?.mode==='llm'?'Réponses générées à partir du référentiel professionnel.':'Mode démo : réponses locales, sans IA générative.')}</p><span>{tr("Session uniquement côté interface.")}</span></div>
      </div>
    </div>
  );
}
