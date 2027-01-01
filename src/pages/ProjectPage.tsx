import { tr } from '@/i18n';
import '@/folio/polish.css'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { getProject, projects, type Project } from '@/data/projects';
import { ArchitectureDiagram } from '@/components/cases/ArchitectureDiagram';
import { ProductArt } from '@/components/cases/ProductArt';
import { ButtonLink } from '@/components/ui/Button';
import NotFound from '@/pages/NotFound';

gsap.registerPlugin(ScrollTrigger)
function CaseJourney({project}:{project:Project}) {
  const [active,setActive]=useState(0);
  const current=project.journey[active];
  const steps=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const row=steps.current!
    const chosen=row.children[active] as HTMLElement
    if(row.scrollWidth>row.clientWidth)row.scrollTo({left:chosen.offsetLeft-(row.clientWidth-chosen.offsetWidth)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  },[active])
  return <section id="case-journey" className="fg-case-section"><div className="fg-case-section-head"><div><p className="fg-case-eyebrow">{tr("02 / Expérience utilisateur")}</p><h2>{tr("Du premier clic au résultat.")}</h2></div><p>{tr("Explorez chaque étape du parcours fonctionnel.")}</p></div><div className="fg-case-journey"><div ref={steps} className="fg-case-steps" aria-label={tr("Étapes du parcours")}>{project.journey.map((step,i)=><button key={step.step} type="button" onClick={()=>setActive(i)} aria-pressed={i===active}><span className="fg-step-num">{tr(String(i+1).padStart(2,'0'))}</span><strong>{tr(step.step)}</strong><ArrowRight size={14}/></button>)}</div><div className="fg-step-detail" aria-live="polite"><div className="fg-step-detail-meta"><span>{tr("Étape ")}{tr(active+1)} / {tr(project.journey.length)}</span><div className="fg-step-progress" aria-hidden>{project.journey.map((_,i)=><i key={i} className={i<=active?'is-filled':''}/>)}</div></div><div key={active} className="fg-step-detail-main"><span className="fg-step-watermark" aria-hidden>{tr(String(active+1).padStart(2,'0'))}</span><h3>{tr(current.step)}</h3><p>{tr(current.text)}</p></div><div className="fg-step-navigation"><button type="button" disabled={active===0} onClick={()=>setActive(i=>i-1)} aria-label={tr("Étape précédente")}><ArrowLeft size={17}/></button><button type="button" disabled={active===project.journey.length-1} onClick={()=>setActive(i=>i+1)}>{tr("Étape suivante ")}<ArrowRight size={17}/></button></div></div></div></section>;
}
function CaseBody({p}:{p:Project}) {
  return <div className="fg-case-body" style={{'--case-accent':p.theme.accent,'--case-soft':p.theme.accentSoft,'--case-surface':p.theme.surface} as CSSProperties}>
    <div className="shell fg-case-shell">
      <nav className="fg-case-subnav" aria-label={tr("Dans cette étude de cas")}><span>{tr("Dans cette étude")}</span>{[{id:'case-concept',label:'Concept'},{id:'case-journey',label:'Parcours'},{id:'case-features',label:'Fonctionnalités'},{id:'case-role',label:'Mon rôle'},{id:'case-architecture',label:'Architecture'},{id:'case-learnings',label:'Enseignements'}].map(l=><a href={'#'+l.id} key={l.id} onClick={e=>{e.preventDefault();document.getElementById(l.id)?.scrollIntoView({block:'start'});}}>{tr(l.label)}</a>)}</nav>
      <section id="case-concept" className="fg-case-section fg-case-concept"><div className="fg-case-section-head"><div><p className="fg-case-eyebrow">{tr("01 / Concept")}</p><h2>{tr({brandrocket:'Comment passer d’un brief à une marque ?',pulsemind:'Comment personnaliser un message audio chaque matin ?',spoters:'Où se retrouver quand chacun part d’un lieu différent ?',eglise:'Que cherche un visiteur avant de venir ?',suivi:'La fréquentation baisse-t-elle vraiment ?'}[p.slug])}</h2></div></div><div className="fg-case-concept-grid"><article><span className="fg-case-overline"><i/>{tr(" Le point de départ")}</span><p>{tr(p.problem)}</p>{p.audience&&<div className="fg-case-audience"><span>{tr("Pour qui ?")}</span><strong>{tr(p.audience)}</strong></div>}</article><article className="fg-case-solution"><span className="fg-case-overline"><i/>{tr(" La réponse produit")}</span><p>{tr(p.solution)}</p><div className="fg-case-connector" aria-label={tr("Principales étapes")}>{[p.journey[0],p.journey[Math.floor(p.journey.length/2)],p.journey[p.journey.length-1]].map((j,i)=><div key={j.step}>{i>0&&<ArrowRight size={14}/>}<span>{tr(j.step)}</span></div>)}</div></article></div></section>
      <CaseJourney key={p.slug} project={p}/>
      <section id="case-features" className="fg-case-section"><div className="fg-case-section-head"><div><p className="fg-case-eyebrow">{tr("03 / Fonctionnalités")}</p><h2>{tr("Fonctionnalités clés")}</h2></div></div><div className="fg-case-features">{p.features.map((f,i)=><article key={f.title}><div className="fg-case-feature-top"><span className="fg-feature-icon" aria-hidden><FeatureGlyph index={i}/></span><span>{tr(String(i+1).padStart(2,'0'))}</span></div><h3>{tr(f.title)}</h3><p>{tr(f.text)}</p></article>)}</div></section>
      <section id="case-role" className="fg-case-section"><div className="fg-case-section-head"><div><p className="fg-case-eyebrow">{tr("04 / Contribution")}</p><h2>{tr("Mon rôle")}</h2></div></div><div className="fg-case-role-grid"><article className="fg-case-role-main"><span className="fg-case-overline">{tr(p.role)}</span><ul>{p.roleDetails.map((r,i)=><li key={r}><span>{tr(String(i+1).padStart(2,'0'))}</span><p>{tr(r)}</p></li>)}</ul></article><div><article className="fg-case-approach"><h3>{tr("Choix de conception")}</h3>{p.approach.map(a=><p key={a}>{tr(a)}</p>)}</article><div className="fg-case-stack"><h3>{tr("Technologies mobilisées")}</h3>{p.stack.map(s=><div key={s.group}><span>{tr(s.group)}</span><div>{s.items.map(item=><b key={item}>{tr(item)}</b>)}</div></div>)}</div></div></div></section>
      <section id="case-architecture" className="fg-case-section"><div className="fg-case-section-head"><div><p className="fg-case-eyebrow">{tr("05 / Architecture")}</p><h2>{tr("Architecture du projet")}</h2></div><p>{tr("Un schéma fonctionnel, du point d’entrée au service rendu.")}</p></div><div className="fg-case-architecture"><ArchitectureDiagram project={p}/></div></section>
      <section id="case-learnings" className="fg-case-section"><div className="fg-case-section-head"><div><p className="fg-case-eyebrow">{tr("06 / Enseignements")}</p><h2>{tr("Ce que j’en retiens.")}</h2></div></div><div className="fg-case-learnings">{p.learnings.map((l,i)=><article key={l}><span>{tr(String(i+1).padStart(2,'0'))}</span><p>{tr(l)}</p></article>)}</div></section>
    </div>
  </div>;
}
function FeatureGlyph({index}:{index:number}){return <svg viewBox="0 0 32 32" width="27" height="27" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{index%6===0?<><rect x="5" y="4" width="22" height="24" rx="4"/><path d="M10 11h12M10 16h12M10 21h7"/></>:index%6===1?<><path d="m16 3 3.2 9.8L29 16l-9.8 3.2L16 29l-3.2-9.8L3 16l9.8-3.2z"/></>:index%6===2?<><path d="M26 13a10 10 0 1 0-3 10m3-17v7h-7"/><path d="m12 16 3 3 6-7"/></>:index%6===3?<><rect x="5" y="5" width="22" height="22" rx="4"/><path d="M16 8v14m-5-5 5 5 5-5"/></>:index%6===4?<><rect x="3" y="6" width="26" height="20" rx="4"/><path d="M3 12h26M10 19h12"/></>:<><circle cx="16" cy="16" r="11"/><path d="m10 16 4 4 8-8"/></>}</svg>}
export default function ProjectPage() {
  const { slug } = useParams();
  const project = getProject(slug);
  if (!project) return <NotFound />;
  return <ProjectView key={project.slug} slug={project.slug} />;
}

