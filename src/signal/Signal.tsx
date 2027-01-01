import { useLayoutEffect, useRef } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { sculpture } from './sculpture'

gsap.registerPlugin(ScrollTrigger)

export function Signal(){
  const ref=useRef<HTMLElement>(null)
  useLayoutEffect(()=>{
    const root=ref.current!
    const canvas=root.querySelector('canvas')!
    const mm=gsap.matchMedia()
    mm.add({motion:'(prefers-reduced-motion: no-preference) and (min-height:531px)',static:'(prefers-reduced-motion: reduce), (max-height:530px)'},ctx=>{
      let live=true, art:ReturnType<typeof sculpture>|undefined
      const state={progress:0}
      const reduced=!!ctx.conditions?.static
      import('./sculpture').then(({sculpture})=>{
        if(!live)return
        art=sculpture(canvas,reduced)
        art.seek(state.progress)
      }).catch(()=>{if(live)root.classList.add('still')})
      if(!reduced){
        gsap.from('.sg-copy > *, .sg-foot',{y:32,opacity:0,duration:.85,ease:'power3.out',stagger:.075})
        const tl=gsap.timeline({scrollTrigger:{trigger:root,start:'top top',end:'bottom bottom',scrub:.38},defaults:{ease:'none'}})
        tl.to(state,{progress:1,duration:1,onUpdate:()=>art?.seek(state.progress)},0)
          .to('.sg-intro',{yPercent:-25,autoAlpha:0,duration:.28},0)
          .to('.sg-shadow',{opacity:0,duration:.25},0)
          .to('.sg-stage',{backgroundColor:'#070e24',duration:.43},.23)
          .fromTo('.sg-facts',{autoAlpha:0,y:95},{autoAlpha:1,y:0,duration:.31},.48)
          .from('.sg-facts strong',{textContent:0,snap:{textContent:1},duration:.23},.56)
        gsap.utils.toArray<HTMLElement>('.sg-case').forEach(el=>{
          gsap.fromTo(el.querySelector('.sg-visual'),{rotate:7,scale:.82,yPercent:14},{rotate:0,scale:1,yPercent:0,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'top 12%',scrub:.4}})
          if(el.nextElementSibling) gsap.to(el.querySelector('.sg-case-body'),{scale:.91,opacity:.35,ease:'none',scrollTrigger:{trigger:el.nextElementSibling!,start:'top bottom',end:'top 15%',scrub:true}})
        })
        const layers:[string,gsap.TweenVars][]=[
          ['.fg-brand-image',{rotation:22,xPercent:60,yPercent:35}],
          ['.fg-palette i',{scale:0,stagger:.15}],
          ['.fg-pulse-art img',{scale:1.55}],
          ['.fg-spot-art svg',{scale:2.5,rotation:-28}],
          ['.fg-spot-art img',{yPercent:-120,scale:.4}]
        ]
        for(const [selector,vars] of layers){
          const nodes=gsap.utils.toArray<HTMLElement>('.sg-visual '+selector)
          if(nodes.length)gsap.from(nodes,{...vars,ease:'power2.out',scrollTrigger:{trigger:nodes[0].closest('.sg-case'),start:'top 78%',end:'top 10%',scrub:.45}})
        }
        gsap.utils.toArray<HTMLElement>('.fg-career-card').forEach((el,i)=>{
          gsap.from(el,{y:65+i*38,opacity:0,scrollTrigger:{trigger:el,start:'top 105%',end:'top 62%',scrub:.35}})
        })
        const observer=new ResizeObserver(()=>ScrollTrigger.refresh())
        observer.observe(root.parentElement!)
        ctx.add(()=>()=>observer.disconnect())
        gsap.utils.toArray<HTMLElement>('.fg-home .fg-section, .sg-directory, .sg-heading').forEach(el=>{
          gsap.from(el,{y:45,opacity:0,ease:'none',scrollTrigger:{trigger:el,start:'top 105%',end:'top 71%',scrub:.25}})
        })
      }
      return ()=>{live=false;art?.dispose()}
    })
    return ()=>mm.revert()
  },[])
  return <section id="top" className="sg" ref={ref}>
    <div className="sg-stage">
      <div className="sg-shadow"/>
      <canvas aria-hidden/>
      <div className="sg-intro">
        <div className="sg-copy">
          <div className="sg-label"><i/> Ouvert aux opportunités</div>
          <h1>Florian<br/>Guillot<span>.</span></h1>
          <p>Business Intelligence<span> / </span>Data<span> / </span>IA</p>
          <Link className="sg-btn" to="/#realisations">Voir mes projets <ArrowDown size={18}/></Link>
        </div>
        <div className="sg-foot"><a href="#chiffres"><ArrowDown size={17}/> Défiler pour explorer</a><span>Genève &nbsp; / &nbsp; Vaud</span></div>
      </div>
      <div className="sg-facts">
        <h2>De la donnée au produit<span>.</span></h2>
        <div><p><strong>2017</strong>Premiers projets Power BI</p><p><strong>45</strong>Mois de BI chez Audemars Piguet</p><p><strong>3</strong>Produits numériques lancés</p></div>
      </div>
    </div>
    <div id="chiffres"/>
  </section>
}

export function CaseLinks({slug,url}:{slug:string;url:string}){
  return <div className="sg-links"><Link className="sg-btn" to={'/projets/'+slug}>Étude de cas <ArrowUpRight size={18}/></Link><a href={url} target="_blank" rel="noopener noreferrer">Site officiel <ArrowUpRight size={16}/></a></div>
}

