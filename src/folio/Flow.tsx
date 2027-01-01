import {useLayoutEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

type Shape='convergence'|'ribbon'|'stream'|'rocket'|'wave'|'globe'|'ring'|'years'|'bars'|'voice'|'finish'|'cross'|'chart'
type Stop={at:number;shape:Shape;x:number;y:number;size:number;power:number;year?:number}
const tau=2*Math.PI
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const clamp=(t:number)=>Math.min(1,Math.max(0,t))
function digits(label:string){
 const c=document.createElement('canvas')
 c.width=500;c.height=180
 const pen=c.getContext('2d')!
 pen.font='bold 174px Arial'
 pen.textAlign='center'
 pen.fillText(label,250,151,480)
 const pixels=pen.getImageData(0,0,500,180).data
 const pts:number[][]=[]
 for(let i=0;i<500;i+=3)for(let j=0;j<180;j+=3)
 if(pixels[(j*500+i)*4+3]>120)pts.push([(i-250)/402,(j-90)/402])
 return pts
}

// A single pool of points, stable identities in both directions of travel.
import { tr,useLanguage } from '@/i18n'
export function Flow(){
 const lang=useLanguage()
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const canvas=ref.current!,ctx=canvas.getContext('2d')
  if(!ctx)return
  const root=canvas.parentElement!
  const mm=gsap.matchMedia()
  mm.add('(prefers-reduced-motion:no-preference)',()=>{
    // Fixed jitter avoids visible stripes and keeps every point stable on reverse scroll.
    const texture=Float32Array.from({length:3400},(_,i)=>{
      const sample=Math.sin(i*12.9898)*43758.5453
      return sample-Math.floor(sample)
    })
    const scatterX=texture.map((_,i)=>Math.sin(i*42.1)*.12)
    const scatterY=texture.map((_,i)=>Math.cos(i*13.4)*.16)
    // Three narrow, slightly irregular streams travel along a shared curve.
    const dustX=texture.map((_,i)=>texture[(i+87)%3400]*2-1)
    const dustY=dustX.map((u,i)=>-.082+.065*Math.sin(u*3.9+i%3*.55)+.087*u*u
      +.032*(i%3-1)+.055*(texture[i]-.5))
    const diskX=texture.map((v,i)=>.89*Math.sqrt(v)*Math.cos(i*2.39996323))
    const diskY=texture.map((v,i)=>.89*Math.sqrt(v)*Math.sin(i*2.39996323))
    const years=['2018','2020','2024',tr('Merci !')].map(digits)
    const cases=Array.from(root.querySelectorAll<HTMLElement>('.sg-case'))
    const epochs=Array.from(root.querySelectorAll<HTMLElement>('.epoch'))
    const target=(sel:string)=>root.querySelector<HTMLElement>(sel)!
    let w=0,h=0,compact=false,count=0,frame=0,last=0,scroll=scrollY,px=0,py=0,mx=0,my=0
    const stops:Stop[]=[]
    const top=(el:HTMLElement)=>el.getBoundingClientRect().top+scrollY
    const offer=target('.offer-scene')
    let convergence=0
    let dial:HTMLElement|null=null
    let focusMix=0
    let previousDial:DOMRect|undefined
    const form=target('#contact .fg-message-form')
    const cover=target('.question-cover'),dot=target('.question-dot')
    const dust=target('.question-dust') as HTMLCanvasElement
    const front=dust.getContext('2d')
    const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)}
    let bridge=false,entry=0,painted=false,scale=1
    let release=0,flight=0,formRadius=0
    let previous=-1,wasLight=false,heldRing=false,start=0
    function measure(){
      previous=-1;heldRing=false
      w=canvas.clientWidth;h=canvas.clientHeight
      compact=w<=900
      count=compact?1850:3400
      const ratio=Math.min(1.6,devicePixelRatio,Math.sqrt(2400000/(w*h)))
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
        canvas.width=w*ratio;canvas.height=h*ratio
      }
      ctx!.setTransform(ratio,0,0,ratio,0,0)
      stops.length=0
      const add=(at:number,shape:Shape,x:number,y:number,size:number,power:number,year?:number)=>stops.push({at,shape,x:x*w,y:y*h,size,power,year})
      start=top(target('.sg-heading'))
      add(start-h*.63,'ribbon',.6,.7,w,0)
      add(start-h*.21,'ribbon',.53,.68,w*1.19,.46)
      cases.forEach((el,i)=>{
        const art=el.querySelector<HTMLElement>('.sg-visual')!
        const at=top(el)+(compact?art.offsetTop+art.offsetHeight/2:el.offsetHeight/2)-h*.5
        const shape=(['rocket','wave','globe','cross','chart'] as const)[i]
        if(shape==='rocket'){
          const span=Math.min(w*(compact?.73:.36),h*(compact?.43:.69))
          add(at-h*.18,shape,compact?.38:.63,.57,span,.98)
          add(at+h*.17,shape,compact?.53:.71,.34,span,1)
          return
        }
        const x=compact?.5:i===1?.285:i===3?.28:.70
        if(shape==='cross'||shape==='chart'){
          const cross=shape==='cross'
          const pos=compact?(cross?.41:.5):(cross?.254:.70)
          const span=cross?(compact?Math.min(w*.61,h*.32):Math.min(w*.29,h*.57)):(compact?Math.min(w*.80,h*.4):Math.min(w*.37,h*.64))
          const center=cross?.47:(compact?.39:.35)
          add(at-h*.19,shape,pos,center+.14,span,.95)
          // On phones the screenshot sits below the copy and leaves less space before Expertise.
          const release=cross?at+h*.17:Math.min(at+h*.17,top(target('.skill-theatre'))-.82*h)
          add(release,shape,pos,center-.13,span,1)
          return
        }
        if(shape==='globe'){
          const radius=Math.min(w*(compact?.78:.4),h*(compact?.42:.72))
          add(at-h*.31,shape,x,.69,radius,.82)
          add(at+h*.13,shape,x,.41,radius,.98)
          return
        }
        const scale=compact?Math.min(w*.79,h*.45):Math.min(w*.41,h*.77)
        add(at-h*.14,shape,x,.56,scale,.98)
        add(at+h*.12,shape,x,.44,scale,.98)
      })
      const skill=target('.skill-theatre')
      add(top(skill)-.63*h,'stream',.5,.52,w*1.15,.84)
      add(top(skill)-.24*h,'ring',.5,.76,w*.77,.68)
      add(top(skill),'ring',.5,.57,w*.67,.18)
      add(top(skill)+skill.offsetHeight-h,'ring',.5,.57,w*.67,.18)
      add(top(target('.history'))-h*.42,'ribbon',.48,.5,w*1.25,.57)
      epochs.forEach((el,i)=>{
        // Follow the year column while the article scrolls, including its open details.
        const cell=el.querySelector('time')!.getBoundingClientRect()
        const x=compact?(cell.left+cell.width/2)/w:.266
        const size=compact?cell.width*.98:w*.36
        add(top(el)-h*.28,'years',x,.54,size,1,i)
        add(top(el)+el.offsetHeight-h*.72,'years',x,.46,size,1,i)
      })
      const chat=target('.interview')
      entry=top(chat)
      const runway=target('.question-runway').offsetHeight
      bridge=!!front && runway>0
      scale=ratio
      painted=false
      if(front){
        dust.width=bridge?canvas.width:1
        dust.height=bridge?canvas.height:1
        dot.style.opacity=bridge && scrollY<entry?'0':'1'
      }
      if(compact && bridge){
        add(Math.max(entry-h*.58,stops[stops.length-1].at+1),'stream',.48,.55,w*.94,.72)
      }
      const landing=entry+runway
      add(landing-h*.4,'voice',.58,.52,w*.91,.72)
      add(landing+target('.interview-inner').offsetHeight*.5-h*.5,'voice',.66,.55,w*.73,.36)
      const nextDial=offer.querySelector<HTMLElement>('.match-dial')
      if(nextDial!==dial){previousDial=undefined;convergence=0;focusMix=0;dial=nextDial}
      const offerTop=top(offer)
      const offerBottom=offerTop+offer.offsetHeight
      const loopWidth=compact?w*.94:Math.min(w*1.08,1650)
      if(dial){
        // Keep the entire height of the report in the orbit, even for short offers.
        const center=top(dial)+dial.offsetHeight/2
        add(Math.min(offerTop-h*.33,center-h*1.1),'convergence',.5,.77,loopWidth,.52)
        add(center-h,'convergence',.5,.65,loopWidth,.65)
        add(center,'convergence',.5,.36,loopWidth,.68)
        add(Math.max(center+1,offerBottom-h*.57),'convergence',.5,.34,loopWidth,.5)
      }else if(compact && offer.querySelector('.match-form')){
        // Keep the crossing in the open space above the card on narrow screens.
        const center=offerTop+target('.offer-intro').offsetTop+target('.offer-intro').offsetHeight+44
        add(center-h*.74,'convergence',.5,.74,loopWidth,.66)
        add(center-h*.14,'convergence',.5,.14,loopWidth,.8)
        add(Math.max(center-h*.14+1,offerBottom-h*.52),'convergence',.5,.38,loopWidth,.32)
      }else{
        add(offerTop-h*.33,'convergence',.5,.77,loopWidth,.67)
        add(offerTop+h*.05,'convergence',.5,.51,loopWidth,.88)
        add(Math.max(offerTop+h*.06,offerBottom-h*.57),'convergence',.5,.34,loopWidth,.7)
      }
      const end=target('.merci'),mid=top(end)+end.offsetHeight/2
      const size=Math.min(w*(compact?.7:.45),h*1.14)
      add(mid-h*.68,'years',.5,.68,size,1,3)
      release=mid-h*.42
      add(release,'years',.5,.42,size,1,3)
      // Use the untransformed grid position for timing, and the live bounds for landing.
      const grid=target('#contact .fg-contact-editorial-grid')
      flight=Math.max(h*.47,top(grid)+(compact?form.offsetTop-grid.offsetTop:0)-h*.18-release)
      formRadius=parseFloat(getComputedStyle(form).borderTopLeftRadius)||20
      stops.sort((a,b)=>a.at-b.at)
      scroll=scrollY
    }
    const aPoint=[0,0,0],bPoint=[0,0,0]
    function project(s:Stop,i:number,time:number,out:number[]){
      const u=i/count,v=(i%21)/21,t=u*tau
      let x=0,y=0,z=0
      switch(s.shape){
       case 'convergence':{
         // The same points travel along a figure eight, then close around the dial.
         const phase=t+time*.075
         const strand=i%4
         const drift=Math.sin(t*5+time*.8+strand)*.018
         const radius=.49+drift+(texture[i]-.5)*.032
         x=radius*Math.cos(phase)
         const height=compact?Math.min(.10,27/s.size):.15
         y=height*(Math.sin(2*phase+strand*.098)+drift*6+(texture[3399-i]-.5)*.32)
         z=Math.cos(phase*3+time*.55+strand)
         break
       }
       case 'cross':{
         const r=.055, d=texture[i]
         const edge=i%4===0?(i%8?1:-1):2*d-1
         if(u<.61){x=r*edge;y=u/.61-.5}
         else{x=(u-.61)/.39*.62-.31;y=-.19+r*edge}
         z=.18+.62*Math.sin(29*texture[3399-i]+time*1.6)+.18*Math.cos(y*13-time*2)
         break
       }
       case 'chart':{
         const bar=Math.floor(u*12),f=u*12-bar
         const height=.07+.14*bar/11+.048*Math.sin(bar*1.46+time*.65)
         x=(bar-5.5)*.081+(texture[i]-.5)*.055
         y=.096-f*height
         z=f*.9+.2*Math.sin(i+time)
         break
       }
       case 'years':{
         const pts=years[s.year!],p=pts[Math.floor(u*pts.length)]
         x=p[0];y=p[1];z=.55
         break
       }
       case 'rocket':{
         // Local coordinates along the hull, then tilt the whole point cloud.
         const side=i%2?1:-1, noise=Math.sin(i*133.37)
         let axial=0,lateral=0
         if(u<.36){
           const f=u/.36
           axial=-.49+.66*f
           const radius=.145*Math.sin(Math.PI*f*.78)
           const angle=i*2.39996+time*.26
           lateral=radius*(i%3===0?Math.cos(angle):side*(1+.024*noise))
           z=i%3===0?-.44+.38*Math.sin(angle):.82
           if(i%3===0&&Math.hypot(axial+.164,lateral)<.079)z=-1
         }else if(u<.47){
           const r=i%3===0?.054:.074
           axial=-.164+r*Math.sin(t*18)
           lateral=r*Math.cos(t*18);z=1
         }else if(u<.67){
           const f=(u-.47)/.2
           axial=-.012+.247*f
           lateral=side*(i%3===0?.115+.121*f:.14+.09*Math.sin(f*1.65))
           if(i%3===0)axial=.13+.105*f
           z=.62+.24*noise
         }else if(u<.77){
           const f=(u-.67)/.1
           axial=i%2?.17:.209
           lateral=(f-.5)*(i%2?.19:.146);z=.94
         }else{
           const f=((u-.77)/.23+time*.93)%1
           axial=.22+.435*f
           lateral=(.07+.048*f)*noise*(.68+.32*Math.sin(i*51))+f*.024*Math.sin(13*f-time*5)
           z=.98-1.95*f
         }
         x=.836*lateral-.549*axial
         y=.549*lateral+.836*axial+.009*Math.sin(time*2)
         break
       }
       case 'wave':case 'voice':{
         x=(u-.5)*1.48
         const mod=Math.cos(5*x)*.28+.17
         y=Math.sin(t*2.7+v*3+time)*mod*.69+Math.sin(7*x-time)*.08
         z=Math.cos(t*2+v*4)
         break
       }
       case 'globe':{
         const lat=Math.asin(2*u-1),lon=v*tau+time*.22+scroll*.0015
         const r=.49*Math.cos(lat)
         x=r*Math.sin(lon);y=.49*Math.sin(lat);z=Math.cos(lon)*Math.cos(lat)
         const dx=x
         x=dx*.94-y*.342;y=y*.94+dx*.342
         break
       }
       case 'stream':{
         const strand=i%3, angle=t*.72+strand*.35
         x=u-.5
         y=(Math.sin(angle)*.135+(v-.5)*.032)*h/s.size
         z=.26+.65*Math.cos(angle+time*1.4)
         break
       }
       case 'ring':x=.5*Math.cos(t);y=.137*Math.sin(t)+.008*v;z=Math.sin(t);break
       case 'bars':x=(Math.floor(u*80)/80-.5);y=(v-.5)*(.24+.18*Math.sin(t*2.5+time));z=v;break
       default:x=u-.5;y=Math.sin(t*1.4+v*2+time*.6)*.105+Math.cos(t*2-v)*.05;z=Math.sin(t+v)
      }
      const still=s.shape==='chart'||s.shape==='cross'||s.shape==='rocket'||s.shape==='years'||s.shape==='ring'
      out[0]=s.x+s.size*x+(still?0:mx*24*z)
      out[1]=s.y+s.size*y+(still?0:my*18*z)
      out[2]=z
    }
    function pins(c:CanvasRenderingContext2D,x:number,y:number,d:number,t:number,alpha:number,day:boolean){
      c.save()
      c.translate(x,y)
      const reach=1-Math.min(1,t*1.14)
      const unit=Math.max(11,d*.032)
      c.lineCap='round'
      c.strokeStyle=day?'#803408':'#ffe3bd'
      for(let j=0;j<3;j++){
        const angle=j*tau/3-.72
        const dx=d*.39*Math.cos(angle),dy=d*.36*Math.sin(angle)
        const bend=d*.12
        c.globalAlpha=alpha*.85
        c.lineWidth=1.6
        c.setLineDash([3,5])
        c.beginPath();c.moveTo(dx,dy);c.quadraticCurveTo(dx*.5,dy*.5-bend,0,0);c.stroke()
        c.setLineDash([])
        if(!reach&&j)continue
        c.save()
        c.translate(dx*reach,dy*reach-2*bend*reach*(1-reach))
        c.scale(unit,unit)
        c.globalAlpha=alpha
        c.fillStyle=day?'#733309':'#ffb36b'
        c.lineWidth=.09;c.beginPath();c.moveTo(0,0)
        c.bezierCurveTo(-.22,-.31,-.85,-.96,-.85,-1.47)
        c.arc(0,-1.47,.85,Math.PI,tau)
        c.bezierCurveTo(.85,-.96,.22,-.31,0,0)
        c.fill();c.stroke()
        c.fillStyle=day?'#fff5ea':'#391900'
        c.beginPath();c.arc(0,-1.47,.32,0,tau);c.fill()
        c.restore()
      }
      c.restore()
    }
    // The points keep their original indices all the way from the letters to the rim.
    const ease=(v:number)=>{const a=clamp(v);return a*a*(3-2*a)}
    function illuminate(c:CanvasRenderingContext2D,now:number,day:boolean){
      const box=form.getBoundingClientRect()
      const progress=clamp((scroll-release)/flight)
      if(box.bottom<-60)return
      const origin=stops[stops.length-1]
      const pad=compact?5:8
      const left=box.left-pad, right=box.right+pad, top=box.top-pad, bottom=box.bottom+pad
      const r=formRadius+pad,dx=right-left-2*r,dy=bottom-top-2*r
      const arc=r*Math.PI*.5,half=dx+dy+2*arc
      const settle=ease((progress-.48)/.52)
      const accent=day?'#b12a10':'#ff7049'
      const t=now*.001
      c.save()
      if(settle>0){
        c.globalAlpha=settle*.67
        c.strokeStyle=accent
        c.shadowColor=accent
        c.shadowBlur=14
        c.lineWidth=1.35
        c.beginPath()
        c.roundRect(box.left-1,box.top-1,box.width+2,box.height+2,formRadius+1)
        c.stroke()
        c.shadowBlur=0
      }
      const dots=years[3],colors=day?['#b12a10','#ef4821','#28222c']:['#ff6536','#ff9874','#fff4ed']
      for(let i=0;i<count;i++){
        const point=dots[Math.floor(i/count*dots.length)]
        const seed=texture[i],phase=texture[3399-i]
        const q=ease((progress-.21*seed)/.79)
        const u=(phase+.012*t*settle)%1
        let d=(u*2%1)*half
        let x,y,nx=0,ny=0
        if(d<dx){x=left+r+d;y=top;ny=-1}
        else if((d-=dx)<arc){
          nx=Math.sin(d/r);ny=-Math.cos(d/r);x=right-r+nx*r;y=top+r+ny*r
        }else if((d-=arc)<dy){x=right;y=top+r+d;nx=1}
        else{
          d-=dy;nx=Math.cos(d/r);ny=Math.sin(d/r);x=right-r+nx*r;y=bottom-r+ny*r
        }
        if(u>=.5){x=right+left-x;y=top+bottom-y;nx=-nx;ny=-ny}
        const drift=(seed-.37)*(compact?9:17)+Math.sin(phase*67+t*1.6)*2
        x+=nx*drift;y+=ny*drift
        const sx=origin.x+point[0]*origin.size,sy=origin.y+point[1]*origin.size
        const bend=4*q*(1-q)
        // Split into two streams around the contact details on narrow screens.
        const side=point[0]<0?-1:1
        const px=mix(sx,x,q)+bend*(compact?(side*w*.46+(w*.5-x)*.47):(.06+.16*seed)*w)
        const py=mix(sy,y,q)+bend*((.08+seed*.12)*h)
        if(py<-5||py>h+5||px<-5||px>w+5)continue
        const shimmer=.5+.5*Math.cos(t*2.7+phase*52)
        const radius=mix((compact?1.45:1.75)+.396,.65+seed*1.13+shimmer*.66,q)
        c.fillStyle=colors[q<.45?1:i%9===0?2:i%3===0?1:0]
        c.globalAlpha=mix(.826,(.17+shimmer*.49)*(1-.63*seed),q)*(compact?1-.67*bend:1)
        c.fillRect(px,py,radius,radius)
      }
      c.restore()
    }
    // On large screens group dots by depth. Reuse storage between frames
    // and paint a few paths instead of changing paint state for every point.
    const bins=Array.from({length:10},()=>new Float32Array(3400*3))
    const lengths=new Uint16Array(bins.length)
    function draw(now:number){
     frame=requestAnimationFrame(draw)
     const dt=Math.min(100,now-last)
     if(dt<(Math.abs(scrollY-scroll)>1?7:compact?31:15))return
     last=now
     scroll+=(1-Math.exp(-dt/65))*(scrollY-scroll)
     mx+=.07*(px-mx);my+=.07*(py-my)
     if(scroll>=release){
       previous=-1
       heldRing=false
       ctx!.clearRect(0,0,w,h)
       illuminate(ctx!,now,document.body.classList.contains('day'))
       return
     }
     let k=1
     while(k<stops.length-1 && scroll>stops[k].at)k++
     const a=stops[k-1],b=stops[k]
     const q=clamp((scroll-a.at)/Math.max(1,b.at-a.at)),p=q*q*(3-2*q)
     const spread=(a.shape==='stream'||b.shape==='stream' ? .12 : 1)*(a.shape===b.shape&&a.year===b.year?0:Math.sin(p*Math.PI)*(a.shape===b.shape?.3:.65))
     const power=compact && bridge && scroll>entry-h*.78 && scroll<entry ? Math.max(mix(a.power,b.power,p),.57*smooth((scroll-entry+h*.78)/(.27*h))) : mix(a.power,b.power,p)
     const day=document.body.classList.contains("day")
     // Both stops of the sticky skills stage describe exactly the same orbit.
     const fixed=!compact&&a.shape==='ring'&&b.shape==='ring'&&a.size===b.size&&a.y===b.y
     if(fixed&&heldRing&&wasLight===day)return
     heldRing=fixed
     const idle=Math.abs(scroll-previous)<.08 && day===wasLight
     if(idle && (power<.005 || (a.shape===b.shape && (a.shape==="years"||a.shape==="ring"))))return
     previous=scroll
     wasLight=day
     ctx!.clearRect(0,0,w,h)
     if(power<.005||scroll>stops[stops.length-1].at+h)return
     const colors=day?['#d33a16','#94271c','#232334']:['#ff502e','#ff9477','#ffffff']
     // A second paint surface on the opaque cover shares the original points.
     // Its origin follows the moving seam; the destination follows the actual glyph.
     const phase=(scroll-entry)/h
     const gather=bridge && phase>-.99 && phase<.04
     let seam=0,cx=0,cy=0,radius=0
     if(front && (gather||painted)){
       front.setTransform(1,0,0,1,0,0)
       front.clearRect(0,0,dust.width,dust.height)
       painted=gather
       if(gather){
         const bounds=cover.getBoundingClientRect(),d=dot.getBoundingClientRect()
         seam=bounds.top
         cx=d.left+d.width/2;cy=d.top+d.height/2;radius=d.width/2
         front.setTransform(scale,0,0,scale,-bounds.left*scale,-seam*scale)
       }
     }
     if(bridge){
       const opacity=String(smooth((phase+.056)/.09))
       if(dot.style.opacity!==opacity)dot.style.opacity=opacity
       const pulse=clamp(1-Math.abs(phase-.086)/.076)
       const light=pulse>0?'0 0 '+(24*pulse)+'px '+(5*pulse)+'px rgba(255,80,43,'+(.52*pulse)+')':''
       if(light||dot.style.boxShadow)dot.style.boxShadow=light
     }
     const time=now*.001
     const same=a.shape===b.shape && a.year===b.year
     // Project the same local geometry once when the only change is the camera.
     // A loop between the title and the mobile form moves at the page's actual speed.
     const pinnedLoop=compact && same && a.shape==='convergence' && b.y<a.y && !dial
     const moving=same?{...a,x:mix(a.x,b.x,p),y:mix(a.y,b.y,pinnedLoop?q:p),size:mix(a.size,b.size,p)}:a
     const nearOffer=a.shape==='convergence'||b.shape==='convergence'
     const activeDial=nearOffer?dial?.getBoundingClientRect():undefined
     if(activeDial)previousDial=activeDial
     const bounds=activeDial ?? previousDial
     const targetWeight=activeDial?.width?smooth(Math.min(activeDial.bottom,h-activeDial.top)/(.45*activeDial.width)):0
     const exploring=activeDial && dial?.parentElement?.dataset.focused==='true'
     focusMix+=((exploring?1:0)-focusMix)*(1-Math.exp(-dt/295))
     convergence+=(targetWeight-convergence)*(1-Math.exp(-dt/240))
     if(!activeDial && convergence<.001)previousDial=undefined
     const weight=convergence*(same?1:a.shape==='convergence'?1-p:p)
     const grouped=gather || (!compact && scroll>start+h*.35)
     if(grouped)lengths.fill(0)
     const step=same&&a.shape==='ribbon'?2:1
     for(let i=0;i<count;i+=step){
       project(moving,i,time,aPoint)
       if(!same)project(b,i,time,bPoint)
       const z=same?aPoint[2]:mix(aPoint[2],bPoint[2],p)
       let x=same?aPoint[0]:mix(aPoint[0],bPoint[0],p)+spread*scatterX[i]*w
       let y=same?aPoint[1]:mix(aPoint[1],bPoint[1],p)+spread*scatterY[i]*h
       let size=(compact?1.45:1.75)+z*.72+spread*(i%9===1?2:0)
       if(compact && same && a.shape==='years' && a.year!==3)size=Math.min(size,Math.max(1,moving.size/95))
       if(bounds && weight>.001){
         // Carry the global stream into the same tilted spiral as Match Studio.
         const u=texture[i], angle=i%4*tau/4+u*2.78+time*.067+(texture[3399-i]-.5)*.49
         const offset=.58+u*.88
         const dx=offset*Math.cos(angle),dy=offset*.78*Math.sin(angle)
         x=mix(x,bounds.left+bounds.width*(.5+.91*dx+.417*dy),weight)
         y=mix(y,bounds.top+bounds.height*(.5+.91*dy-.417*dx),weight)
         size*=(1-.66*weight)*(1-.96*focusMix)
       }
       if(gather){
         // Stagger the release along shallow arcs, then distribute the grains
         // uniformly inside the disk. No per-frame randomness on reversal.
         const seed=texture[i],lane=texture[3399-i]
         const a=smooth((phase+.99-.16*lane)/(.96-.16*lane+.06*seed))
         const bend=smooth((phase+.89)/.44)*(1-smooth((phase+.25)/.29))
         const curl=4*a*(1-a)
         const dx=x-cx,dy=y-cy
         size=mix(size,Math.min(1.45,radius*.14),a)
         x=mix(x,cx+radius*diskX[i]-size*.5,a)-dy*curl*(.06+.19*seed)
         y=mix(y,cy+radius*diskY[i]-size*.5,a)+curl*(dx*.093+h*(.12*lane-.035))
         // Widen above the letters, keeping the incoming and outgoing velocities intact.
         const band=1-smooth((phase+.53-.14*lane)/.54)
         const weight=bend*(.72+.26*lane)
         x=mix(x,cx+w*band*(.417*dustX[i]-.09*band),weight)
         y=mix(y,cy+h*band*(dustY[i]-.15*band+.032*seed),weight)
       }
       const fadeIn=a.shape==='ribbon'&&i%2===1?Math.min(1,p*6):1
       if(!grouped){
         ctx!.globalAlpha=clamp(power*(.65+.32*z)*fadeIn)
         ctx!.fillStyle=colors[z>.65?2:z>0?1:0]
         ctx!.fillRect(x,y,size,size)
       }else if(fadeIn>0&&x>-4&&x<w&&y>-4&&y<h){
         const bin=(z>.65?4:z>0?(z>.32?3:2):(z>-.5?1:0))+(fadeIn<1?5:0)
         const offset=lengths[bin],points=bins[bin]
         points[offset]=x
         points[offset+1]=y
         points[offset+2]=size
         lengths[bin]+=3
       }
     }
     if(grouped){
       for(let bin=0;bin<bins.length;bin++){
         if(!lengths[bin])continue
         const points=bins[bin],level=bin%5
         ctx!.globalAlpha=clamp(power*(.4+level*.136)*(bin<5?1:Math.min(1,p*6)))
         ctx!.fillStyle=colors[level===4?2:level>=2?1:0]
         if(gather && front){
           front.globalAlpha=(.46+level*.118)*(1-smooth((phase+.035)/.075))
           front.fillStyle=level===4?(day?'#ffb293':'#eb411b'):(day?'#ff6a41':'#ff502b')
           for(let j=0;j<lengths[bin];j+=3){
             const y=points[j+1],size=points[j+2]
             if(y<seam)ctx!.fillRect(points[j],y,size,size)
             if(y+size>=seam)front.fillRect(points[j],y,size,size)
           }
         }else{
           for(let j=0;j<lengths[bin];j+=3)ctx!.fillRect(points[j],points[j+1],points[j+2],points[j+2])
         }
       }
     }
     if(a.shape==='globe'&&b.shape==='globe')pins(ctx!,mix(a.x,b.x,p),mix(a.y,b.y,p),a.size,p,1,day)
     else if(b.shape==='globe')pins(ctx!,b.x,b.y,b.size,0,clamp((p-.75)*4),day)
     else if(a.shape==='globe')pins(ctx!,a.x,a.y,a.size,1,clamp(1-p*5),day)
    }
    function move(e:PointerEvent){px=e.clientX/w-.5;py=e.clientY/h-.5}
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(root);observer.observe(canvas);observer.observe(offer)
    // The form and a new result may have identical dimensions. A resize is not
    // guaranteed when React replaces the score node or clears an offer.
    const mounts=new MutationObserver(()=>{
      if(offer.querySelector('.match-dial')!==dial)measure()
    })
    mounts.observe(offer,{childList:true,subtree:true})
    window.addEventListener('pointermove',move)
    frame=requestAnimationFrame(draw)
    root.classList.add('motion-ready')
    return ()=>{dot.style.removeProperty('opacity');dot.style.removeProperty('box-shadow');dust.width=1;dust.height=1;root.classList.remove('motion-ready');mounts.disconnect();observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('pointermove',move);ctx.clearRect(0,0,w,h)}
  })
  return ()=>mm.revert()
 },[lang])
 return <canvas className="current-field" ref={ref} aria-hidden="true"/>
}


