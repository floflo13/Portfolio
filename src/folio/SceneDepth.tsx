import {useLayoutEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function SceneDepth(){
 const layer=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const stage=layer.current!,root=stage.parentElement!
  const mm=gsap.matchMedia()
  mm.add({desktop:'(min-width:901px)',motion:'(prefers-reduced-motion:no-preference)'},ctx=>{
    if(!ctx.conditions?.motion)return
    const pick=(sel:string)=>root.querySelector<HTMLElement>(sel)!
    const cut=(sel:string|Element,start='top bottom',end='top top')=>gsap.timeline({
      defaults:{duration:1,ease:'none'},scrollTrigger:{trigger:typeof sel==='string'?pick(sel):sel,start,end,scrub:.19,invalidateOnRefresh:true}
    })
    const cases=Array.from(root.querySelectorAll<HTMLElement>('.sg-case'))
    // Geometry belongs to the article. Its inner plane can recede without shifting the canvas anchors.
    cases.slice(1).forEach((el,i)=>{
      const outgoing=cases[i].querySelector('.sg-case-body')!
      cut(el,'top 100%','top 26%')
        .to(outgoing,{y:()=>innerHeight*.31,scale:.82,opacity:0,ease:'power2.in'},0)
    })
    // The circular map opens into the next scene, then narrows to a horizon.
    cut('.sg-eglise','top 106%','top 4%')
      .fromTo('.map-gate',{scale:.12,opacity:0},{scale:1,opacity:1,duration:.46,ease:'power2.in'},0)
      .to('.map-gate',{scale:1.75,opacity:0,duration:.54,ease:'power1.out'},.46)
    // Leave the chart visible as its points converge into the skills orbit.
    cut('.skill-theatre','top 95%','top 3%')
      .fromTo('.orbit-name>span',{scale:.93,yPercent:18},{scale:1,yPercent:0,ease:'sine.inOut'},0)
      .fromTo('.orbit-halo',{opacity:0},{opacity:1},0)
    // The title and the orbit share a single transition at every width.
    cut('.history','top 99%','top 20%')
      .fromTo('.orbit-stage',{opacity:1},{opacity:0,ease:'sine.inOut'},0)
      .fromTo('#apropos',{opacity:0,y:28},{opacity:1,y:0,ease:'sine.out',duration:.74},.08)
    const offer = pick('.offer-scene')
    const enter = cut(offer, 'top 96%', 'top 16%')
    enter.fromTo('.offer-intro', {y:48, opacity:0}, {y:0, opacity:1, ease:'sine.out', duration:.62}, 0)
      .fromTo('.offer-scene .match-tool', {y:74, opacity:.18}, {y:0, opacity:1, ease:'power2.out', duration:.74}, .23)
    gsap.fromTo('.offer-grid', {y:-65}, {y:65, ease:'none', scrollTrigger:{
      trigger:offer, start:'top bottom', end:'bottom top', scrub:.24
    }})
    // A stationary page behind a cut-out. Only the foreground moves.
    const cover=pick('.question-cover'),word=pick('.question-word')
    const dot=pick('.question-dot'),inner=pick('.interview-inner')
    const travel=pick('.question-runway')
    let x=0,y=0,maxRadius=0,startRadius=0
    const playhead={progress:0}
    const smooth=gsap.parseEase('sine.inOut')
    const render=()=>{
      // Leave a short pause for the particles to settle before the aperture opens.
        const t=gsap.utils.clamp(0,1,(playhead.progress-.16)/.84)
      const grow=smooth(t)
      const r=maxRadius*grow
      // Grow from a real typographic dot. No full-size mask while offscreen.
      cover.style.visibility=t>=.9999?'hidden':'visible'
      cover.style.maskImage=r<.2||t>=.9999?'none':
        'radial-gradient(circle at '+x+'px '+y+'px,transparent '+Math.max(0,r-1)+'px,black '+r+'px)'
      word.style.transform='scale('+(1+.36*grow)+')'
      word.style.opacity=String(1-smooth(gsap.utils.clamp(0,1,(t-.34)/.51)))
      if(inner.inert!==(t<.72))inner.inert=t<.72
    }
    const measure=()=>{
      word.style.transform='none'
      const c=cover.getBoundingClientRect(),d=dot.getBoundingClientRect(),w=word.getBoundingClientRect()
      startRadius=d.width/2
      x=d.left+startRadius-c.left
      y=d.top+d.height/2-c.top
      word.style.transformOrigin=(x+c.left-w.left)+'px '+(y+c.top-w.top)+'px'
      maxRadius=Math.hypot(Math.max(x,c.width-x),Math.max(y,Math.min(c.height,innerHeight)-y))+3
      render()
    }
    measure()
    const sizes=new ResizeObserver(measure)
    sizes.observe(cover)
    sizes.observe(word)
    gsap.to(playhead,{progress:1,ease:'none',onUpdate:render,scrollTrigger:{
      trigger:pick('.interview'),start:'top top',end:()=>'+='+travel.offsetHeight,scrub:.2,
      invalidateOnRefresh:true,onRefresh:measure
    }})
    gsap.to('.interview-inner .fg-ask-section',{opacity:0,ease:'none',scrollTrigger:{
      trigger:pick('.offer-scene'),start:'top 79%',end:'top 24%',scrub:.2
    }})
    return ()=>{
      sizes.disconnect()
      inner.inert=false
      cover.style.removeProperty('visibility')
      cover.style.removeProperty('mask-image')
      word.removeAttribute('style')
    }
  })
  return ()=>mm.revert()
 },[])
 return <div ref={layer} className="scene-depth" aria-hidden="true">
   <div className="map-gate">{[.18,.38,.59,.79,.94].map(n=><i key={n} style={{width:n*100+'%'}}/>)}</div>

 </div>
}
