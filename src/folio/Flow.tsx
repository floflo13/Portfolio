import {useLayoutEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

type Shape='ribbon'|'rocket'|'wave'|'globe'|'ring'|'years'|'bars'|'voice'|'finish'|'cross'|'chart'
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
export function Flow(){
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
    const years=['2018','2020','2024','Merci !'].map(digits)
    const cases=Array.from(root.querySelectorAll<HTMLElement>('.sg-case'))
    const epochs=Array.from(root.querySelectorAll<HTMLElement>('.epoch'))
    const target=(sel:string)=>root.querySelector<HTMLElement>(sel)!
    let w=0,h=0,compact=false,count=0,frame=0,last=0,scroll=scrollY,px=0,py=0,mx=0,my=0
    const stops:Stop[]=[]
    const top=(el:HTMLElement)=>el.getBoundingClientRect().top+scrollY
    let previous=-1,wasLight=false
    function measure(){
      previous=-1
      w=canvas.clientWidth;h=canvas.clientHeight
      compact=w<=900
      count=compact?1850:3400
      const ratio=Math.min(1.6,devicePixelRatio)
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
        canvas.width=w*ratio;canvas.height=h*ratio
      }
      ctx!.setTransform(ratio,0,0,ratio,0,0)
      stops.length=0
      const add=(at:number,shape:Shape,x:number,y:number,size:number,power:number,year?:number)=>stops.push({at,shape,x:x*w,y:y*h,size,power,year})
      const start=top(target('.sg-heading'))
      add(0,'ribbon',.6,.7,w,0)
      add(start-h*.57,'ribbon',.56,.52,w*1.25,.84)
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
          add(at+h*.17,shape,pos,center-.13,span,1)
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
      add(top(skill)-.36*h,'ring',.5,.68,w*.84,.76)
      add(top(skill),'ring',.5,.57,w*.67,.18)
      add(top(skill)+skill.offsetHeight-h,'ring',.5,.57,w*.67,.18)
      add(top(target('.history'))-h*.42,'ribbon',.48,.5,w*1.25,.57)
      epochs.forEach((el,i)=>{
        const x=compact?.5:.266
        const size=w*(compact?.7:.36)
        if(compact){
          const mid=top(el)+el.querySelector('time')!.offsetHeight/2+Math.max(60,(el.offsetHeight-el.querySelector('time')!.offsetHeight-44-el.querySelector('.epoch-copy')!.getBoundingClientRect().height)/2)
          add(mid-h*.67,'years',x,.67,size,.96,i)
          add(mid-h*.2,'years',x,.2,size,.96,i)
          add(mid,'years',x,0,size,0,i)
        }else{
          add(top(el)-h*.28,'years',x,.54,size,1,i)
          add(top(el)+el.offsetHeight-h*.72,'years',x,.46,size,1,i)
        }
      })
      const chat=target('.interview')
      add(top(chat)-h*.4,'voice',.58,.52,w*.91,.72)
      add(top(chat)+chat.offsetHeight*.5-h*.5,'voice',.66,.55,w*.73,.36)
      const end=target('.merci'),mid=top(end)+end.offsetHeight/2
      const size=Math.min(w*(compact?.7:.45),h*1.14)
      add(mid-h*.68,'years',.5,.68,size,1,3)
      add(mid-h*.28,'years',.5,.28,size,1,3)
      add(mid,'years',.5,0,size,0,3)
      stops.sort((a,b)=>a.at-b.at)
      scroll=scrollY
    }
    const aPoint=[0,0,0],bPoint=[0,0,0]
    function project(s:Stop,i:number,time:number,out:number[]){
      const u=i/count,v=(i%21)/21,t=u*tau
      let x=0,y=0,z=0
      switch(s.shape){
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
    function draw(now:number){
     frame=requestAnimationFrame(draw)
     if(now-last< (compact?31:15))return
     last=now
     scroll+=.27*(scrollY-scroll)
     mx+=.07*(px-mx);my+=.07*(py-my)
     let k=1
     while(k<stops.length-1 && scroll>stops[k].at)k++
     const a=stops[k-1],b=stops[k]
     const q=clamp((scroll-a.at)/Math.max(1,b.at-a.at)),p=q*q*(3-2*q)
     const spread=(a.shape===b.shape&&a.year===b.year?0:Math.sin(p*Math.PI)*(a.shape===b.shape?.3:.65))
     const power=mix(a.power,b.power,p)
     const day=document.body.classList.contains("day")
     const idle=Math.abs(scroll-previous)<.08 && day===wasLight
     if(idle && (power<.005 || (a.shape===b.shape && (a.shape==="years"||a.shape==="ring"))))return
     previous=scroll
     wasLight=day
     ctx!.clearRect(0,0,w,h)
     if(power<.005||scroll>stops[stops.length-1].at+h)return
     const light=document.body.classList.contains('day')
     const colors=light?['#a25a31','#722810','#311709']:['#e78a46','#ffcc96','#fff2dd']
     const time=now*.001
     for(let i=0;i<count;i++){
       project(a,i,time,aPoint);project(b,i,time,bPoint)
       const z=mix(aPoint[2],bPoint[2],p)
       const x=mix(aPoint[0],bPoint[0],p)+spread*Math.sin(i*42.1)*w*.12
       const y=mix(aPoint[1],bPoint[1],p)+spread*Math.cos(i*13.4)*h*.16
       const size=(compact?1.45:1.75)+z*.72+spread*(i%9===1?2:0)
       ctx!.globalAlpha=clamp(power*(.65+.32*z))
       ctx!.fillStyle=colors[z>.65?2:z>0?1:0]
       ctx!.fillRect(x,y,size,size)
     }
     if(a.shape==='globe'&&b.shape==='globe')pins(ctx!,mix(a.x,b.x,p),mix(a.y,b.y,p),a.size,p,1,day)
     else if(b.shape==='globe')pins(ctx!,b.x,b.y,b.size,0,clamp((p-.75)*4),day)
     else if(a.shape==='globe')pins(ctx!,a.x,a.y,a.size,1,clamp(1-p*5),day)
    }
    function move(e:PointerEvent){px=e.clientX/w-.5;py=e.clientY/h-.5}
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(root);observer.observe(canvas)
    window.addEventListener('pointermove',move)
    frame=requestAnimationFrame(draw)
    root.classList.add('motion-ready')
    return ()=>{root.classList.remove('motion-ready');observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('pointermove',move);ctx.clearRect(0,0,w,h)}
  })
  return ()=>mm.revert()
 },[])
 return <canvas className="current-field" ref={ref} aria-hidden="true"/>
}


