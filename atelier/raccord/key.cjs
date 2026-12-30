const fs=require('fs'),{spawnSync}=require('child_process'),path=require('path')
const dir=path.join(__dirname,'keyed')
fs.mkdirSync(dir,{recursive:true})
const {PNG}=require('pngjs')
const files=fs.readdirSync(path.join(__dirname,'rgb')).filter(f=>f.endsWith('.png')).sort()
const limit=(v,min=0,max=1)=>Math.min(max,Math.max(min,v))
const pose=JSON.parse(fs.readFileSync('src/folio/pose.json','utf8'))
pose.feet=pose.feet.slice(0,51)
const take=Array.from({length:59},(_,i)=>i+1)
const label=i=>String(i).padStart(3,'0')+'.png'
fs.copyFileSync(path.join(__dirname,'..','keyed','050.png'),path.join(dir,'050.png'))
for(const [index,n] of take.entries()){
 const file=files[n]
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
 const soles=[]
 for(const start of [0,252]){
  const points=[]
  for(let x=start;x<start+252;x++)for(let y=845;y>=726;y--){
   const j=4*(y*w+x)
   if(p[j+3]>185&&p[j]>130&&p[j+2]>90){points.push([x,y]);break}
  }
  if(!points.length)throw Error('Missing shoe: '+file)
  soles.push(Math.round(points.reduce((s,j)=>s+j[0],0)/points.length),Math.max(...points.map(j=>j[1])))
 }
 pose.feet.push(soles)
 fs.writeFileSync(path.join(dir,label(index+51)),PNG.sync.write(pic,{deflateLevel:2,filterType:1}))
}
pose.frames=110
pose.timing=[[0,0],[.12,12],[.32,27],[.49,43],[.54,50],[.79,79],[.96,104],[1,109]]
console.log('contacts',pose.feet.filter((_,i)=>i>=50&&i%10===0),pose.feet[109])
fs.writeFileSync(path.join(__dirname,'pose.json'),JSON.stringify(pose))
