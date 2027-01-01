import { tr } from '@/i18n';
import { useLayoutEffect,useRef,useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown,ArrowUpRight,Hand,MapPin } from 'lucide-react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {LINKEDIN_URL} from '@/data/profile'
gsap.registerPlugin(ScrollTrigger)

function Badge(){
 const card=useRef<HTMLButtonElement>(null)
 const [back,flip]=useState(false)
 useLayoutEffect(()=>{
  const el=card.current!, box=el.parentElement!
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let start=0,base=0,drag=false,moved=false,theta=-17,v=0,t=performance.now(),frame=0
  function loop(now:number){
    const dt=Math.max(.001,Math.min(.032,(now-t)/1000))
    t=now
    if(!drag){
     v+=(-56*(theta+8)-5*v)*dt
     theta+=v*dt
    }
    if(reduce.matches)theta=-8
    box.style.setProperty('--tilt',theta+'deg')
    if(!drag && (Math.abs(v)>.025||Math.abs(theta+8)>.005))frame=requestAnimationFrame(loop)
    else frame=0
  }
  function down(e:PointerEvent){
   if(e.button!==0)return
   if(frame){cancelAnimationFrame(frame);frame=0}
   moved=false;drag=true;start=e.clientX;base=theta;v=0
   el.setPointerCapture(e.pointerId)
  }
  function move(e:PointerEvent){
    const r=el.getBoundingClientRect()
    if(drag){
     const d=e.clientX-start
     moved ||= Math.abs(d)>4
     theta=Math.max(-22,Math.min(24,base-d*48/r.width))
     loop(performance.now())
    }
    if(!reduce.matches){
     el.style.setProperty('--rx',((.5-(e.clientY-r.top)/r.height)*18)+'deg')
     el.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*27)+'deg')
     el.style.setProperty('--shine',((e.clientX-r.left)/r.width*100)+'%')
    }
  }
  function release(){
    if(drag){drag=false;if(!frame)frame=requestAnimationFrame(loop)}
    el.style.removeProperty('--rx');el.style.removeProperty('--ry')
  }
  function click(e:MouseEvent){
    if(!moved||!e.detail)flip(b=>!b)
    moved=false
  }
  el.addEventListener('pointerdown',down)
  el.addEventListener('pointermove',move)
  el.addEventListener('lostpointercapture',release)
  el.addEventListener('pointerleave',release)
  el.addEventListener('click',click)
  frame=requestAnimationFrame(loop)
  return ()=>{
    cancelAnimationFrame(frame)
    el.removeEventListener('pointerdown',down)
    el.removeEventListener('pointermove',move)
    el.removeEventListener('lostpointercapture',release)
    el.removeEventListener('pointerleave',release)
    el.removeEventListener('click',click)
  }
 },[])
 return <div className="pass-zone">
  <div className="pendulum">
   <div className="strap">{tr("FG   ✳   FLORIAN GUILLOT   ✳   FG")}</div>
   <div className="buckle"/><div className="clasp"/>
   <button ref={card} className="pass" aria-label={tr("Retourner mon badge")} aria-pressed={back}>
    <span className="pass-side front">
      <span className="pass-title">{tr("Florian Guillot")}<span>✳</span></span>
      <span className="pass-row">{tr("BUSINESS INTELLIGENCE ")}<span>{tr("DATA / IA")}</span></span>
      <span className="id-photo"><img draggable="false" alt={tr("Florian Guillot")} src="/images/florian-portrait.webp"/>
        <span className="badge-open">{tr("Ouvert aux opportunités")}</span>
      </span>
      <span className="pass-row barcode"><i/>{tr("FG - 017")}</span>
    </span>
    <span className="pass-side reverse"><b>✳</b><strong>{tr("De la donnée")}<br/>{tr("au produit.")}</strong><span>Power BI · DAX<br/>Query · SSAS<br/>{tr("IA appliquée · SaaS")}</span><span className="pass-row barcode"><i/>{tr("FG - 017")}</span></span>
   </button>
  </div>
  <div className="pass-hint"><Hand size={14}/>{tr(" Glissez ou cliquez")}</div>
 </div>
}