function ProjectView({ slug }: { slug: string }) {
  const p = getProject(slug)!;
  usePageMeta(`${p.name} - Étude de cas`, `${p.tagline} Étude de cas complète : problème, solution, rôle, architecture et enseignements.`);

  const idx = projects.findIndex((x) => x.slug === slug);
  const next = projects[(idx + 1) % projects.length];
  const t = p.theme;
  const root=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const mm=gsap.matchMedia()
    mm.add({motion:'(prefers-reduced-motion:no-preference)',desktop:'(min-width:901px)'},ctx=>{
      if(!ctx.conditions?.motion)return
      const el=root.current!
      // Show the next product in close-up before the full card settles in place.
      const nextLink=el.querySelector<HTMLElement>('.fg-case-next-wrap .shell>a')
      if(nextLink && ctx.conditions.desktop){
        gsap.timeline({defaults:{ease:'sine.out'},scrollTrigger:{
          trigger:nextLink,start:'top bottom',end:'center 62%',scrub:.24
        }})
          .fromTo(nextLink.querySelector('.next-mark'),{scale:2.15,xPercent:-60,rotation:7},{scale:1,xPercent:0,rotation:0,duration:1},0)
          .fromTo(nextLink.querySelector('div'),{opacity:0,y:26},{opacity:1,y:0,duration:.75},.25)
      }
      const art=el.querySelector('.fg-case-art')!
      const scroll={trigger:el.querySelector('.fg-case-hero'),start:'top top',end:'bottom top',scrub:.38}
      gsap.to(art,{yPercent:24,rotate:4,scale:1.09,ease:'none',scrollTrigger:scroll})
      gsap.to(el.querySelector('.case-orbits'),{rotate:70,yPercent:20,ease:'none',scrollTrigger:scroll})
      gsap.to(el.querySelector('.case-rail'),{scaleX:1,ease:'none',scrollTrigger:{trigger:el,start:'top top',end:'bottom bottom',scrub:true}})
      gsap.from(el.querySelectorAll('.fg-case-hero h1,.fg-case-hero h1~p,.case-buttons,.case-metrics>div'),{opacity:0,y:24,duration:.72,stagger:.07,ease:'power3.out'})
      const nav=el.querySelectorAll('.fg-case-subnav a')
      el.querySelectorAll<HTMLElement>('.fg-case-section').forEach((section,i)=>{
        const setCurrent=()=>{
          nav.forEach((a,n)=>a.classList.toggle('chapter-active',n===i))
          const link=nav[i] as HTMLElement
          const bar=link.parentElement!
          if(bar.scrollWidth>bar.clientWidth)bar.scrollTo({left:link.offsetLeft-(bar.clientWidth-link.offsetWidth)/2,behavior:'smooth'})
        }
        ScrollTrigger.create({trigger:section,start:'top 42%',end:'bottom 42%',onEnter:setCurrent,onEnterBack:setCurrent})
        gsap.fromTo(section.querySelector('.fg-case-eyebrow'),{x:-25},{x:0,ease:'none',scrollTrigger:{trigger:section,start:'top bottom',end:'top 35%',scrub:.4}})

        const items=section.querySelectorAll('.fg-case-section-head, .fg-case-features article, .fg-architecture-node, .fg-case-learnings>*, .fg-case-journey, .fg-case-role-main, .fg-case-concept-grid>*')
        items.forEach((item,n)=>gsap.from(item,{y:28+n%3*12,opacity:0,duration:.74,delay:n%3*.065,ease:'power3.out',scrollTrigger:{trigger:item,start:'top 96%',toggleActions:'play none none reverse'}}))
      })
    })
    return ()=>mm.revert()
  },[slug])

  return (
    <div ref={root} style={{ color:t.ink,'--hue':t.accent } as CSSProperties} className="fg-case-page">
      <div className="case-rail" aria-hidden/>
      {/* Themed hero */}
      <header className="fg-case-hero relative overflow-hidden pb-16 pt-32 md:pt-40" style={{ background: `linear-gradient(160deg, ${t.from} 0%, ${t.surface} 65%)` }}>
        <div className="case-orbits" aria-hidden><i/><i/><i/></div>
        <div className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full blur-3xl" style={{ background: `${t.accent}26` }} aria-hidden />
        <div className="shell relative">
          <Link to={'/#produit-'+slug} className="meta inline-flex items-center gap-2 transition-opacity hover:opacity-70" style={{ color: t.ink }}>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />{tr(" Retour à ")}{tr(p.name)}
          </Link>
          <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="meta" style={{ color: t.accent }}>{tr("Projet ")}{tr(p.index)} - {tr(p.category)}
              </p>
              <h1 className="display mt-4 text-[clamp(2.6rem,6.5vw,5rem)] leading-[0.98]" style={{ color: t.ink }}>
                {tr(p.name)}
              </h1>
              <p className="mt-4 display text-2xl italic" style={{ color: t.accentSoft }}>
                {tr(p.tagline)}
              </p>
              <p className="mt-6 max-w-xl text-lg leading-relaxed" style={{ color: `${t.ink}CC` }}>
                {tr(p.pitch)}
              </p>
              <div className="case-buttons mt-8 flex flex-wrap gap-3">
                <a
                  href={p.url}
                  target={slug==='suivi'?undefined:'_blank'}
                  rel="noopener noreferrer"
                  className={slug==='suivi'?'demo-launch':'inline-flex min-h-[44px] items-center gap-2 rounded-lg px-6 text-sm font-medium transition-transform hover:scale-[1.02]'}
                  style={{ background: t.accent, color: t.surface }}
                >
                  {tr(slug==='suivi'?'Ouvrir le tableau de bord':'Visiter le site')} <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
                {slug==='eglise'&&<a className="demo-launch bible-launch" href={p.url+'bible/'} target="_blank" rel="noopener noreferrer"><BookOpen size={18} aria-hidden/>{tr("Explorer la Bible")}</a>}
                <span className="inline-flex min-h-[44px] items-center rounded-lg border px-5 text-sm" style={{ borderColor: `${t.ink}33`, color: t.ink }}>
                  {tr(p.role)}
                </span>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="fg-case-art"><ProductArt project={p}/></div>
            </div>
          </div>
          <dl className="case-metrics mt-14 grid gap-4">
            {p.facts.map((f) => (
              <div key={f.label} className="rounded-xl border px-4 py-3" style={{ borderColor: `${t.ink}1F`, background: 'rgba(0,0,0,0.18)' }}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: `${t.ink}99` }}>
                  {tr(f.label)}
                </dt>
                <dd className="mt-1 text-lg font-medium" style={{ color: t.ink }}>
                  {tr(f.value)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <CaseBody p={p}/>
      <div style={{ background: '#0c1015' }} className="fg-case-next-wrap">
        <section className="shell pb-24 md:pb-32">
          <Link
            to={`/projets/${next.slug}`}
            className="group flex items-center justify-between gap-6 rounded-2xl border p-8 transition-transform hover:scale-[1.01] md:p-10"
            style={{ borderColor: `${t.ink}1F`, background: `linear-gradient(135deg, ${next.theme.from}, ${next.theme.surface})` }}
          >
            <div>
              <p className="meta" style={{ color: next.theme.accent }}>{tr("Projet suivant")}</p>
              <p className="display mt-3 text-3xl md:text-4xl" style={{ color: next.theme.ink }}>
                {tr(next.name)}
              </p>
              <p className="mt-2 text-sm opacity-70" style={{ color: next.theme.ink }}>
                {tr(next.tagline)}
              </p>
            </div>
            <img className="next-mark" src={next.logo.src} alt={tr("")} loading="lazy"/>
          </Link>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink to={'/#produit-'+slug} variant="secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden />{tr(" Retour à ")}{tr(p.name)}
            </ButtonLink>
            <ButtonLink to="/#contact" variant="secondary">{tr("Discuter d'un projet similaire")}</ButtonLink>
          </div>
        </section>
      </div>
    </div>
  );
}
