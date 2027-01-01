import { tr } from '@/i18n';
import {useLayoutEffect,useRef,useState} from 'react'
import {Moon,Sun} from 'lucide-react'

function ease(a:number,b:number,x:number){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
export function Theme(){
 const [light,set]=useState(()=>{try{return localStorage.getItem('folio-mode')==='day'}catch{return false}})
 const control=useRef<HTMLButtonElement>(null)
 const target=useRef(light)
 const phase=useRef(light?1:0)
 const frame=useRef(0)
 const painted=useRef(light)

 function render(x:number){
  const button=control.current!
  const lens=button.querySelector<HTMLElement>('.lens')!
  const cover=button.querySelector<SVGCircleElement>('.cover')!
  // The lens decelerates at totality while the corona continues to glow.
  const travel=.5*(ease(0,.43,x)+ease(.57,1,x))
  lens.style.left=(73-46*travel)+'%'
  const occult=ease(.09,.402,x)
  const dawn=ease(.56,.91,x)
  const corona=occult*(1-dawn)
  cover.setAttribute('cx',String(16+4.5*(1-occult)))
  cover.setAttribute('cy',String(16-4.5*(1-occult)))
  cover.setAttribute('r',String((8.65-.65*occult)*(1-dawn)))
  lens.style.setProperty('--corona',String(corona))
  lens.style.setProperty('--rays',String(ease(.64,.94,x)))
  lens.style.setProperty('--glint',(travel*120-65)+'deg')
  lens.style.setProperty('--shade',String(ease(.56,.82,x)))
  button.style.setProperty('--left-icon',String(1-ease(.02,.24,x)))
  button.style.setProperty('--right-icon',String(ease(.76,.98,x)))
 }
 useLayoutEffect(()=>{
   render(phase.current)
   return ()=>cancelAnimationFrame(frame.current)
 },[])
 useLayoutEffect(()=>{
   document.body.classList.toggle('day',light)
   document.documentElement.style.colorScheme=light?'light':'dark'
   try{localStorage.setItem('folio-mode',light?'day':'night')}catch{/* private mode */}
 },[light])
 function toggle(){
   target.current=!target.current
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
   cancelAnimationFrame(frame.current)
   let last=performance.now()
   function tick(now:number){
     const dt=Math.min(64,now-last)/1960
     last=now
     const end=target.current?1:0
     const x=phase.current=reduced?end:Math.max(0,Math.min(1,phase.current+(end?dt:-dt)))
     render(x)
     const day=x>=.5
     if(painted.current!==day){
       painted.current=day
       const apply=()=>{
         document.body.classList.toggle('day',day)
         set(day)
       }
       if(!reduced && document.startViewTransition)document.startViewTransition(apply)
       else apply()
     }
     if(x!==end)frame.current=requestAnimationFrame(tick)
   }
   frame.current=requestAnimationFrame(tick)
 }
 return <button ref={control} type="button" className="eclipse" aria-pressed={light} aria-label={tr("Mode clair")} onClick={toggle}>
  <Sun className="idle-sun" strokeWidth={1.4}/><Moon className="idle-moon" strokeWidth={1.4}/>
  <span className="lens">
   <svg className="eclipse-disc" viewBox="0 0 32 32" aria-hidden="true">
     <defs><mask id="lunar-shadow"><rect width="32" height="32" fill="white"/><circle className="cover" cx="20.5" cy="11.5" r="8.65" fill="black"/></mask></defs>
     <g className="rays" stroke="#382a22" strokeWidth="1.6" strokeLinecap="round">
      {Array.from({length:8},(_,i)=><path key={i} d="M16 1.5V4.5" transform={'rotate('+i*45+' 16 16)'}/>)}
     </g>
     <circle cx="16" cy="16" r="8.95" className="disc" mask="url(#lunar-shadow)"/>
     <circle cx="16" cy="16" r="7.9" fill="#130f0d" className="umbra"/>
   </svg>
  </span>
 </button>
}
