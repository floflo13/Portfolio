const fs=require('fs'),{spawnSync}=require('child_process'),path=require('path')
const dir=path.join(__dirname,'keyed')
fs.mkdirSync(dir,{recursive:true})
const {PNG}=require('pngjs')
const files=fs.readdirSync(path.join(__dirname,'rgb')).filter(f=>f.endsWith('.png')).sort()
const limit=(v,min=0,max=1)=>Math.min(max,Math.max(min,v))
for(const file of files.slice(0,90)){
 const pic=PNG.sync.read(fs.readFileSync(path.join(__dirname,'rgb',file)))
 const {width:w,height:h,data:p}=pic
 let left=w,right=0,top=h,btm=0
 const mask=new Uint8Array(w*h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(y*w+x)
  const r=p[i],g=p[i+1],b=p[i+2]
  const detail=g-Math.max(r,b)
  const a=limit(1-(detail-6)/83)
  mask[y*w+x]=Math.round(255*a)
  if(detail>1)p[i+1]=Math.min(g,Math.round((r+b)/2+1))
  if(a<.97&&a>.03){
    p[i+2]=limit(b-40*(1-a),0,255)
    p[i+1]=Math.min(p[i+1],(r+p[i+2])/2+1)
  }
  if(a>.6){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);btm=Math.max(btm,y)}
 }
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const j=y*w+x
   const smooth=(mask[j]*4+mask[j-1]+mask[j+1]+mask[j-w]+mask[j+w])/8
   p[j*4+3]=Math.round(255*limit((smooth-10)/241))
 }
 for(let j=0;j<w*h;j++)if(j<w||j>=w*(h-1)||j%w===0||j%w===w-1)p[j*4+3]=0
 if(Number(file.slice(0,-4))%10===0)console.log(file,left,right,top,btm)
 fs.writeFileSync(path.join(dir,file),PNG.sync.write(pic,{deflateLevel:2,filterType:1}))
}
