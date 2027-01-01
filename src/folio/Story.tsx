import { tr } from '@/i18n';
import {animatePose} from './animatePose'
import {width as poseWidth,height as poseHeight} from './pose.json'
import {powerField} from './powerField'
import {useLayoutEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {ArrowUpRight,ChartNoAxesCombined,Orbit,Code2,Layers3,Users,X,Plus} from 'lucide-react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {skillDomains,levelMeta,type SkillLevel} from '@/data/skills'
import {experiences} from '@/data/profile'
import {AssistantChat} from '@/components/assistant/AssistantChat'
gsap.registerPlugin(ScrollTrigger)
const masteryBars:Record<SkillLevel,number>={avance:3,operationnel:2,intermediaire:1}
const icons=[ChartNoAxesCombined,Orbit,Code2,Layers3,Users]
const names=['BI & Data','IA appliquée','Développement','Produit','Formation']
const proof=[
 [['Suivi Église','/projets/suivi'],['BI Lab','/lab/bi'],['Parcours','/#parcours']],
 [['PulseMind','/projets/pulsemind'],['BrandRocket','/projets/brandrocket'],['Lab IA','/lab/ia']],
 [['ADD Lons','/projets/eglise'],['Spoters','/projets/spoters'],['BrandRocket','/projets/brandrocket']],
 [['Produits','/#realisations'],['Parcours','/#parcours']],
 [['Parcours','/#parcours'],['CV','/cv']]
]
export function SkillOrbit(){
 const root=useRef<HTMLElement>(null)
 const modal=useRef<HTMLDialogElement>(null)
 const [index,select]=useState(0)
 const [level,filter]=useState<SkillLevel|'all'>('all')
 const domain=skillDomains[index]
 const shown=domain.skills.filter(skill=>level==='all'||level===skill.level)
 function open(i:number){
  select(i);filter('all')
  const view=modal.current!
  if(!view.open)view.showModal()
  const nav=view.querySelector<HTMLElement>('.skill-nav')!
  const tab=nav.children[i] as HTMLElement
  nav.scrollTo({left:tab.offsetLeft+(tab.clientWidth-nav.clientWidth)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  view.querySelector('.skill-reading')?.scrollTo({top:0,behavior:'instant'})
 }
 useLayoutEffect(()=>{
   const el=root.current!,nodes=Array.from(el.querySelectorAll<HTMLElement>('.satellite'))
   const mm=gsap.matchMedia()
   mm.add({active:'(prefers-reduced-motion:no-preference)',reduced:'(prefers-reduced-motion:reduce)',desktop:'(min-width:901px)'},ctx=>{
    const still=ctx.conditions?.reduced
    const state={progress:0}
    const portrait=el.querySelector<HTMLElement>('.orbit-person')!
    const pose=still?null:animatePose(portrait)
    const desktop=!!ctx.conditions?.desktop
    const path=el.querySelector<HTMLElement>('.orbit-path')!
    let rx=path.clientWidth*.49,ry=path.clientHeight*.48
    function draw(){
      pose?.seek(state.progress)
      if(!desktop)portrait.style.setProperty('--charge',String(state.progress))
      nodes.forEach((node,i)=>{
        const a=(i/5+state.progress+.065)*Math.PI*2
        const z=Math.sin(a)
        if(desktop){
          node.style.transform='translate(-50%,-50%) translate3d('+(Math.cos(a)*rx)+'px,'+(z*ry)+'px,0) scale('+(1+.14*z)+')'
        }else{
          node.style.left=(50+Math.cos(a)*49)+'%'
          node.style.top=(50+z*48)+'%'
          node.style.transform='translate(-50%,-50%) scale('+(1+.14*z)+')'
        }
        node.style.zIndex=String(Math.round(12+z*10))
      })
    }
    if(desktop)nodes.forEach(node=>{node.style.left='50%';node.style.top='50%'})
    const resize=desktop?new ResizeObserver(([entry])=>{
      rx=entry.contentRect.width*.49
      ry=entry.contentRect.height*.48
      draw()
    }):null
    resize?.observe(path)
    draw()
    if(still)return ()=>resize?.disconnect()
    gsap.to(state,{progress:1,ease:'none',onUpdate:draw,scrollTrigger:{trigger:el,start:'top top',end:'bottom bottom',scrub:desktop ? .24 : .45}})
    const enter={trigger:el,start:'top 85%',end:'top top',scrub:.38}
    
    gsap.from('.satellite span',{y:90,opacity:0,stagger:.07,scrollTrigger:enter})
    
    
    gsap.utils.toArray<HTMLElement>('.epoch').forEach(item=>{
      const copy=item.querySelector<HTMLElement>('.epoch-copy')!
      if(desktop){
        gsap.fromTo(copy,{opacity:0,y:26},{opacity:1,y:0,ease:'sine.out',
          scrollTrigger:{trigger:item,start:'top 89%',end:'top 47%',scrub:.18}})
      }else{
        gsap.from(copy.children,{y:32,opacity:0,stagger:.09,duration:.72,ease:'power3.out',scrollTrigger:{trigger:copy,start:'top 90%',toggleActions:'play none none reverse'}})
        gsap.from(copy.querySelector('h3'),{clipPath:'inset(0 0 100% 0)',duration:.85,ease:'power3.out',scrollTrigger:{trigger:copy,start:'top 90%',toggleActions:'play none none reverse'}})
        gsap.fromTo(item.querySelector('time'),{yPercent:-35},{yPercent:42,ease:'none',scrollTrigger:{trigger:item,start:'top bottom',end:'bottom top',scrub:.4}})
      }
    })
    gsap.utils.toArray<HTMLElement>('.folio .scene-title:not(#apropos h2)').forEach(item=>{
      if(desktop && item.closest('.interview'))return
      gsap.from(item,{clipPath:'inset(0 0 100% 0)',y:40,scrollTrigger:{trigger:item,start:'top 102%',end:'top 70%',scrub:.35}})
    })
    if(!desktop)gsap.from('.interview-inner .fg-ask-section',{y:90,rotationX:7,transformPerspective:950,scrollTrigger:{trigger:'#assistant',start:'top 94%',end:'top 12%',scrub:.38}})
    if(!desktop)gsap.from('.interview-inner',{y:70,opacity:0,scrollTrigger:{trigger:'#assistant',start:'top 85%',end:'top 34%',scrub:.3}})
    gsap.from('.folio #contact',{clipPath:'inset(0 7% 0 7% round 64px)',scrollTrigger:{trigger:'#contact',start:'top bottom',end:'top 30%',scrub:.3}})
    const stopEnergy=powerField(el,()=>state.progress,desktop)
    return ()=>{resize?.disconnect();stopEnergy();pose?.dispose()}
   })
   return ()=>mm.revert()
 },[])
 return <section id="expertise" className="skill-theatre" ref={root}>
  <div className="orbit-stage">
   <div className="orbit-halo"/>
   <div className="orbit-name" aria-hidden><span>{tr("EXPERTISE")}</span></div>
   <div className="orbit-person"><canvas className="plasma" width="240" height="280" aria-hidden/><canvas className="discharge" width="1080" height="1260" aria-hidden/><canvas className="stance" width={poseWidth} height={poseHeight} aria-hidden/><img width="887" height="1774" loading="lazy" src="/images/florian-studio.png" alt={tr("Portrait en pied de Florian, composé avec l’IA")}/></div>
   <div className="orbit-path">
    {names.map((label,i)=>{const Icon=icons[i];return <button key={label} onClick={()=>open(i)} className="satellite"><span className="crystal"><Icon size={20}/>{tr(label)}<Plus size={14}/></span></button>})}
   </div>
   <div className="orbit-caption"><h2>{tr("Mes expertises")}</h2><button className="crystal" onClick={()=>open(0)}>{tr("Explorer les compétences ")}<ArrowUpRight size={16}/></button></div>
  </div>
  <dialog ref={modal} className="skills-sheet immersion" aria-labelledby="domain-title" onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
   <div className="skill-world">
    <div className="sheet-head"><span>{tr("Expertises   /   0")}{tr(index+1)}{tr(" sur 05")}</span><button aria-label={tr("Fermer")} onClick={()=>modal.current?.close()}><X/></button></div>
    <nav className="skill-nav" aria-label={tr("Domaines de compétences")}>{names.map((n,i)=>{const Icon=icons[i];return <button key={n} aria-pressed={i===index} onClick={()=>open(i)}><Icon size={17}/>{tr(n)}</button>})}</nav>
    <div className="skill-reading" tabIndex={0}>
    <div key={index} className="domain-intro">
    <h3 id="domain-title">{tr(domain.title)}</h3><p>{tr(domain.intent)}</p></div>
    <div className="choices">{(['all','avance','operationnel','intermediaire'] as const).map(l=><button key={l} aria-pressed={level===l} onClick={()=>filter(l)}>{tr(l==='all'?'Tous':levelMeta[l].label)}</button>)}</div>
    {level!=='all'&&<p>{tr(levelMeta[level].description)}</p>}
    <div className="skill-grid" key={index+level}>{shown.map((s,i)=><div key={s.name} className="proof" style={{animationDelay:Math.min(i,8)*38+'ms'}}><strong>{tr(s.name)}</strong><small className="mastery">{tr(levelMeta[s.level].label)}
      <span aria-hidden="true">{Array.from({length:masteryBars[s.level]},(_,j)=><i key={j}/>)}</span>
    </small><p>{tr(s.context)}</p></div>)}</div>
    {!shown.length&&<p>{tr("Aucune compétence à ce niveau dans ce domaine.")}</p>}
    <div className="actions">{proof[index].map(([label,url])=><Link key={url} onClick={()=>modal.current?.close()} to={url}>{tr(label)}<ArrowUpRight size={15}/></Link>)}</div>
    </div>
   </div>
  </dialog>
 </section>
}

const stages=[
 ['Evoteo','Du besoin au tableau de bord','J’ai accompagné les équipes de la définition des indicateurs à la prise en main de leurs rapports Power BI.'],
 ['Audemars Piguet','Cinq métiers, une même exigence','Retail, SAV, supply chain, finance et RH. Pendant trois ans et neuf mois, j’ai construit et maintenu les modèles et les rapports utilisés par ces équipes.'],
 ['Entrepreneuriat','De l’analyse au produit','J’ai cofondé BrandRocket et PulseMind, et créé Spoters. Je travaille sur toute la chaîne, du besoin utilisateur aux intégrations et à la mise en ligne.']
]
function Contributions({entry}:{entry:typeof experiences[number]}){
 const [expanded,toggle]=useState(false)
 const id='outils-'+entry.id
 return <div className="credits">
  <button type="button" onClick={()=>toggle(!expanded)} aria-expanded={expanded} aria-controls={id}>{tr("Contributions et outils ")}<Plus size={19}/></button>
  <div id={id} className="credits-fold" aria-hidden={!expanded}>
   <div><ul>{entry.highlights.map(h=><li key={h}>{tr(h)}</li>)}</ul>
   <div className="tool-list">{entry.tools.map(t=><span key={t}>{tr(t)}</span>)}</div></div>
  </div>
 </div>
}
export function Career(){
 return <section id="parcours" className="history">
  <div id="apropos" className="project-title"><span>{tr("03 / Parcours")}</span><h2 className="scene-title">{tr("Expérience")}<span aria-hidden="true">.</span></h2></div>
  {[...experiences].reverse().map((e,i)=><article className="epoch" key={e.id}>
   <time dateTime={e.start}>{tr(e.start.slice(0,4))}</time>
   <div className="epoch-copy"><div className="sg-label">{tr(e.period)}</div><h3>{tr(stages[i][0])}</h3><p>{tr(e.title)} · {tr(e.place)}</p>
    <div className="career-story"><h4>{tr(stages[i][1])}</h4><p>{tr(stages[i][2])}</p></div>
    <Contributions entry={e}/>
    <div className="actions"><Link to={i===2?'/#realisations':'/lab/bi'}>{tr(i===2?'Voir les produits':'Tester le BI Lab')}<ArrowUpRight size={15}/></Link><Link to="/cv">{tr("CV complet ")}<ArrowUpRight size={15}/></Link></div>
   </div>
  </article>)}
 </section>
}

export function Interview(){
 return <section id="assistant" className="interview">
 <div className="question-pin">
   <div className="question-cover" aria-hidden="true">
     <canvas className="question-dust"/>
     <div className="question-word">Quest<span className="question-i">ı<span className="question-dot"/></span>ons</div>
   </div>
   <div className="interview-inner">
 <div><p className="sg-label">{tr("04 / Profil")}</p><h2 className="scene-title">{tr("Questions sur mon profil")}</h2>
 <p>{tr("Interrogez mon portfolio sur mes expériences, mes compétences ou mes choix techniques.")}</p>
 <Link to="/#compatibilite" className="crystal">{tr("Tester Match Studio ")}<ArrowUpRight size={17}/></Link></div>
 <div className="fg-ask-section"><AssistantChat/></div>
   </div>
 </div>
 <div className="question-runway" aria-hidden="true"/>
 </section>
}