export function Folio(){
 const hero=useRef<HTMLElement>(null)
 useLayoutEffect(()=>{
   const root=hero.current!, home=root.closest('.folio')!
   const mm=gsap.matchMedia()
   mm.add('(prefers-reduced-motion: no-preference)',()=>{
    gsap.from('.masthead > span, .intro-copy > div',{opacity:0,y:22,stagger:.08,duration:.85,ease:'power3.out'})
    // The title, badge and light share one reversible timeline.
    const transition=gsap.timeline({defaults:{ease:'sine.inOut'},scrollTrigger:{
      trigger:'.sg-heading',start:'top bottom',end:'top top',scrub:.32
    }})
    transition
      .to('.intro-foot',{autoAlpha:0,duration:.19},0)
      .to('.intro-copy',{autoAlpha:0,yPercent:-14,force3D:true,duration:.53},.015)
      .to('.pass-zone',{autoAlpha:0,yPercent:-30,force3D:true,duration:.57},.06)
      .to('.silk-drift',{xPercent:-9,yPercent:-10,force3D:true,duration:1},0)
      .to('.silk',{opacity:0,duration:.4},.6)
      .fromTo('.opening .project-title',{yPercent:16,opacity:0},{yPercent:0,opacity:1,duration:.44},.28)
    const hover=gsap.quickTo('.silk-drift','x',{duration:1.1,ease:'power3.out'})
    const follow=(e:PointerEvent)=>hover(24*(e.clientX/innerWidth-.5))
    root.addEventListener('pointermove',follow)
    gsap.utils.toArray<HTMLElement>('.folio .fg-section-intro,.folio .fg-career-card,.folio .fg-about-editorial-portrait,.folio .sg-directory').forEach(el=>{
      gsap.from(el,{y:57,opacity:0,scrollTrigger:{trigger:el,start:'top 104%',end:'top 76%',scrub:.32}})
    })
    gsap.utils.toArray<HTMLElement>('.sg-case').forEach(el=>{
      const art=el.querySelector('.object')!
      const enter={trigger:el,start:'top 92%',end:'center 56%',scrub:.38}
      gsap.from(art,{y:105,scale:.4,rotation:el.classList.contains('sg-pulsemind')?-95:-14,ease:'power2.out',scrollTrigger:enter})
      const cards=el.querySelectorAll('.swatches i')
      if(cards.length)gsap.from(cards,{rotation:0,stagger:.08,ease:'back.out(1.3)',scrollTrigger:enter})
      const dashboard=el.classList.contains('sg-suivi')
      gsap.to(el.querySelector('.sg-visual'),{scale:dashboard ? .94 : 1.18,yPercent:dashboard?9:-9,opacity:0,ease:'sine.inOut',scrollTrigger:{trigger:el,start:'center 35%',end:'bottom 25%',scrub:.3}})
      const copy=el.querySelector('.sg-case-body>div')!
      gsap.fromTo(copy,{opacity:0,y:48},{opacity:1,y:0,ease:'power1.out',scrollTrigger:{trigger:el,start:'top 88%',end:'top 42%',scrub:.24}})
      gsap.to(copy.children,{yPercent:8,stagger:.06,ease:'none',scrollTrigger:{trigger:el,start:'center 34%',end:'bottom top',scrub:.32}})
    })
    gsap.utils.toArray<HTMLElement>('.folio .fg-lab-grid,.folio .fg-about-principles,.folio .fg-expertise-layout').forEach(group=>{
      gsap.from(Array.from(group.children),{opacity:0,y:52,stagger:.15,duration:.72,ease:'power3.out',scrollTrigger:{trigger:group,start:'top 89%',toggleActions:'play none none reverse'}})
    })
    const contactScroll={trigger:'#contact',start:'top bottom',end:'top 10%',scrub:.38}
    gsap.from('.fg-contact-editorial-copy',{y:'5svh',ease:'none',scrollTrigger:contactScroll})
    gsap.from('.fg-message-form',{y:()=>innerWidth>900?Math.min(innerHeight*.22,185):62,
      ease:'power1.out',scrollTrigger:{...contactScroll,trigger:'.fg-contact-editorial-grid',end:'top 25%'}})
    let pending=0
    const resize=new ResizeObserver(()=>{
      clearTimeout(pending)
      pending=window.setTimeout(()=>ScrollTrigger.refresh(),140)
    })
    resize.observe(home)
    return ()=>{clearTimeout(pending);resize.disconnect();root.removeEventListener('pointermove',follow)}
   })
   return ()=>mm.revert()
 },[])
 return <section className="intro" id="top" ref={hero}>
  <div className="silk" aria-hidden="true">
   <div className="silk-drift"/>
  </div>
  <div className="intro-copy">
   <h1 className="masthead"><span className="given">Florian</span>{' '}<span className="family">Guillot</span></h1>
   <div className="hero-left">
     <p className="available"><i/>{tr("À la recherche d’un poste salarié BI / IA")}</p>
     <p className="job">Business Intelligence<br/>Data <span>/</span>{tr(" IA")}</p>
   </div>
   <div className="hero-right">
     <p className="lead">{tr("Chez Audemars Piguet, j’ai créé des tableaux de bord pour cinq métiers. Aujourd’hui, je développe aussi mes propres produits.")}</p>
     <div className="actions"><Link className="crystal" to="/#realisations">{tr("Mes réalisations")}</Link><Link to="/cv">{tr("Mon CV")}</Link></div>
   </div>
  </div>
  <Badge/>
  <div className="intro-foot"><a href="#realisations"><ArrowDown size={16}/>{tr(" Explorer")}</a><span><MapPin size={14}/>{tr(" Genève · Vaud")}</span><a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={15}/></a></div>
 </section>
}

export function CaseLinks({slug,url}:{slug:string;url:string}){
 return <div className="actions"><Link className="crystal" to={'/projets/'+slug}>{tr("Étude de cas ")}<ArrowUpRight size={17}/></Link><a className={slug==='suivi'?'demo-launch':undefined} href={url} target={slug==='suivi'?undefined:'_blank'} rel="noopener noreferrer">{tr(slug==='suivi'?'Ouvrir le tableau de bord':'Site officiel')} <ArrowUpRight size={15}/></a>{slug==='eglise'&&<a className="demo-launch bible-launch" href={url+'bible/'} target="_blank" rel="noopener noreferrer">{tr("Explorer la Bible")}</a>}</div>
}




