import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { identity, experiences, LINKEDIN_URL } from '@/data/profile';
import { projects } from '@/data/projects';
import { ProductArt } from '@/components/cases/ProductArt';
import { skillDomains, levelMeta, type SkillLevel } from '@/data/skills';
import { SystemMap } from '@/components/SystemMap';
import { AssistantChat } from '@/components/assistant/AssistantChat';
import { ContactForm } from '@/components/contact/ContactForm';
import { DEFAULT_FILTERS, REGIONS, filterRows, computeKpis, byMonth, byRegion } from '@/lib/biData';
import { formatCompact, formatInt } from '@/lib/text';

function SectionIntro({ num, label, title, description }: {num:string; label:string; title:string; description?:string}) {
  return <div className="fg-section-intro"><div><p className="fg-kicker"><span>{num}</span><i />{label}</p><h2>{title}</h2></div>{description && <p className="fg-section-desc">{description}</p>}</div>;
}
function Hero() {
  return <section id="top" className="fg-hero fg-v2-hero"><div className="fg-container">
    <div className="fg-hero-top"><span className="fg-available"><i/> Ouvert aux opportunités</span><span>Genève · Suisse romande · Région lyonnaise</span></div>
    <div className="fg-hero-grid"><div className="fg-hero-copy"><p className="fg-hero-name">{identity.fullName}<span>{identity.positioning}</span></p><h1>De la donnée<span>à l’intelligence.</span></h1><p className="fg-lead">Du besoin métier à la solution. Je relie la donnée, l’IA et le produit pour construire des outils réellement utiles.</p><div className="fg-actions"><Link className="fg-button fg-primary" to="/#realisations"><span className="fg-desktop-cta">Explorer mes réalisations</span><span className="fg-mobile-cta">Voir mes projets</span><ArrowRight size={17}/></Link><Link className="fg-button fg-secondary" to="/cv">Consulter le CV <ArrowUpRight size={15}/></Link></div></div>
    <div className="fg-map-stage"><div className="fg-map-aura" aria-hidden/><SystemMap className="fg-orbital-map"/><div className="fg-hero-domains"><Link to="/lab/bi"><i className="fg-dot-data"/> BI & Data <ArrowUpRight size={13}/></Link><Link to="/lab/ia"><i className="fg-dot-ai"/> Applied AI <ArrowUpRight size={13}/></Link><Link to="/#realisations"><i className="fg-dot-product"/> Digital Product <ArrowUpRight size={13}/></Link></div></div></div>
    <div className="fg-proof-strip"><div><strong>2017</strong><span>Premiers projets Power BI</span></div><div><strong>Audemars Piguet</strong><span>Business Intelligence · 2020–2024</span></div><div><strong>03</strong><span>Produits numériques présentés</span></div><div><strong>Master 2</strong><span>Marketing, Management & Innovation</span></div></div>
  </div></section>;
}
const productShort:Record<string,string> = {brandrocket:'Créer une identité de marque avec l’IA.',pulsemind:'Un audio personnalisé, chaque jour.',spoters:'Trouver un point de rendez-vous à plusieurs.'};
function ProjectShowcase(){return <section id="realisations" className="fg-section"><div className="fg-container"><SectionIntro num="01" label="Réalisations" title="Des idées aux produits." description="Trois projets numériques, trois univers. Du besoin initial à la conception, au développement et à la mise en ligne."/><div className="fg-project-grid">{projects.map(p=><article key={p.slug} className={`fg-project fg-project-${p.slug}`}><Link to={`/projets/${p.slug}`} className="fg-art-link" aria-label={`Étude de cas ${p.name}`}><ProductArt project={p}/><span className="fg-project-arrow"><ArrowUpRight size={21}/></span></Link><div className="fg-project-info"><div><p className="fg-small-label">{p.index} / {p.category}</p><h3><Link to={`/projets/${p.slug}`}>{p.name}</Link></h3><p className="fg-project-short">{productShort[p.slug]}</p><p className="fg-project-role">{p.role}</p><div className="fg-tag-list">{p.tags.slice(0,3).map(t=><span key={t}>{t}</span>)}</div></div><div className="fg-project-links"><Link to={`/projets/${p.slug}`}>Étude de cas <ArrowRight size={15}/></Link><a href={p.url} target="_blank" rel="noopener noreferrer">Site officiel <ArrowUpRight size={14}/></a></div></div></article>)}</div></div></section>}
function BiPreview(){const [region,setRegion]=useState('all');const f=useMemo(()=>({...DEFAULT_FILTERS,region}),[region]);const rows=useMemo(()=>filterRows(f),[f]);const k=useMemo(()=>computeKpis(f).current,[f]);const trend=byMonth(rows);const regions=byRegion(rows);const max=Math.max(1,...trend.map(t=>t.revenue))*1.12;const coords=trend.map((t,i)=>`${18+i*304/Math.max(1,trend.length-1)},${110-t.revenue/max*94}`);const curve=coords.join(' ');return <div className="fg-bi-mini"><div className="fg-mini-head"><span><i/> Performance commerciale</span><select aria-label="Filtrer l’aperçu par région" value={region} onChange={e=>setRegion(e.target.value)}><option value="all">Toutes les régions</option>{REGIONS.map(r=><option key={r}>{r}</option>)}</select></div><div className="fg-mini-kpis"><div><small>Chiffre d’affaires</small><strong>{formatCompact(k.revenue)} <em>CHF</em></strong></div><div><small>Marge</small><strong>{(k.marginRate*100).toFixed(1)} %</strong></div><div><small>Commandes</small><strong>{formatInt(k.orders)}</strong></div></div><div className="fg-mini-chart"><svg viewBox="0 0 340 125" preserveAspectRatio="none" role="img" aria-label="Évolution mensuelle du chiffre d’affaires fictif"><defs><linearGradient id="fg-bi-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b6f4ce" stopOpacity=".24"/><stop offset="1" stopColor="#b6f4ce" stopOpacity="0"/></linearGradient></defs>{[20,50,80,110].map(y=><path key={y} d={`M18 ${y}H322`} stroke="#303936" strokeDasharray="3 5"/>)}{coords.length>0&&<><polygon points={`18,110 ${curve} 322,110`} fill="url(#fg-bi-fill)"/><polyline points={curve} stroke="#b6f4ce" strokeWidth="2.3" fill="none" strokeLinejoin="round" strokeLinecap="round"/></>}</svg><div className="fg-chart-axis"><span>Déc. 2025</span><span>Nov. 2026</span></div></div><div className="fg-region-bars">{regions.slice(0,4).map(r=><div key={r.key}><span>{r.key}</span><i><b style={{width:`${r.revenue/Math.max(1,regions[0]?.revenue??1)*100}%`}}/></i></div>)}</div><p className="fg-preview-caption">Données synthétiques · filtre actif</p></div>}
const steps=[{n:'01',t:'Besoin métier',d:'Collecter une demande et ses contraintes.',i:'◎'},{n:'02',t:'Traitement IA',d:'Structurer les informations en objectifs et exigences.',i:'✳'},{n:'03',t:'Validation',d:'Vérifier la cohérence et les éléments manquants.',i:'✓'},{n:'04',t:'Résultat',d:'Livrer une spécification exploitable.',i:'↗'}];
function AiPreview(){const [active,setActive]=useState(1);return <div className="fg-ai-mini"><div className="fg-mini-head"><span><i/> Workflow d’analyse</span><small>Simulation</small></div><div className="fg-flow-list">{steps.map((s,i)=><button type="button" className={active===i?'fg-flow-active':''} key={s.n} onClick={()=>setActive(i)} aria-pressed={active===i}><span className="fg-flow-icon">{s.i}</span><span><small>Étape {s.n}</small><strong>{s.t}</strong></span><span className="fg-flow-end">{active===i?'●':'›'}</span></button>)}</div><div className="fg-flow-detail"><span>Étape {steps[active].n}</span><p>{steps[active].d}</p></div></div>}
function Labs(){return <section id="lab" className="fg-section fg-lab-section"><div className="fg-container"><SectionIntro num="02" label="Laboratoires interactifs" title="Explorer. Tester. Comprendre." description="Deux espaces pour découvrir concrètement mon approche du décisionnel et de l’intelligence artificielle appliquée."/><div className="fg-lab-grid"><article className="fg-lab-card"><div className="fg-lab-heading"><span>01 / Business Intelligence</span><Link to="/lab/bi" aria-label="Ouvrir BI Lab"><ArrowUpRight size={20}/></Link></div><BiPreview/><div className="fg-lab-copy"><h3>BI Lab</h3><p>Un dashboard à données fictives, des KPI recalculés, un modèle en étoile et des mesures DAX expliquées.</p><Link to="/lab/bi">Ouvrir le laboratoire <ArrowRight size={16}/></Link></div></article><article className="fg-lab-card"><div className="fg-lab-heading"><span>02 / Applied AI</span><Link to="/lab/ia" aria-label="Ouvrir Applied AI Lab"><ArrowUpRight size={20}/></Link></div><AiPreview/><div className="fg-lab-copy"><h3>Applied AI Lab</h3><p>Du besoin métier à l’automatisation, avec cinq simulations interactives et un analyseur d’offres d’emploi.</p><Link to="/lab/ia">Ouvrir le laboratoire <ArrowRight size={16}/></Link></div></article></div></div></section>}
const careerStory: Record<string,{phase:string;headline:string;year:string;focus:string[];link:string;label:string}> = {
  evoteo:{phase:'01 / Fondations',headline:'Comprendre et structurer.',year:'2018',focus:['Recueil des besoins','Modélisation décisionnelle','Reporting & formation'],link:'/lab/bi',label:'Explorer le BI Lab'},
  'audemars-piguet':{phase:'02 / Expertise',headline:'Décider avec la donnée.',year:'2020',focus:['Retail','SAV','Supply Chain','Finance','RH'],link:'/lab/bi',label:'Explorer le BI Lab'},
  entrepreneur:{phase:'03 / Création',headline:'Concevoir et livrer.',year:'2024',focus:['BrandRocket','PulseMind','Spoters'],link:'/#realisations',label:'Explorer les produits'},
};
function CareerVisual({id}:{id:string}){return <div className={`fg-career-visual fg-career-visual-${id}`} aria-hidden="true">{id==='evoteo'?<svg viewBox="0 0 300 128"><g fill="none" stroke="currentColor" strokeWidth="1.1"><rect x="14" y="39" width="72" height="50" rx="8"/><rect x="114" y="25" width="72" height="78" rx="8"/><rect x="214" y="39" width="72" height="50" rx="8"/><path d="M86 64h28m72 0h28M30 54h40m-40 10h26m-26 10h32M129 43h42m-42 14h42m-42 14h42m-42 14h42M231 74V60m12 14V49m12 25V55m12 19V45"/></g><g fill="currentColor"><circle cx="100" cy="64" r="3"/><circle cx="200" cy="64" r="3"/></g></svg>:id==='audemars-piguet'?<svg viewBox="0 0 300 128"><g fill="none" stroke="currentColor" strokeWidth="1.1"><rect x="22" y="15" width="256" height="98" rx="9"/><path d="M22 40h256M108 40v73M38 52h55M38 62h36M38 77h55M38 87h30M124 96h137M124 86l28-15 24 6 35-30 23 12 27-16"/><path d="M124 66h137M124 81h137" strokeDasharray="3 5" opacity=".35"/></g><g fill="currentColor"><circle cx="152" cy="71" r="3"/><circle cx="211" cy="47" r="3"/><circle cx="261" cy="43" r="3"/></g></svg>:<div className="fg-career-products">{projects.map(p=><div key={p.slug}><img src={p.logo.srcSmall} alt=""/><span>{p.name}</span></div>)}</div>}</div>}
function Journey(){return <section id="parcours" className="fg-section fg-journey-v2"><div className="fg-container"><SectionIntro num="03" label="Parcours" title="Du métier au produit." description="Trois étapes, un fil conducteur : comprendre le besoin, structurer la donnée et livrer des solutions utiles."/><div className="fg-career-track">{[...experiences].reverse().map(e=>{const c=careerStory[e.id];return <article key={e.id} className={`fg-career-card fg-career-${e.accent}`}><div className="fg-career-marker"><i/><span>{c.year}</span></div><div className="fg-career-body"><p className="fg-career-phase">{c.phase}</p><CareerVisual id={e.id}/><h3>{c.headline}</h3><div className="fg-career-company"><strong>{e.id==='entrepreneur'?'Entrepreneur':e.company}</strong><span>{e.period}</span></div><p className="fg-career-role">{e.id==='entrepreneur'?e.company:e.title+' · '+e.place}</p><p className="fg-career-summary">{e.summary}</p><div className="fg-career-focus">{c.focus.map(f=><span key={f}>{f}</span>)}</div><details><summary>Contributions et outils <span>+</span></summary><ul>{e.highlights.map(t=><li key={t}>{t}</li>)}</ul><div className="fg-tag-list">{e.tools.map(t=><span key={t}>{t}</span>)}</div>{e.links&&<div className="fg-career-proof">{e.links.map(l=><Link key={l.to} to={l.to}>{l.label} <ArrowUpRight size={13}/></Link>)}</div>}</details><Link className="fg-career-next" to={c.link}>{c.label}<ArrowRight size={16}/></Link></div></article>})}</div><Link to="/cv" className="fg-button fg-secondary fg-career-cta">Voir le parcours complet <ArrowUpRight size={16}/></Link></div></section>}
const levels:SkillLevel[]=['avance','operationnel','intermediaire'];
function LevelMark({level}:{level:SkillLevel}){const n=level==='avance'?3:level==='operationnel'?2:1;return <span className={`fg-level-mark fg-level-mark-${level}`}><span className="fg-level-segments" aria-hidden="true">{[1,2,3].map(i=><i key={i} className={i<=n?'is-filled':''}/>)}</span><strong>{levelMeta[level].label}</strong></span>}
const skillProof:Record<string,{label:string;to:string}[]>={bi:[{label:'Expériences BI',to:'/#parcours'},{label:'BI Lab',to:'/lab/bi'}],ai:[{label:'BrandRocket',to:'/projets/brandrocket'},{label:'PulseMind',to:'/projets/pulsemind'},{label:'Applied AI Lab',to:'/lab/ia'}],dev:[{label:'Réalisations',to:'/#realisations'}],product:[{label:'Parcours',to:'/#parcours'},{label:'Réalisations',to:'/#realisations'}],people:[{label:'Parcours professionnel',to:'/#parcours'},{label:'CV',to:'/cv'}]};
function Expertise(){const [selected,setSelected]=useState(skillDomains[0].id);const [filter,setFilter]=useState<SkillLevel|'all'>('all');const domain=skillDomains.find(d=>d.id===selected)??skillDomains[0];const ordered=levels.flatMap(level=>domain.skills.filter(s=>s.level===level));return <section id="expertise" className="fg-section fg-expertise-section fg-expertise-v2"><div className="fg-container"><SectionIntro num="04" label="Expertise" title="Des compétences en action." description="Des niveaux explicites, reliés à des usages concrets et à des preuves de mon parcours."/><div className="fg-level-guide">{levels.map(l=><div key={l}><LevelMark level={l}/><p>{levelMeta[l].description}</p></div>)}</div><div className="fg-expertise-layout"><div className="fg-expertise-tabs" aria-label="Domaines de compétences">{skillDomains.map((d,i)=><button type="button" key={d.id} aria-pressed={selected===d.id} onClick={()=>{setSelected(d.id);setFilter('all')}}><span>0{i+1}</span><strong>{d.title}<small>{d.skills.length} compétences</small></strong><ArrowRight size={16}/></button>)}</div><div className="fg-expertise-content"><div className="fg-skill-heading"><div><p className="fg-small-label">{domain.code}</p><h3>{domain.title}</h3><p>{domain.intent}</p></div></div><div className="fg-skill-filters" aria-label="Filtrer par niveau"><button onClick={()=>setFilter('all')} aria-pressed={filter==='all'}>Tous · {domain.skills.length}</button>{levels.map(l=><button key={l} onClick={()=>setFilter(l)} aria-pressed={filter===l}>{levelMeta[l].label} · {domain.skills.filter(s=>s.level===l).length}</button>)}</div><div className="fg-skill-grid">{ordered.filter(s=>filter==='all'||s.level===filter).map(s=><article key={s.name} className={`fg-skill-tile fg-skill-${s.level}`}><LevelMark level={s.level}/><h4>{s.name}</h4><p>{s.context}</p></article>)}</div>{!ordered.some(s=>filter==='all'||s.level===filter)&&<p className="fg-skill-empty">Aucune compétence de ce niveau dans ce domaine.</p>}<div className="fg-skill-evidence"><span>À découvrir en pratique</span>{skillProof[domain.id].map(l=><Link to={l.to} key={l.to}>{l.label} <ArrowUpRight size={13}/></Link>)}</div></div></div><p className="fg-level-note">Les trois segments représentent des catégories de maîtrise, pas un score ni un pourcentage.</p></div></section>}
function About() {
  return (
    <section id="apropos" className="fg-section fg-about-editorial" aria-labelledby="about-title">
      <div className="fg-container">
        <p className="fg-kicker"><span>05</span><i/> À propos</p>
        <div className="fg-about-editorial-grid">
          <div className="fg-about-editorial-copy">
            <h2 id="about-title">La technologie<br/><span>au service du métier.</span></h2>
            <p className="fg-about-editorial-lead">Je suis Florian, à la croisée de la Business Intelligence, de l’IA appliquée et du produit numérique.</p>
            <p className="fg-about-editorial-body">Après plusieurs années dans le décisionnel chez Evoteo et Audemars Piguet, j’ai choisi d’élargir mon terrain d’action en concevant mes propres produits. Mon fil conducteur reste le même : comprendre un besoin concret et lui apporter une solution utile.</p>
            <div className="fg-about-editorial-actions">
              <Link className="fg-about-cta fg-about-cta-primary" to="/cv"><span>Consulter mon CV</span><ArrowRight size={17} aria-hidden="true"/></Link>
              <a className="fg-about-cta fg-about-cta-secondary" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer"><span className="fg-about-linkedin" aria-hidden="true">in</span><span>LinkedIn</span><ArrowUpRight size={16} aria-hidden="true"/></a>
            </div>
          </div>
          <figure className="fg-about-editorial-portrait">
            <div className="fg-about-editorial-image"><img src="/images/florian-portrait.webp" alt="Portrait de Florian Guillot" width="478" height="493" loading="lazy"/></div>
            <figcaption><div><strong>{identity.fullName}</strong><span>BI · Applied AI · Digital Product</span></div><span className="fg-about-availability"><i/> Disponible</span></figcaption>
          </figure>
        </div>
        <div className="fg-about-editorial-principles" aria-label="Mon approche professionnelle">
          <article><span className="fg-about-principle-index">01</span><div><h3>Comprendre.</h3><p>Écouter les besoins métiers avant de choisir la solution.</p></div></article>
          <article><span className="fg-about-principle-index">02</span><div><h3>Construire.</h3><p>Apprendre, expérimenter et livrer des produits concrets.</p></div></article>
          <article><span className="fg-about-principle-index">03</span><div><h3>Transmettre.</h3><p>Rendre la donnée et les outils accessibles aux utilisateurs.</p></div></article>
        </div>
        <p className="fg-about-editorial-mobility"><MapPin size={14} aria-hidden="true"/> Mobilité : Genève · Suisse romande · Région lyonnaise</p>
      </div>
    </section>
  );
}
function Assistant() {
  return (
    <section id="assistant" className="fg-section fg-ask-section" aria-labelledby="ask-title">
      <div className="fg-container">
        <div className="fg-ask-intro">
          <p className="fg-kicker"><span>06</span><i/> Ask Florian</p>
          <h2 id="ask-title">Mon parcours, <span>à explorer.</span></h2>
          <p>Une question sur mon expérience, mes projets ou mes compétences ? Explorez mon profil en quelques échanges.</p>
        </div>
        <AssistantChat/>
      </div>
    </section>
  );
}
function Contact() {
  return (
    <section id="contact" className="fg-section fg-contact-editorial" aria-labelledby="contact-title">
      <div className="fg-container">
        <p className="fg-kicker"><span>07</span><i/> Contact</p>
        <div className="fg-contact-editorial-grid">
          <div className="fg-contact-editorial-copy">
            <h2 id="contact-title">Au plaisir<br/><span>d’échanger.</span></h2>
            <p className="fg-contact-intro">Une opportunité, un projet ou simplement une question ? Je serais ravi d’en discuter avec vous.</p>
            <div className="fg-contact-details">
              <div className="fg-contact-status"><i aria-hidden="true"/><span>Ouvert aux opportunités</span></div>
              <div className="fg-contact-mobility"><MapPin size={17} aria-hidden="true"/><div><strong>Mobilité</strong><p>Genève · Suisse romande<br/>Région lyonnaise</p></div></div>
            </div>
            <div className="fg-contact-editorial-actions">
              <Link className="fg-about-cta fg-about-cta-primary" to="/cv"><span>Consulter mon CV</span><ArrowRight size={16} aria-hidden="true"/></Link>
              <a className="fg-about-cta fg-about-cta-secondary" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer"><span className="fg-about-linkedin" aria-hidden="true">in</span><span>LinkedIn</span><ArrowUpRight size={16} aria-hidden="true"/></a>
            </div>
          </div>
          <ContactForm/>
        </div>
      </div>
    </section>
  );
}
export default function Home(){usePageMeta('',undefined);return <div className="fg-home"><Hero/><ProjectShowcase/><Labs/><Journey/><Expertise/><About/><Assistant/><Contact/></div>}
