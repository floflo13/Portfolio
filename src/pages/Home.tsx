import { tr } from '@/i18n';
import '@/folio/polish.css';
import '@/folio/immersion.css';
import '@/folio/edition.css';

import { JobMatchAnalyzer } from '@/components/ai/JobMatchAnalyzer';
import {SceneDepth} from '@/folio/SceneDepth';
import {Flow} from '@/folio/Flow';
import {Focus} from '@/folio/Details';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { contact, LINKEDIN_URL } from '@/data/profile';
import { projects } from '@/data/projects';


import { SkillOrbit, Career, Interview } from '@/folio/Story';
import { Folio, CaseLinks } from '@/folio/Folio';

import { ContactForm } from '@/components/contact/ContactForm';

const productShort:Record<string,string> = {eglise:'Le site de l’église de Lons-le-Saunier, avec son agenda et sa Bible interactive enrichie du lexique Strong.',suivi:'Un tableau de bord interactif pour analyser les présences, les parcours et la qualité des données.',brandrocket:'À partir d’un brief, BrandRocket génère un logo, une palette et un guide de marque.',pulsemind:'PulseMind écrit et produit un message audio personnalisé, livré chaque jour sur WhatsApp.',spoters:'Spoters compare les points de départ d’un groupe pour proposer un lieu de rendez-vous équitable.'};
function ProjectShowcase(){
  return <section className="sg-work">

    {projects.map((p,i)=><article id={'produit-'+p.slug} key={p.slug} className={'sg-case sg-'+p.slug}>
      <div className="sg-case-body">
        <div>
          <div className="sg-label">0{i+1} / 05 &nbsp; - &nbsp; {tr(p.category)}</div>
          <h3><Link to={'/projets/'+p.slug}>{tr(p.name)}</Link></h3>
          <p>{tr(productShort[p.slug])}</p>
          <small>{tr(p.role)}</small><Focus slug={p.slug}/>
          <CaseLinks slug={p.slug} url={p.url}/>
        </div>
        <Link className="sg-visual" to={'/projets/'+p.slug} aria-label={tr('Découvrir '+p.name)}><div className={'object object-'+p.slug}>
          {p.slug==='brandrocket'&&<div className="swatches">{['#371157','#7a1e8c','#db287c','#fe8fbc'].map((color,j)=><i key={color} style={{background:color}}><span>0{j+1}</span></i>)}</div>}
          <img loading="lazy" src={p.logo.src} alt={tr(p.logo.alt)}/>
          </div></Link>
      </div>
    </article>)}
  </section>
}
function Contact() {
  return (
    <section id="contact" className="fg-section fg-contact-editorial" aria-labelledby="contact-title">
      <div className="fg-container">
        <p className="fg-kicker"><span>06</span><i/> Contact</p>
        <div className="fg-contact-editorial-grid">
          <div className="fg-contact-editorial-copy">
            <h2 className="scene-title" id="contact-title">Contact</h2>
            <p className="fg-contact-intro">{tr("Une opportunité, un projet ou simplement une question ? Je serais ravi d’en discuter avec vous.")}</p>
            <div className="fg-contact-details">
              <div className="fg-contact-status"><i aria-hidden="true"/><span>{tr("Ouvert aux opportunités")}</span></div>
              <a className="direct-mail" href="mailto:flo.guill@gmail.com">flo.guill@gmail.com</a>
              <a className="direct-call"  href={'tel:'+contact.phone.split(' ').join('')}>{contact.phone}</a>
              <div className="fg-contact-mobility"><MapPin size={17} aria-hidden="true"/><div><strong>{tr("Adresse et mobilité")}</strong><p>{contact.address}<br/>{tr("Genève · Vaud")}</p></div></div>
            </div>
            <div className="fg-contact-editorial-actions">
              <Link className="fg-about-cta fg-about-cta-primary" to="/cv"><span>{tr("Consulter mon CV")}</span><ArrowRight size={16} aria-hidden="true"/></Link>
              <a className="fg-about-cta fg-about-cta-secondary" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer"><span className="fg-about-linkedin" aria-hidden="true">in</span><span>LinkedIn</span><ArrowUpRight size={16} aria-hidden="true"/></a>
            </div>
          </div>
          <ContactForm/>
        </div>
      </div>
    </section>
  );
}
export default function Home(){usePageMeta('',undefined);return <div className="fg-home folio"><SceneDepth/><Flow/><div className="opening"><Folio/>
 <div id="realisations" className="sg-heading">
   <div className="project-title"><span>{tr("01 / Réalisations")}</span>
     <h2>{tr("Produits en ligne")}<span aria-hidden="true">.</span></h2>
   </div>
 </div></div><ProjectShowcase/><SkillOrbit/><Career/><Interview/>
 <section id="compatibilite" className="offer-scene" aria-labelledby="offer-title">
   <div className="offer-grid" aria-hidden="true"/>
   <div className="offer-intro">
     <p className="sg-label">{tr("05 / Analyse d’offre")}</p>
     <h2 id="offer-title" className="scene-title">Match <br/>Studio</h2>
     <p>{tr("Votre offre correspond-elle à mon profil ? Retrouvez les compétences en commun, mes réalisations et les points à discuter en entretien.")}</p>
   </div>
   <JobMatchAnalyzer />
 </section>
 <div className="merci" aria-label={tr("Merci !")}><span>{tr("Merci !")}</span></div><Contact/></div>}






