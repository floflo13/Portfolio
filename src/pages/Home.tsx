import { ChurchDemo } from '@/folio/ChurchDemo';
import '@/folio/polish.css';
import '@/folio/immersion.css';
import '@/folio/edition.css';
import {Flow} from '@/folio/Flow';
import {Focus} from '@/folio/Details';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { contact, LINKEDIN_URL } from '@/data/profile';
import { projects } from '@/data/projects';


import { SkillOrbit, Career, Interview } from '@/folio/Story';
import { Folio, CaseLinks } from '@/folio/Folio';

import { ContactForm } from '@/components/contact/ContactForm';
import { DEFAULT_FILTERS, REGIONS, filterRows, computeKpis, byMonth, byRegion } from '@/lib/biData';
import { formatCompact, formatInt } from '@/lib/text';

const productShort:Record<string,string> = {eglise:'Le site de l’église de Lons-le-Saunier, avec son agenda et sa Bible interactive enrichie du lexique Strong.',suivi:'Un tableau de bord interactif pour analyser les présences, les parcours et la qualité des données.',brandrocket:'À partir d’un brief, BrandRocket génère un logo, une palette et un guide de marque.',pulsemind:'PulseMind écrit et produit un message audio personnalisé, livré chaque jour sur WhatsApp.',spoters:'Spoters compare les points de départ d’un groupe pour proposer un lieu de rendez-vous équitable.'};
function ProjectShowcase(){
  return <section id="realisations" className="sg-work">
    <div className="sg-heading"><span>01 / Réalisations</span><h2>Produits en ligne</h2></div>
    {projects.map((p,i)=><article id={'produit-'+p.slug} key={p.slug} className={'sg-case sg-'+p.slug}>
      <div className="sg-case-body">
        <div>
          <div className="sg-label">0{i+1} / 05 &nbsp; - &nbsp; {p.category}</div>
          <h3><Link to={'/projets/'+p.slug}>{p.name}</Link></h3>
          <p>{productShort[p.slug]}</p>
          <small>{p.role}</small><Focus slug={p.slug}/>
          <CaseLinks slug={p.slug} url={p.url}/>
        </div>
        <Link className="sg-visual" to={'/projets/'+p.slug} aria-label={'Découvrir '+p.name}><div className={'object object-'+p.slug}>
          {p.slug==='brandrocket'&&<div className="swatches">{['#371157','#7a1e8c','#db287c','#fe8fbc'].map((color,j)=><i key={color} style={{background:color}}><span>0{j+1}</span></i>)}</div>}
          <img loading="lazy" src={p.logo.src} alt={p.logo.alt}/>
          </div></Link>
      </div>
    </article>)}
  </section>
}
function BiPreview(){const [region,setRegion]=useState('all');const f=useMemo(()=>({...DEFAULT_FILTERS,region}),[region]);const rows=useMemo(()=>filterRows(f),[f]);const k=useMemo(()=>computeKpis(f).current,[f]);const trend=byMonth(rows);const regions=byRegion(rows);const max=Math.max(1,...trend.map(t=>t.revenue))*1.12;const coords=trend.map((t,i)=>`${18+i*304/Math.max(1,trend.length-1)},${110-t.revenue/max*94}`);const curve=coords.join(' ');return <div className="fg-bi-mini"><div className="fg-mini-head"><span><i/> Performance commerciale</span><select aria-label="Filtrer l’aperçu par région" value={region} onChange={e=>setRegion(e.target.value)}><option value="all">Toutes les régions</option>{REGIONS.map(r=><option key={r}>{r}</option>)}</select></div><div className="fg-mini-kpis"><div><small>Chiffre d’affaires</small><strong>{formatCompact(k.revenue)} <em>CHF</em></strong></div><div><small>Marge</small><strong>{(k.marginRate*100).toFixed(1)} %</strong></div><div><small>Commandes</small><strong>{formatInt(k.orders)}</strong></div></div><div className="fg-mini-chart"><svg viewBox="0 0 340 125" preserveAspectRatio="none" role="img" aria-label="Évolution mensuelle du chiffre d’affaires fictif"><defs><linearGradient id="fg-bi-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b6f4ce" stopOpacity=".24"/><stop offset="1" stopColor="#b6f4ce" stopOpacity="0"/></linearGradient></defs>{[20,50,80,110].map(y=><path key={y} d={`M18 ${y}H322`} stroke="#303936" strokeDasharray="3 5"/>)}{coords.length>0&&<><polygon points={`18,110 ${curve} 322,110`} fill="url(#fg-bi-fill)"/><polyline points={curve} stroke="#b6f4ce" strokeWidth="2.3" fill="none" strokeLinejoin="round" strokeLinecap="round"/></>}</svg><div className="fg-chart-axis"><span>Déc. 2025</span><span>Nov. 2026</span></div></div><div className="fg-region-bars">{regions.slice(0,4).map(r=><div key={r.key}><span>{r.key}</span><i><b style={{width:`${r.revenue/Math.max(1,regions[0]?.revenue??1)*100}%`}}/></i></div>)}</div><p className="fg-preview-caption">Données synthétiques · filtre actif</p></div>}
const steps=[{n:'01',t:'Besoin métier',d:'Collecter une demande et ses contraintes.',i:'◎'},{n:'02',t:'Traitement IA',d:'Structurer les informations en objectifs et exigences.',i:'✳'},{n:'03',t:'Validation',d:'Vérifier la cohérence et les éléments manquants.',i:'✓'},{n:'04',t:'Résultat',d:'Livrer une spécification exploitable.',i:'↗'}];
function AiPreview(){const [active,setActive]=useState(1);return <div className="fg-ai-mini"><div className="fg-mini-head"><span><i/> Workflow d’analyse</span><small>Simulation</small></div><div className="fg-flow-list">{steps.map((s,i)=><button type="button" className={active===i?'fg-flow-active':''} key={s.n} onClick={()=>setActive(i)} aria-pressed={active===i}><span className="fg-flow-icon">{s.i}</span><span><small>Étape {s.n}</small><strong>{s.t}</strong></span><span className="fg-flow-end">{active===i?'●':'›'}</span></button>)}</div><div className="fg-flow-detail"><span>Étape {steps[active].n}</span><p>{steps[active].d}</p></div></div>}
export function Labs(){
 const [mode,set]=useState(0)
 const links=['/lab/bi?demo=eglise','/lab/bi','/lab/ia']
 return <section id="lab" className="studio">
   <div><p className="sg-label">Laboratoire</p>
   <h2 className="scene-title">Démos interactives</h2>
   <div className="choices">{['Église','Ventes','IA appliquée'].map((name,i)=><button key={name} aria-pressed={mode===i} onClick={()=>set(i)}>{name}</button>)}</div>
   <p>{['J’ai conçu un tableau de bord pour suivre la fréquentation d’une église. À vous de trouver quel dimanche a réuni le plus de monde en mars.','Changez de région pour comparer le chiffre d’affaires, la marge et les commandes sur des données de démonstration.','Parcourez les étapes qui transforment une demande métier en spécification fonctionnelle.'][mode]}</p>
   {mode===0?<a className="crystal demo-launch" href="/suivi/">Ouvrir le tableau de bord</a>:<Link className="crystal" to={links[mode]}>{mode===2?'Explorer les simulations IA':'Ouvrir le tableau de bord'}</Link>}
   </div>
   <div className="demo-display"><div hidden={mode!==0}><ChurchDemo/></div><div hidden={mode!==1}><BiPreview/></div><div hidden={mode!==2}><AiPreview/></div></div>
 </section>
}

