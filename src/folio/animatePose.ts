import { frames, groupSize, width, height, timing, feet } from './pose.json'

// Anchor the actual foot plant and fist closure to the scroll-driven energy rise.
export function poseFrame(progress:number){
  const p=Math.max(0,Math.min(1,progress))
  for(let i=1;i<timing.length;i++){
    const [a,from]=timing[i-1], [b,to]=timing[i]
    if(p<=b)return Math.round(from+(to-from)*(p-a)/(b-a))
  }
  return frames-1
}

export function animatePose(person:HTMLElement){
  const canvas=person.querySelector<HTMLCanvasElement>('.stance')!
  const ctx=canvas.getContext('2d')
  const count=Math.ceil(frames/groupSize)
  const sheets=new Map<number,HTMLImageElement>()
  const pending=new Set<number>(),failed=new Set<number>()
  let target=0,displayed=-1,direction=1,active=false,destroyed=false

  function paint(){
    if(!ctx||target===displayed||!active)return
    let nearest=-1
    for(const id of sheets.keys()){
      const n=Math.max(id*groupSize,Math.min(target,(id+1)*groupSize-1))
      if(nearest<0||Math.abs(n-target)<Math.abs(nearest-target))nearest=n
    }
    if(nearest<0||nearest===displayed)return
    if(Math.abs(nearest-target)>groupSize && displayed>=0)return
    if(displayed>=0&&Math.abs(nearest-target)>=Math.abs(displayed-target))return
    const sheet=sheets.get(Math.floor(nearest/groupSize))!
    ctx.clearRect(0,0,width,height)
    // Track both shoe contacts independently, fading when the foot lifts.
    const [lx,ly,rx,ry]=feet[nearest]
    for(const [x,y,floor] of [[lx,ly,816],[rx,ry,827]]){
      const lift=Math.max(0,floor-y)
      ctx.save()
      ctx.translate(x,Math.max(y+2,floor-3))
      ctx.scale(83+lift,12+lift*.28)
      const shade=ctx.createRadialGradient(0,0,0,0,0,1)
      shade.addColorStop(0,'rgba(26,12,6,.52)')
      shade.addColorStop(1,'rgba(26,12,6,0)')
      ctx.globalAlpha=Math.max(.24,1-lift/32)
      ctx.fillStyle=shade
      ctx.fillRect(-1,-1,2,2)
      ctx.restore()
    }
    ctx.drawImage(sheet,(nearest%groupSize)*width,0,width,height,0,0,width,height)
    displayed=nearest
    canvas.dataset.frame=String(nearest)
    person.classList.add('in-motion')
  }

  // At most six strips retained. Change priority immediately when scrolling backwards.
  function buffer(){
    if(!active||destroyed||!ctx)return
    const center=Math.floor(target/groupSize)
    const needed=[0,1,-1,2,-2,3].map(d=>center+d*direction).filter(n=>n>=0&&n<count)
    for(const id of sheets.keys())if(!needed.includes(id))sheets.delete(id)
    for(const id of needed){
      if(pending.size>=3)break
      if(sheets.has(id)||pending.has(id)||failed.has(id))continue
      pending.add(id)
      const image=new Image()
      image.src='/images/pose/strip-'+id+'.webp'
      image.decode().then(()=>{
        if(!destroyed&&active&&image.naturalWidth===groupSize*width)sheets.set(id,image)
        else if(image.naturalWidth!==groupSize*width)failed.add(id)
      }).catch(()=>failed.add(id)).finally(()=>{
        pending.delete(id)
        buffer()
        paint()
      })
    }
  }
  const observer=new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting
    if(active){failed.clear();buffer();paint()}
    else sheets.clear()
  },{rootMargin:'110% 0px'})
  observer.observe(person.closest('.skill-theatre')!)
  return {
    seek(progress:number){
      const next=poseFrame(progress)
      if(next===target)return
      direction=next>target?1:-1
      target=next
      buffer()
      paint()
    },
    dispose(){
      destroyed=true
      active=false
      observer.disconnect()
      sheets.clear()
      person.classList.remove('in-motion')
    }
  }
}
