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
   mm.add({active:'(prefers-reduced-motion:no-preference)',reduced:'(prefers-reduced-motion:reduce)'},ctx=>{
    const still=ctx.conditions?.reduced
    const state={progress:0}
    const portrait=el.querySelector<HTMLElement>('.orbit-person')!
    const pose=still?null:animatePose(portrait)
    function draw(){
      pose?.seek(state.progress)
      portrait.style.setProperty('--charge',String(state.progress))
      nodes.forEach((node,i)=>{
        const a=(i/5+state.progress+.065)*Math.PI*2
        const z=Math.sin(a)
        node.style.left=(50+Math.cos(a)*49)+'%'
        node.style.top=(50+z*48)+'%'
        node.style.zIndex=String(Math.round(12+z*10))
        node.style.transform='translate(-50%,-50%) scale('+(1+.14*z)+')'
      })
    }
    draw()
    if(still)return
    gsap.to(state,{progress:1,ease:'none',onUpdate:draw,scrollTrigger:{trigger:el,start:'top top',end:'bottom bottom',scrub:.45}})
    const enter={trigger:el,start:'top 85%',end:'top top',scrub:.38}
    
    gsap.from('.satellite span',{y:90,opacity:0,stagger:.07,scrollTrigger:enter})
    
    
    gsap.utils.toArray<HTMLElement>('.epoch').forEach(item=>{
      const copy=item.querySelector<HTMLElement>('.epoch-copy')!
      gsap.from(copy.children,{y:32,opacity:0,stagger:.09,duration:.72,ease:'power3.out',scrollTrigger:{trigger:copy,start:'top 90%',toggleActions:'play none none reverse'}})
      gsap.from(copy.querySelector('h3'),{clipPath:'inset(0 0 100% 0)',duration:.85,ease:'power3.out',scrollTrigger:{trigger:copy,start:'top 90%',toggleActions:'play none none reverse'}})
      gsap.fromTo(item.querySelector('time'),{yPercent:-35},{yPercent:42,ease:'none',scrollTrigger:{trigger:item,start:'top bottom',end:'bottom top',scrub:.4}})
    })
    gsap.utils.toArray<HTMLElement>('.folio .scene-title').forEach(item=>{
      gsap.from(item,{clipPath:'inset(0 0 100% 0)',y:40,scrollTrigger:{trigger:item,start:'top 102%',end:'top 70%',scrub:.35}})
    })
    gsap.from('.interview-inner .fg-ask-section',{y:90,rotationX:7,transformPerspective:950,scrollTrigger:{trigger:'#assistant',start:'top 94%',end:'top 12%',scrub:.38}})
    gsap.from('.interview-inner',{y:70,opacity:0,scrollTrigger:{trigger:'#assistant',start:'top 85%',end:'top 34%',scrub:.3}})
    gsap.from('.folio #contact',{clipPath:'inset(0 7% 0 7% round 64px)',scrollTrigger:{trigger:'#contact',start:'top bottom',end:'top 30%',scrub:.3}})
    const stopEnergy=powerField(el,()=>state.progress)
    return ()=>{stopEnergy();pose?.dispose()}
   })
   return ()=>mm.revert()
 },[])
 return <section id="expertise" className="skill-theatre" ref={root}>
  <div className="orbit-stage">
   <div className="orbit-halo"/>
   <div className="orbit-name" aria-hidden>EXPERTISE</div>
   <div className="orbit-person"><canvas className="plasma" width="240" height="280" aria-hidden/><canvas className="discharge" width="1080" height="1260" aria-hidden/><canvas className="stance" width={poseWidth} height={poseHeight} aria-hidden/><img width="887" height="1774" loading="lazy" src="/images/florian-studio.png" alt="Portrait en pied de Florian, composé avec l’IA"/></div>
   <div className="orbit-path">
    {names.map((label,i)=>{const Icon=icons[i];return <button key={label} onClick={()=>open(i)} className="satellite"><span className="crystal"><Icon size={20}/>{label}<Plus size={14}/></span></button>})}
   </div>
   <div className="orbit-caption"><h2>Mes expertises</h2><button className="crystal" onClick={()=>open(0)}>Explorer les compétences <ArrowUpRight size={16}/></button></div>
  </div>
  <dialog ref={modal} className="skills-sheet immersion" aria-labelledby="domain-title" onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
   <div className="skill-world">
    <div className="sheet-head"><span>Expertises &nbsp; / &nbsp; 0{index+1} sur 05</span><button aria-label="Fermer" onClick={()=>modal.current?.close()}><X/></button></div>
    <nav className="skill-nav" aria-label="Domaines de compétences">{names.map((n,i)=>{const Icon=icons[i];return <button key={n} aria-pressed={i===index} onClick={()=>open(i)}><Icon size={17}/>{n}</button>})}</nav>
    <div className="skill-reading" tabIndex={0}>
    <div key={index} className="domain-intro">
    <h3 id="domain-title">{domain.title}</h3><p>{domain.intent}</p></div>
    <div className="choices">{(['all','avance','operationnel','intermediaire'] as const).map(l=><button key={l} aria-pressed={level===l} onClick={()=>filter(l)}>{l==='all'?'Tous':levelMeta[l].label}</button>)}</div>
    {level!=='all'&&<p>{levelMeta[level].description}</p>}
    <div className="skill-grid" key={index+level}>{shown.map((s,i)=><div key={s.name} className="proof" style={{animationDelay:Math.min(i,8)*38+'ms'}}><strong>{s.name}</strong><small>{levelMeta[s.level].label}</small><p>{s.context}</p></div>)}</div>
    {!shown.length&&<p>Aucune compétence à ce niveau dans ce domaine.</p>}
    <div className="actions">{proof[index].map(([label,url])=><Link key={url} onClick={()=>modal.current?.close()} to={url}>{label}<ArrowUpRight size={15}/></Link>)}</div>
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
  <button type="button" onClick={()=>toggle(!expanded)} aria-expanded={expanded} aria-controls={id}>Contributions et outils <Plus size={19}/></button>
  <div id={id} className="credits-fold" aria-hidden={!expanded}>
   <div><ul>{entry.highlights.map(h=><li key={h}>{h}</li>)}</ul>
   <div className="tool-list">{entry.tools.map(t=><span key={t}>{t}</span>)}</div></div>
  </div>
 </div>
}
export function Career(){
 return <section id="parcours" className="history">
  <div id="apropos"><p className="sg-label">03 / Parcours</p><h2 className="scene-title">Expérience</h2></div>
  {[...experiences].reverse().map((e,i)=><article className="epoch" key={e.id}>
   <time dateTime={e.start}>{e.start.slice(0,4)}</time>
   <div className="epoch-copy"><div className="sg-label">{e.period}</div><h3>{stages[i][0]}</h3><p>{e.title} · {e.place}</p>
    <div className="career-story"><h4>{stages[i][1]}</h4><p>{stages[i][2]}</p></div>
    <Contributions entry={e}/>
    <div className="actions"><Link to={i===2?'/#realisations':'/lab/bi'}>{i===2?'Voir les produits':'Tester le BI Lab'}<ArrowUpRight size={15}/></Link><Link to="/cv">CV complet <ArrowUpRight size={15}/></Link></div>
   </div>
  </article>)}
 </section>
}

export function Interview(){
 return <section id="assistant" className="interview"><div className="interview-inner">
 <div><p className="sg-label">04 / Assistant</p><h2 className="scene-title">Questions sur mon profil</h2>
 <p>Interrogez mon portfolio sur mes expériences, mes compétences ou mes choix techniques.</p>
 <Link to="/lab/ia#compatibilite" className="crystal">Comparer avec une offre <ArrowUpRight size={17}/></Link></div>
 <div className="fg-ask-section"><AssistantChat/></div>
 </div></section>
}

