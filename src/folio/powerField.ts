// Both layers share the portrait's coordinate system (feet at y=600).
export function powerField(el:HTMLElement,progress:()=>number,desktop:boolean){
 const flame=el.querySelector<HTMLCanvasElement>('.plasma')!
 const arcs=el.querySelector<HTMLCanvasElement>('.discharge')!
 // The soft plume is stretched by CSS. Keep the crisp arc layer separate.
 flame.width=desktop?156:240
 flame.height=desktop?182:280
 arcs.width=desktop?720:1080
 arcs.height=desktop?840:1260
 const back=flame.getContext('2d'),front=arcs.getContext('2d')
 if(!back||!front)return ()=>{}
 const night=()=>document.body.classList.contains('day')?0:1
 let mix=night()
 const w=flame.width,h=flame.height
 const frame=back.createImageData(w,h)
 const noise=new Float32Array(65536)
 let seed=127
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<noise.length;i++)noise[i]=rnd()
 function n(x:number,y:number){
   const a=Math.floor(x),b=Math.floor(y),k=(a+(b<<8))&65535
   const fx=x-a,fy=y-b,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy)
   return (1-v)*(noise[k]*(1-u)+noise[(k+1)&65535]*u)+v*(noise[(k+256)&65535]*(1-u)+noise[(k+257)&65535]*u)
 }
 const clamp=(v:number)=>Math.min(1,Math.max(0,v))
 function plume(t:number,p:number){
   const pixels=frame.data
   const breath=.79+.045*Math.sin(t*3)+.29*p
   for(let j=0;j<h;j++){
     const y=(j/h-.5)*1.4+.5
     const edge=clamp((1.04-y)*17)*clamp((y+.195)*5)
     const width=(.115+.056*p*clamp((y-.4)*2)+.122*Math.sin(Math.PI*clamp((y+.09)*.98)))*breath
     for(let i=0;i<w;i++){
       const x=(i/w-.5)*1.2
       const k=(j*w+i)*4
       if(!edge||Math.abs(x)>.5){pixels[k+3]=0;continue}
       const drift=n(x*6+31,y*4+t*2)-.5
       const f=x+drift*.088
       const v=y*6+t*3.4
       const heat=.59*n(f*22+33,v)+.27*n(f*41+8,v*2.2)+.14*n(f*91,v*4)
       const a=width-Math.abs(x)+.29*(heat-.49)+.11*drift-.15*clamp((.14-y)*3.2)
       const intensity=clamp(.17+4.4*a+heat*.32)
       const rim=clamp(1-Math.abs(a-.017)*58)
       const white=intensity*intensity*intensity
       pixels[k]=192+63*intensity
       pixels[k+1]=108+111*intensity+rim*20-23*mix
       pixels[k+2]=79+118*intensity+rim*21-29*mix
       pixels[k+3]=edge*(42+18*mix+rim*36+white*23)*clamp((a+.105)*8)
     }
   }
   back!.putImageData(frame,0,0)
 }
 function bolt(t:number,side:number,id:number,boost:number){
   const c=front!
   const age=t*.72+id*.32,cycle=Math.floor(age),life=age-cycle
   seed=419+cycle*137+id*1977
   const opacity=Math.sin(Math.PI*life)**1.85
   const start=id<2?50+rnd()*104:284+rnd()*143
   const length=Math.min(593-start,135+rnd()*98)
   const phase=rnd()*6.28
   const points:number[][]=[]
   const path=new Path2D()
   const branch=new Path2D()
   for(let i=0;i<=62;i++){
     const f=i/62,y=start+length*f
     const dist=52+58*Math.sin(Math.PI*y/600)+clamp((boost-1)/.24)*clamp((y-310)/235)*52+Math.sin(f*6+phase)*23+Math.sin(f*17+phase)*12
     const x=side*(dist+16*Math.sin(Math.PI*f)+Math.sin(f*38+phase)*7+12*(rnd()-.5)+Math.cos(t*10+f*10)*6)
     const py=y+(rnd()-.5)*11
     points.push([x,py])
     if(!i)path.moveTo(x,py)
     else path.lineTo(x,py)
   }
   for(let j=0;j<4;j++){
     let [x,y]=points[Math.floor(52*rnd())]
     branch.moveTo(x,y)
     const dir=rnd()>.23?side:-side
     const dy=rnd()*10-4
     for(let i=0;i<12;i++){
       x+=dir*(rnd()*10-1);y+=dy+(rnd()-.5)*12
       branch.lineTo(x,y)
       if(i===5){branch.lineTo(x+dir*11,y-5);branch.lineTo(x+dir*18,y-19);branch.moveTo(x,y)}
     }
   }
   const stroke=(line:Path2D,color:string,size:number,a:number)=>{
     c.globalAlpha=clamp(opacity*a*boost);c.strokeStyle=color;c.lineWidth=size;c.stroke(line)
   }
   const copper='rgb('+Math.round(148+107*mix)+','+Math.round(80+105*mix)+','+Math.round(53+83*mix)+')'
   stroke(path,copper,9,.07)
   stroke(path,copper,4,.2)
   stroke(path,copper,2.4,.78)
   stroke(branch,copper,1.1,.58)
   stroke(branch,'#fff7ef',.55,.65)
   stroke(path,'#fff7ef',1.25,1.2)
   // A narrow highlight travels along the existing filament.
   const run=(t*1.42+id*.37)%1
   const glint=new Path2D()
   const head=Math.floor(run*54)
   for(let j=0;j<=8;j++){
     const [x,y]=points[head+j]
     if(j===0)glint.moveTo(x,y)
     else glint.lineTo(x,y)
   }
   const shine=.45+.55*Math.sin(t*9+id)**2
   stroke(glint,'#ffe2c9',6,.35*shine)
   stroke(glint,'white',2.1,shine*1.65)
   const [sx,sy]=points[head+5]
   const glow=c.createRadialGradient(sx,sy,0,sx,sy,10)
   glow.addColorStop(0,'white');glow.addColorStop(.24,'#fff4debe');glow.addColorStop(1,'#ffb08100')
   c.fillStyle=glow;c.globalAlpha=opacity*shine;c.fillRect(sx-10,sy-10,20,20)
 }
 let previous=-1
 function paint(t:number){
   mix+=(night()-mix)*.14
   if(Math.abs(mix-night())<.005)mix=night()
   const p=clamp(progress())
   if(p!==previous){
   previous=p
   const strength=p*p*(3-2*p)
   const level=1.11-1.30*strength
   // The reveal follows the same reversible GSAP playhead as the skills.
   const fade=clamp(p*2.7)
   flame.style.opacity=String(fade*(.53+.47*p))
   arcs.style.opacity=String(fade*(.35+.65*p))
   const mask='linear-gradient(to bottom,transparent '+(level*100/1.4-6)+'%,black '+(level*100/1.4+22)+'%)'
   flame.style.maskImage=arcs.style.maskImage=mask
   }
   if(p<.001)return
   plume(t*.63+p*.46,p)
   const c=front!
   c.setTransform(arcs.width/720,0,0,arcs.height/840,arcs.width/2,arcs.height/7)
   c.clearRect(-360,-120,720,840)
   c.lineJoin='round';c.lineCap='round'
   for(let i=0;i<4;i++)bolt(t+p*.75,i%2?1:-1,i,1+.24*p)
   const dust=mix>.5?'#ffbf95':'#ad643f'
   for(let i=0;i<54;i++){
     const f=(t*(.21+noise[i]*.32)+noise[i+124]+p*.37)%1
     const side=i%2?1:-1
     const x=side*(37+noise[i+255]*126+f*84+Math.sin(f*8+i)*19)
     const y=610-f*707
     c.globalAlpha=Math.sin(f*Math.PI)*.9
     c.fillStyle=i%3?dust:'#fffde1'
     c.beginPath();c.ellipse(x,y,.6+noise[i]*1.3,1+noise[i]**4*12,side*.26,0,Math.PI*2);c.fill()
   }
 }
 // On desktop the two energy canvases keep their final frame during the exit.
 // Resume the very same effect when scrolling back to the portrait.
 let raf=0,last=0
 function tick(now:number){
   if(now-last>32){last=now;paint(now*.001)}
   raf=requestAnimationFrame(tick)
 }
 const observer=new IntersectionObserver(([entry])=>{
   cancelAnimationFrame(raf)
   if(entry.isIntersecting&&(!desktop||entry.intersectionRatio>=.5))raf=requestAnimationFrame(tick)
 },{threshold:desktop?[0,.5]:0})
 observer.observe(desktop?el.querySelector('.orbit-stage')!:flame)
 return ()=>{observer.disconnect();cancelAnimationFrame(raf)}
}