function Contact() {
  return (
    <section id="contact" className="fg-section fg-contact-editorial" aria-labelledby="contact-title">
      <div className="fg-container">
        <p className="fg-kicker"><span>05</span><i/> Contact</p>
        <div className="fg-contact-editorial-grid">
          <div className="fg-contact-editorial-copy">
            <h2 className="scene-title" id="contact-title">Contact</h2>
            <p className="fg-contact-intro">Une opportunité, un projet ou simplement une question ? Je serais ravi d’en discuter avec vous.</p>
            <div className="fg-contact-details">
              <div className="fg-contact-status"><i aria-hidden="true"/><span>Ouvert aux opportunités</span></div>
              <a className="direct-mail" href="mailto:flo.guill@gmail.com">flo.guill@gmail.com</a>
              <a className="direct-call"  href={'tel:'+contact.phone.split(' ').join('')}>{contact.phone}</a>
              <div className="fg-contact-mobility"><MapPin size={17} aria-hidden="true"/><div><strong>Adresse et mobilité</strong><p>{contact.address}<br/>Genève · Suisse romande<br/>Région lyonnaise</p></div></div>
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
export default function Home(){usePageMeta('',undefined);return <div className="fg-home folio"><Flow/><Folio/><ProjectShowcase/><SkillOrbit/><Career/><Interview/><div className="merci" aria-label="Merci !"><span>Merci !</span></div><Contact/></div>}






