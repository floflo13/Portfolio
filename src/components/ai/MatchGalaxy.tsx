import { tr } from '@/i18n';
import { useLayoutEffect, useRef } from 'react';
import type { DetectedConcept } from '@/lib/jobMatch';

type Props = {
  score: number | null;
  items: DetectedConcept[];
  active: number;
  focused: boolean;
  onBack: () => void;
  onSelect: (index: number) => void;
};
type Pen = CanvasRenderingContext2D;
type Point = { x: number; y: number };
const tau = Math.PI * 2;
const clamp = (x:number) => Math.min(1, Math.max(0, x));
const ease = (x:number) => 1 - (1-clamp(x))**3;
const labels = {match:'Démontrée',transfer:'Transférable',gap:'Non démontrée'};

// Percentage coordinates are shared by the accessible HTML controls and the drawing.
const slots = [
  [14,12], [76,15], [81,42], [20,47], [21,73], [78,69], [50,85],
];
const layouts = [[],[2],[3,2],[0,2,4],[0,1,4,5],[0,1,2,3,6],[0,1,2,3,4,5],[0,1,2,3,4,5,6]];
function position(id:number, mobile:boolean) {
  const [x,y] = slots[id];
  if (!mobile) return {x,y};
  return {x:[20,80,87,13,16,84,50][id], y:[16,16,51,51,81,81,91][id]};
}

function glow(c:Pen,x:number,y:number,r:number,color:string,power:number) {
  const gradient=c.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,color);
  gradient.addColorStop(.24,color+'72');
  gradient.addColorStop(1,color+'00');
  c.globalAlpha=clamp(power);
  c.fillStyle=gradient;
  c.fillRect(x-r,y-r,2*r,2*r);
}
function star(c:Pen,x:number,y:number,r:number,color:string,day:boolean,alpha=1) {
  glow(c,x,y,8*r,color,.46*alpha);
  glow(c,x,y,3*r,color,.96*alpha);
  c.fillStyle=day?color:'#fffaf3';
  c.globalAlpha=alpha;
  c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
  c.fillStyle='#fff';
  c.beginPath(); c.arc(x,y,r*.54,0,tau); c.fill();
}
function randomSource(seed=94287) {
  let n=seed;
  return () => { n=(Math.imul(n,1664525)+1013904223)>>>0; return n/4294967296; };
}

// A spiral density map in local coordinates. Cache the faint dust and animate
// the whole tilted plane independently from the bright foreground sparks.
function makeDust(radius:number,day:boolean,ratio:number) {
  const layer=document.createElement('canvas');
  const extent=radius*4;
  layer.width=layer.height=Math.ceil(extent*2*Math.min(ratio,1.55));
  const pen=layer.getContext('2d')!;
  const scale=layer.width/(2*extent);
  pen.setTransform(scale,0,0,scale,layer.width/2,layer.height/2);
  const rnd=randomSource();
  const colors=day?['#ba2c10','#db4a1b','#812514','#ce6c45']:['#fa4916','#ff7443','#ffbd97','#fff4e6'];
  const noise=()=>rnd()+rnd()+rnd()-1.5;
  pen.globalCompositeOperation=day?'source-over':'lighter';
  // Several narrow, broken ridges in each spiral arm, with a much wider cloud of gas.
  for(let arm=0;arm<5;arm++){
    const start=arm*1.257+noise()*.3;
    const reach=arm%2?2.75:1.75;
    for(let i=0;i<11500;i++){
      const u=rnd()**1.26;
      const distance=radius*(1+u*reach);
      const clump=.55+.23*Math.sin(16*u+arm*12)+.19*Math.sin(u*29+arm);
      const fine=i%5<2;
      const azimuth=start+Math.log(1+u*2.7)*1.78;
      const angle=azimuth+noise()*(fine?.053:.28)+.067*Math.sin(arm+u*11)+.046*(i%3);
      const x=Math.cos(angle)*distance, y=Math.sin(angle)*distance;
      const opacity=(1-u**1.3)*clamp((distance/radius-1)*6);
      if(i%67===0) glow(pen,x,y,radius*(.1+rnd()*.4),colors[arm%2],opacity*.036*(day?.55:1));
      const bright=rnd();
      pen.globalAlpha=clamp(opacity*(.25+bright**3*.94)*(day?.60:.75)*(.62+clump*.54));
      pen.fillStyle=colors[Math.floor(bright**2*3.99)];
      const size=(.32+rnd()**4*1.22)*Math.min(1.25,Math.max(.82,radius/94));
      pen.fillRect(x,y,size,size);
      if(i%132===0)glow(pen,x,y,size*6,colors[2],.54*opacity);
    }
  }
  return layer;
}

// Foreground streamers and connecting branches; painted once at each layout change.
function nebula(c:Pen,w:number,h:number,nodes:Point[],day:boolean) {
  const rnd=randomSource(), color=day?'#bf3210':'#ff6231';
  const unit=Math.min(w/750,1.35);
  function trail(a:Point,b:Point,control:Point,last:Point,weight:number,blur=false){
    const paths=Array.from({length:9},()=>[(rnd()-.5)*.24,(rnd()-.5)*.34]);
    const grid=(t:number,d1:number,d2:number)=>{
      const s=1-t;
      return {
        x:w*(a.x*s**3+3*(control.x+d1*.3)*s*s*t+3*(last.x+d2*.2)*s*t*t+b.x*t**3),
        y:h*(a.y*s**3+3*(control.y+d1)*s*s*t+3*(last.y+d2)*s*t*t+b.y*t**3)
      };
    };
    for(let i=0;i<paths.length;i++){
      const [d1,d2]=paths[i];
      c.beginPath();
      c.moveTo(w*a.x,h*a.y);
      c.bezierCurveTo(w*(control.x+d1*.3),h*(control.y+d1),w*(last.x+d2*.2),h*(last.y+d2),w*b.x,h*b.y);
      c.strokeStyle=color;
      c.globalAlpha=weight*(blur?.055:.34);
      c.lineWidth=blur?1.5:rnd()*.74+.15;
      c.stroke();
    }
    for(let i=0;i<(blur?410:860);i++){
      const [d1,d2]=paths[i%paths.length],t=rnd();
      const p=grid(t,d1,d2);
      const x=p.x+(rnd()-.5)*w*.028,y=p.y+(rnd()+rnd()-1)*h*(blur?.094:.037);
      const v=rnd()**5;
      const intensity=weight*(.22+.78*rnd())*(blur?.78:.66);
      if(blur){
        const r=(.72+v*6)*unit;
        glow(c,x,y,4*r,color,intensity*.22);
        c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.globalAlpha=intensity*.61;c.fill();
      }else{
        const r=(.6+v*1.66)*unit;
        c.fillStyle=v>.35&&!day?'#ffdab9':color;
        c.globalAlpha=intensity;
        c.fillRect(x,y,r,r);
        if(i%19===0) glow(c,x,y,r*8,color,.39*weight);
      }
    }
  }
  const p=(x:number,y:number)=>({x,y});
  trail(p(-.14,.86),p(.84,1.06),p(.22,.74),p(.38,1.24),.56,true);
  trail(p(-.15,.22),p(.53,.87),p(.45,.14),p(.03,.61),.38);
  trail(p(.51,.89),p(1.11,.63),p(.53,.64),p(.85,1.12),.34);
  trail(p(-.12,.62),p(.7,.12),p(.27,.44),p(.27,.28),.41);
  for(const node of nodes){
    const x=node.x/w,y=node.y/h;
    const sx=x<.5?-1:1, sy=y<.49?-1:1;
    const dest=p(x+sx*.31,y+sy*.14);
    trail(p(x,y),dest,p(x-sx*.04,y+sy*.14),p(x+sx*.23,y-sy*.06),.26);
  }
}

type Track = (t:number) => Point;
function pathBetween(a:Point,b:Point,bend:number):Track {
  const dx=b.x-a.x,dy=b.y-a.y;
  return t=>{
    const f=Math.sin(t*tau)*bend;
    return {x:a.x+dx*t-dy*f,y:a.y+dy*t+dx*f};
  };
}

// Sample a sequence of cubic curves at roughly equal distances. The travelling
// signal keeps its speed through a fork, including on the tall mobile canvas.
function through(start:Point,...sections:[Point,Point,Point][]):Track {
  const points=[start], lengths=[0];
  let total=0, previous=start;
  for(const [a,b,end] of sections){
    const from=previous;
    for(let i=1;i<=42;i++){
      const t=i/42, s=1-t;
      const p={
        x:from.x*s**3+3*s*s*t*a.x+3*s*t*t*b.x+t**3*end.x,
        y:from.y*s**3+3*s*s*t*a.y+3*s*t*t*b.y+t**3*end.y,
      };
      total+=Math.hypot(p.x-previous.x,p.y-previous.y);
      lengths.push(total);
      points.push(p);
      previous=p;
    }
  }
  return u=>{
    const d=total*clamp(u);
    let lo=0, hi=points.length-1;
    while(hi>lo+1) {
      const mid=(lo+hi)>>1;
      if(lengths[mid]<d)lo=mid;
      else hi=mid;
    }
    const a=points[lo], b=points[hi], t=(d-lengths[lo])/(lengths[hi]-lengths[lo]||1);
    return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
  };
}

// A single irregular arbor. Only draw a shared stem once, even when both leaves
// are present. The paths used for pulses still travel the entire stem.
function synapses(w:number,h:number,nodes:Point[],layout:number[],day:boolean,c:Pen,r:number) {
  const p=(x:number,y:number)=>({x:w*x,y:h*y});
  const west=p(.294,.335), east=p(.668,.354), south=p(.501,.793);
  const A=p(.362,.589), B=p(.545,.265), C=p(.636,.586);
  const stemW=through(A,[p(.296,.54),p(.34,.394),west]);
  const stemE=through(B,[p(.607,.25),p(.602,.391),east]);
  const stemS=through(C,[p(.593,.699),p(.523,.676),south]);
  const stems=[stemW,stemE,stemS];
  const trunks=[0,1,1,0,2,2,2];
  const drawn=new Set<Track>();
  const copper=day?'#98351c':'#f18a57';
  const traces:Track[]=[];
  const join=(track:Track,strength:number,depth=1)=>{
    if(drawn.has(track))return;
    const hue=day?copper:traces.length%3===0?'#e77b51':'#ffbf90';
    drawThreads(c,track,hue,r*strength,day,depth,true);
    drawn.add(track);
    traces.push(track);
  };
  const tracks=nodes.map((node,i)=>{
    const id=layout[i];
    const stem=stems[trunks[id]];
    join(stem,.85,.85);
    let leaf:Track;
    switch(id){
      case 0:
        leaf=through(west,[p(.274,.238),p(.116,.31),node]);break;
      case 1:
        leaf=through(east,[p(.696,.30),p(.658,.161),node]);break;
      case 2:
        leaf=through(east,[p(.72,.35),p(.737,.491),node]);break;
      case 3:
        leaf=through(west,[p(.307,.411),p(.264,.444),node]);break;
      case 4:
        leaf=through(south,[p(.422,.644),p(.304,.619),node]);break;
      case 5:
        leaf=through(south,[p(.537,.733),p(.586,.721),p(.641,.652)],
          [p(.702,.576),p(.752,.594),node]);break;
      default:
        leaf=through(south,[p(.491,.818),p(.502,.831),node]);break;
    }
    join(leaf,[.86,1.12,.62,.94,1.35,.72,.44][id]);
    const split=id===6?.79:id===4||id===5?.38:.47;
    return (t:number)=>t<split?stem(t/split):leaf((t-split)/(1-split));
  });
  const bySlot=(id:number)=>nodes[layout.indexOf(id)];
  // Lateral axons: these connect actual neighbouring nodes, never empty slots.
  if(bySlot(0)&&bySlot(3))
    join(through(bySlot(0),[p(.14,.28),p(.055,.20),p(.117,.319)],
      [p(.145,.365),p(.219,.36),bySlot(3)]),1.6,.38);
  if(bySlot(3)&&bySlot(4))
    join(through(bySlot(3),[p(.269,.514),p(.363,.597),bySlot(4)]),1.15,.59);
  if(bySlot(6)&&bySlot(4))
    join(through(bySlot(6),[p(.429,.72),p(.303,.901),bySlot(4)]),1.18,.66);
  if(bySlot(5)&&bySlot(2))
    join(through(bySlot(5),[p(.699,.53),p(.62,.605),bySlot(2)]),.89,.59);
  if(bySlot(1)&&bySlot(2))
    join(through(bySlot(1),[p(.841,.22),p(.746,.332),bySlot(2)]),1.07,.42);
  if(bySlot(6)&&bySlot(5))
    join(through(bySlot(6),[p(.558,.709),p(.688,.869),bySlot(5)]),1.42,.51);
  if(bySlot(3)&&bySlot(6))
    join(through(bySlot(3),[p(.314,.64),p(.48,.6),bySlot(6)]),1.05,.74);
  if(bySlot(0)&&bySlot(1))
    join(through(west,[p(.304,.25),p(.384,.069),p(.541,.15)],
      [p(.6,.18),p(.664,.269),bySlot(1)]),1.2,.26);
  if(bySlot(6)){
    join(through(stemS(.41),[p(.555,.671),p(.496,.694),bySlot(6)]),.65,.83);
    join(through(bySlot(6),[p(.414,.688),p(.476,.703),A]),.9,.55);
  }
  return {tracks,traces};
}

function drawThreads(c:Pen,track:Track,color:string,unit:number,day:boolean,depth=1,filament=false) {
  const a=track(0),b=track(1);
  const rnd=randomSource(94287+Math.round(b.x*53+a.y*31+unit*10));
  const angle=Math.atan2(b.y-a.y,b.x-a.x);
  const nx=-Math.sin(angle),ny=Math.cos(angle);
  // Secondary routes are separate hairlines, with no superimposed luminous core.
  const strands=filament?13:22;
  for(let i=0;i<strands;i++){
    const amp=!filament&&i<3?0:(rnd()-.5)*unit*(filament?.91:.76);
    const phase=rnd()*tau;
    c.beginPath();
    for(let j=0;j<=54;j++){
      const t=j/54, p=track(t);
      const drift=amp*Math.sin(t*Math.PI)*(1+.6*Math.sin(phase+t*6));
      const x=p.x+nx*drift,y=p.y+ny*drift;
      c.lineTo(x,y);
      if(rnd()<(filament?.085:.16)){
        const d=(rnd()-.5)*unit*.135;
        c.fillStyle=rnd()>.6&&!day?'#ffdab8':color;
        c.globalAlpha=depth*rnd()*(filament?.53:.8);
        const w=.45+rnd()**3*1.2;
        c.fillRect(x+nx*d,y+ny*d,w,w);
      }
    }
    if(filament){
      c.lineWidth=.32+rnd()*.46;
      c.strokeStyle=color;
      c.globalAlpha=depth*(.13+rnd()*.32)*(day?.84:1);
      c.stroke();
      continue;
    }
    c.lineWidth=i===0?10:i===1?4:i===2?1.2:.25+rnd()*.55;
    c.strokeStyle=i===2&&!day?'#ffcea8':color;
    c.globalAlpha=depth*(i===0?.065:i===1?.15:i===2?.8:.1+rnd()*.4)*(day?.76:1);
    c.stroke();
  }
}

// Resample by distance so the pulse doesn't jump in speed at a branch or bend.
const travel = 2.15;
const interval = 5.2;
const smooth = (v:number) => {const t=clamp(v);return t*t*(3-2*t);};
function makeBeam(route:Track) {
  const count=180;
  const raw=Array.from({length:count+1},(_,i)=>route(i/count));
  const lengths=[0];
  for(let i=1;i<=count;i++){
    lengths.push(lengths[i-1]+Math.hypot(raw[i].x-raw[i-1].x,raw[i].y-raw[i-1].y));
  }
  let k=1;
  const points=raw.map((_,i)=>{
    const d=lengths[count]*i/count;
    while(k<count && lengths[k]<d)k++;
    const a=raw[k-1], b=raw[k], f=(d-lengths[k-1])/(lengths[k]-lengths[k-1]||1);
    return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
  });
  const at=(u:number)=>{
    const f=clamp(u)*count, i=Math.min(count-1,Math.floor(f));
    const a=points[i], b=points[i+1];
    return {x:a.x+(b.x-a.x)*(f-i),y:a.y+(b.y-a.y)*(f-i)};
  };
  const rnd=randomSource();
  const sparks=Array.from({length:580},()=>{
    const u=rnd(),p=at(u),scatter=rnd()**2*.22;
    return {u,x:p.x,y:p.y,dx:(rnd()-.5)*scatter,dy:(rnd()-.5)*scatter,
      size:.45+rnd()**3*1.35,alpha:.22+rnd()*.72};
  }).sort((a,b)=>a.u-b.u);
  return {at,points,sparks,age:0,weight:0,from:0};
}

type Beam=ReturnType<typeof makeBeam>;

function paintBeam(c:Pen,beam:Beam,color:string,day:boolean,r:number,opacity:number) {
  const {age,points,at}=beam;
  const weight=beam.weight*opacity;
  if(weight<.003)return;
  const phase=(age%interval)/travel;
  // The light coasts through the middle and decelerates toward the glass.
  const head=smooth(phase), reach=age>=travel?1:head;
  const last=Math.floor(reach*(points.length-1));
  c.save();
  c.lineCap='round';
  c.lineJoin='round';
  c.beginPath();
  c.moveTo(points[0].x,points[0].y);
  for(let i=1;i<=last;i++)c.lineTo(points[i].x,points[i].y);
  const tip=at(reach);
  c.lineTo(tip.x,tip.y);
  c.strokeStyle=color;
  c.lineWidth=13;c.globalAlpha=weight*.06;c.stroke();
  c.lineWidth=6;c.globalAlpha=weight*.18;c.stroke();
  c.lineWidth=3;c.globalAlpha=weight*.44;c.stroke();
  c.strokeStyle=day?color:'#ffe5cd';
  c.lineWidth=1.35;c.globalAlpha=weight*.96;c.stroke();
  for(const s of beam.sparks){
    if(s.u>reach)break;
    const feather=smooth((reach-s.u)*12+clamp((age-travel)*2));
    c.globalAlpha=weight*s.alpha*feather;
    c.fillStyle=s.size>1.3&&!day?'#ffdab6':color;
    c.fillRect(s.x+s.dx*r,s.y+s.dy*r,s.size,s.size);
  }
  if(phase<1.17){
    const power=weight*smooth(phase*6)*(1-smooth((phase-.91)/.26));
    for(let i=14;i>0;i--){
      const p=at(head-i*.0065);
      glow(c,p.x,p.y,5+i*.35,color,power*(.53-i*.035));
    }
    const p=at(head);
    star(c,p.x,p.y,3.8,color,day,power);
  }
  c.restore();
}

// The camera rides the actual sampled synapses. Positions are normalized so
// resizing a viewport in mid-flight doesn't reset the selected destination.
type Pose = {x:number;y:number;zoom:number;detail:number};
const overview:Pose={x:.5,y:.495,zoom:1,detail:0};
function blend(a:number,b:number,q:number){return a+(b-a)*q;}
// The camera travels in arc length along the same paths used by synapses().
// The forward view gives the axon depth. Keep the labels in screen space.
function cameraFlight(start:Pose, previous:number, next:number, tracks:Track[], w:number,h:number){
  const route:Point[]=[];
  const from=tracks[previous],to=tracks[next];
  const backwards=(path:Track):Track=>u=>path(1-u);
  function append(path:Track){
    for(let i=0;i<=120;i++)route.push(path(i/120));
  }
  const origin={x:start.x*w,y:start.y*h};
  const home={x:w*.5,y:h*.495};
  const anchor=(path:Track)=>pathBetween(home,path(0),.038);
  const leaving=from&&Math.hypot(origin.x-from(1).x,origin.y-from(1).y)<w*.005;
  if(leaving) {
    // When two leaves share a stem, turn at their nearest fork.
    if(to&&Math.hypot(from(0).x-to(0).x,from(0).y-to(0).y)<1){
      let fork=.12;
      for(let i=1;i<=95;i++){
        const a=from(i/100),b=to(i/100);
        if(Math.hypot(a.x-b.x,a.y-b.y)>2)break;
        fork=i/100;
      }
      append(u=>from(1-u*(1-fork)));
      append(u=>to(fork+u*(1-fork)));
    }else{
      append(backwards(from));
      append(backwards(anchor(from)));
      if(to){append(anchor(to));append(to);}
    }
  }else if(to){
    append(pathBetween(origin,to(0),.038));
    append(to);
  }else append(pathBetween(origin,home,.035));

  const distances=[0];
  let length=0;
  route.forEach((p,i)=>{
    if(!i)return;
    length+=Math.hypot(p.x-route[i-1].x,p.y-route[i-1].y);
    distances.push(length);
  });
  let index=1;
  const rail=Array.from({length:201},(_,i)=>{
    const d=length*i/200;
    while(distances[index]<d&&index<route.length-1)index++;
    const a=route[index-1],b=route[index];
    const k=(d-distances[index-1])/(distances[index]-distances[index-1]||1);
    return {x:blend(a.x,b.x,k)/w,y:blend(a.y,b.y,k)/h};
  });
  // Round the joins in the sampled curve, preserving both endpoints.
  for(let n=0;n<3;n++){
    const copy=rail.slice();
    for(let i=1;i<200;i++){
      const d=Math.min(4,i,200-i),a=copy[i-d],b=copy[i+d],p=copy[i];
      rail[i]={x:(a.x+2*p.x+b.x)*.25,y:(a.y+2*p.y+b.y)*.25};
    }
  }
  const at=(u:number)=>{
    const f=clamp(u)*200,i=Math.min(199,Math.floor(f)),a=rail[i],b=rail[i+1];
    return {x:blend(a.x,b.x,f-i),y:blend(a.y,b.y,f-i)};
  };
  const returning=next<0;
  const camera=(time:number):Pose=>{
    const q=smooth(time),base=blend(start.zoom,returning?1:2.56,q);
    return {...at(q),zoom:base+(returning?.45:1.75)*Math.sin(Math.PI*q)**2,
      detail:start.detail*(1-smooth(time/.24))+(returning?0:smooth((time-.72)/.28))};
  };
  return Object.assign(camera,{at,distance:length});
}

function ride(ctx:Pen,flight:ReturnType<typeof cameraFlight>,time:number,pose:Pose,w:number,h:number,day:boolean,accent:string){
  const power=smooth(time/.32)*(1-smooth((time-.68)/.32));
  if(power<.001)return;
  ctx.save();
  ctx.translate(w*.5,h*.495);
  ctx.globalCompositeOperation='source-over';
  const unit=Math.min(w,h),q=smooth(time);
  const veil=day?'#f6f7fa':'#08080e';
  ctx.globalAlpha=.65*power;ctx.fillStyle=veil;
  ctx.fillRect(-w,-h,2*w,2*h);
  const light=day?'#bc3713':'#fff0cf';
  if(!day)ctx.globalCompositeOperation='lighter';
  // Perspective projection of filaments offset around the route centreline.
  // Depth stations are fixed in the world. The camera overtakes them in order,
  // so nearby forks spread towards the edges while distant ones stay in view.
  const forward=power*power;
  const heading=flight.at(Math.min(1,q+.13));
  const vx=unit*(heading.x-pose.x)*.51,vy=unit*(heading.y-pose.y)*.45;
  const centre=(u:number,z:number,scale:number)=>{
    const p=flight.at(u);
    const bend=unit*forward*Math.sin((u+q)*5.5)*.064;
    return {
      x:(p.x-pose.x)*w*pose.zoom*scale*(1-.83*forward)+forward*(vx+bend*(scale-1)),
      y:(p.y-pose.y)*h*pose.zoom*scale*(1-.83*forward)+unit*power*(.009+scale*.122)+forward*vy
    };
  };
  const strength=power*(day?.82:1);
  for(let i=33;i>=0;i--){
    const u=i/35+.015,dist=u-q;
    if(dist<-.092)continue;
    const lens=1/(1+dist*9.4),a=i*2.399963;
    const origin=centre(u,dist,lens);
    const limb=unit*lens*(.26+.26*Math.sin(i*9.73)**2);
    const x=origin.x+limb*Math.cos(a),y=origin.y+limb*Math.sin(a)-unit*.1*lens;
    const vis=strength*smooth((dist+.092)/.082)*(.16+.84*clamp(lens*1.6));
    if(vis<.01)continue;
    ctx.globalAlpha=vis*.45;
    ctx.lineWidth=.4+.42*lens;ctx.strokeStyle=i%3?accent:light;
    ctx.beginPath();
    for(let j=0;j<5;j++){
      const delta=.08*Math.sin(i*3+j*5);
      ctx.moveTo(origin.x,origin.y);
      ctx.bezierCurveTo(origin.x+limb*delta,origin.y-limb*(.09+delta),
        x+limb*(.17-delta),y+limb*delta,x,y);
    }
    for(let j=0;j<6;j++){
      const b=j*1.047+i,off=limb*(.23+.6*Math.sin(b*13)**2);
      ctx.moveTo(x,y);ctx.quadraticCurveTo(x+off*.4*Math.cos(b-.45),y+off*.4*Math.sin(b-.45),x+off*Math.cos(b),y+off*Math.sin(b));
    }
    ctx.stroke();
    if(Math.abs(x)<w*.6&&Math.abs(y)<h*.58)star(ctx,x,y,Math.min(9,1.3+2.6*lens),accent,day,vis);
  }
  ctx.beginPath();
  for(let i=0;i<420;i++){
    const u=i/420;
    const z=u-q;
    if(z<-.095)continue;
    const lens=1/(1+9*z),angle=i*2.39996,scale=unit*(.25+.49*(i%13)/13);
    const x=scale*Math.cos(angle),y=scale*Math.sin(angle);
    const tail=lens/(1+.021*lens);
    ctx.moveTo(x*tail+vx,y*tail+vy);
    ctx.lineTo(x*lens+vx,y*lens+vy);
  }
  ctx.strokeStyle=light;ctx.lineWidth=1;ctx.globalAlpha=strength*.51;ctx.stroke();
  const path=[];
  for(let i=0;i<=92;i++){
    const z=(i/92)**1.55*1.35-.13;
    const u=q+z;
    const scale=1/(1+Math.max(-.128,z)*6.52*power);
    const {x,y}=centre(u,z,scale);
    path.push({x,y,scale,u});
  }
  for(let k=0;k<32;k++){
    const phi=k*2.39996,reach=k<3?0:k<24?.013+.036*(k%5)/5:.105+.18*(k%4)/4;
    ctx.beginPath();
    for(const v of path){
      if(v.u<0)continue;
      if(v.u>1)break;
      const a=phi+v.u*6;
      const size=unit*reach*v.scale*(.61+.39*Math.sin(10*v.u+phi));
      ctx.lineTo(v.x+size*Math.cos(a),v.y+size*Math.sin(a));
    }
    ctx.globalAlpha=power*(k===0?.12:k===1?.4:k===2?.95:k<24?.35:.18);
    ctx.strokeStyle=k===2||k%7===5?light:accent;
    ctx.lineWidth=k===0?18:k===1?4:k===2?1.4:.6;
    ctx.stroke();
  }
  for(let i=0;i<520;i++){
    const u=(i*.618033989)%1,z=u-q;
    if(z<-.125)continue;
    const scale=1/(1+5.75*z*power);
    const p=centre(u,z,scale),a=i*2.4;
    const radius=unit*scale*(i%3===0?.08+.36*(i%17)/17:.005+.049*(i%23)/23);
    const x=p.x+radius*Math.cos(a);
    const y=p.y+radius*Math.sin(a);
    const s=Math.min(4,.25+scale*(i%5)*.54);
    ctx.globalAlpha=power*clamp(.17+scale*.44)*smooth((z+.125)*16);
    ctx.fillStyle=i%4?accent:light;
    ctx.fillRect(x,y,s,s);
  }
  const scale=1/(1+(1-q)*6.52*power),dest=centre(1,1-q,scale);
  glow(ctx,dest.x,dest.y,unit*.24,accent,power*.43);
  star(ctx,dest.x,dest.y,4+6*scale,accent,day,power);
  ctx.restore();
}
function drawNucleus(ctx:Pen,center:Point,r:number,alpha:number,t:number,day:boolean,color:string){
  if(alpha<.001)return;
  ctx.save();
  ctx.globalCompositeOperation='source-over';
  ctx.translate(center.x,center.y);
  const surface=day?'#f3f4f6':'#0b0c10';
  const shadow=ctx.createRadialGradient(0,0,r*.58,0,0,r*1.35);
  shadow.addColorStop(0,surface);shadow.addColorStop(.64,surface+'ef');shadow.addColorStop(1,surface+'00');
  ctx.globalAlpha=alpha;ctx.fillStyle=shadow;ctx.fillRect(-r*1.35,-r*1.35,r*2.7,r*2.7);
  for(let j=0;j<3;j++){
    ctx.beginPath();
    for(let i=0;i<=126;i++){
      const a=tau*i/126;
      const radius=r*(.99+.04*Math.sin(7*a+j+t)+.021*Math.cos(13*a-t*.63+j));
      ctx.lineTo(Math.cos(a)*radius,Math.sin(a)*radius);
    }
    ctx.lineWidth=j===0?1.35:.65;
    ctx.globalAlpha=alpha*(j===0?.91:.58);
    ctx.strokeStyle=color;
    ctx.stroke();
  }
  for(let i=0;i<38;i++){
    const a=i*2.39996+.03*t, pulse=.5+.5*Math.sin(i*9+t);
    const length=r*(1.37+1.55*pulse);
    ctx.save();ctx.rotate(a);
    ctx.beginPath();ctx.moveTo(r,0);
    ctx.bezierCurveTo(r*1.23,r*(pulse-.4)*.5,length*.83,-r*.22,length,r*(pulse-.5));
    ctx.strokeStyle=color;
    ctx.lineWidth=.8;ctx.globalAlpha=alpha*(.19+.45*pulse);ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r*1.05,0);
    ctx.bezierCurveTo(r*1.15,r*(.5-pulse)*.46,length*.81,r*.21,length*.97,r*(pulse-.5));
    ctx.lineWidth=.5;ctx.stroke();
    if(i%2===0)star(ctx,length,r*(pulse-.5),1.6,color,day,alpha*(.27+.54*pulse));
    if(i%3===0)star(ctx,r,0,1.9,color,day,alpha*(.38+.62*pulse));
    ctx.restore();
  }
  ctx.restore();
}

export function MatchGalaxy({score,items,active,onSelect,focused,onBack}:Props) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const number=useRef<HTMLSpanElement>(null);
  const web=useRef<HTMLDivElement>(null);
  const selection=useRef(active);
  const exploring=useRef(focused);
  const back=useRef<HTMLButtonElement>(null);
  const item=items[active];

  const key=items.map(item=>item.id).join('|');
  const layout=layouts[items.length];
  const initialized=useRef(false);
  useLayoutEffect(()=>{
    selection.current=active;
    exploring.current=focused;
    if(focused && web.current?.contains(document.activeElement))back.current?.focus({preventScroll:true});
  },[active,focused]);

  useLayoutEffect(()=>{
    const el=canvas.current!, host=web.current!;
    const c=el.getContext('2d');
    if(!c) return;
    const card=host.closest('.match-columns')!.querySelector<HTMLElement>('.match-reading')!;
    const flash=card.querySelector<HTMLElement>('.match-impact')!;
    let beams:Beam[]=[];
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const stacked=matchMedia('(max-width:900px)');
    let day=false,w=0,h=0,ox=0,oy=0,r=0,dpr=1,cx=0,cy=0;
    let dust:HTMLCanvasElement, dustKey='';
    const fibers=document.createElement('canvas'), lines=fibers.getContext('2d')!;
    let traces:Track[]=[], paths:Track[]=[],nodes:Point[]=[],palette:string[]=[];
    let raf=0,last=0,elapsed=0,changed=0,selected=-1,visible=false;
    let mx=0,my=0,tx=0,ty=0;
    let destination=-1, pose=overview,flightStart=0,duration=1;
    let flight:ReturnType<typeof cameraFlight>|undefined;
    const lens=host.querySelector<HTMLElement>('.match-nucleus')!;
    let beamEnd:Point={x:0,y:0};
    const intro=!initialized.current;
    if(intro && number.current && !motion.matches)number.current.textContent='0';
    const dots=randomSource();
    const grains=Array.from({length:940},()=>({u:dots(),v:dots(),s:dots()}));
    const signal=()=>palette[selected];
    const point=(angle:number,scale=1)=>({x:cx+r*scale*Math.cos(angle),y:cy+r*scale*Math.sin(angle)});
    function redraw() {
      lines.setTransform(dpr,0,0,dpr,ox*dpr,oy*dpr);
      lines.clearRect(-ox,-oy,el.width/dpr,el.height/dpr);
      lines.globalCompositeOperation=day?'source-over':'lighter';
      nebula(lines,w,h,nodes,day);
      const network=synapses(w,h,nodes,layout,day,lines,r);
      paths=network.tracks;
      traces=network.traces;
      // Cross the halo along its perimeter if a direct line would obscure the score.

      const mobile=stacked.matches;
      const rect=host.getBoundingClientRect(), panel=card.getBoundingClientRect();
      const to=mobile
        ? {x:panel.left-rect.left+panel.width*.69,y:panel.top-rect.top}
        : {x:panel.left-rect.left,y:panel.top-rect.top+h*.39};
      beamEnd=to;
      flash.style.left=(mobile?'69%':'-1px');
      flash.style.top=mobile?'-1px':(to.y-panel.top+rect.top)+'px';

      const direction=mobile?Math.PI*.385:0;
      beams=nodes.map((from,index)=>{
        let link:Track;
        const first=paths[index],origin=first(0);
        const delta=Math.atan2(origin.y-cy,origin.x-cx)-direction;
        const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
        if(!mobile && layout[index]===2)link=pathBetween(from,to,.063);
        else if(mobile && layout[index]===5)link=through(from,[{x:w*.64,y:h*.75},{x:w*.745,y:h*.91},to]);
        else if(mobile && layout[index]===6)link=through(from,[{x:w*.611,y:h*.91},{x:w*.614,y:h*1.04},to]);
        else {
          const edge=point(direction,1.18), tail=pathBetween(edge,to,.052);
          const distance=Math.hypot(origin.x-cx,origin.y-cy)/r;
          link=t=>t<.34?first(1-t/.34):t<.7
            ?point(direction+turn*(.7-t)/.36,distance+(1.18-distance)*(t-.34)/.36)
            :tail((t-.7)/.3);
        }
        const beam=makeBeam(link), previous=beams[index];
        if(previous){
          beam.age=previous.age;
          beam.from=previous.from;
          beam.weight=previous.weight;
        }
        return beam;
      });
      if(selected>=0)flash.style.setProperty('--beam',signal());
    }
    function resize(){
      w=host.clientWidth; h=host.clientHeight;
      if(!w||!h) return;
      day=document.body.classList.contains('day');
      const narrow=w<460;
      ox=w*.12; oy=h*.11;
      const extension=stacked.matches?Math.max(0,card.getBoundingClientRect().top-host.getBoundingClientRect().bottom)+32:0;
      el.style.height=(h+2*oy+extension)+'px';
      cx=w*.5; cy=h*.495;
      r=w*(narrow?.181:.148);
      dpr=Math.min(2,devicePixelRatio,Math.sqrt(1500000/(w*h*1.6)));
      el.width=fibers.width=Math.ceil((w+2*ox)*dpr);
      el.height=fibers.height=Math.ceil((h+2*oy+extension)*dpr);
      const textureKey=[r,day,dpr].join('/');
      if(dustKey!==textureKey){
        dust=makeDust(r,day,dpr);
        dustKey=textureKey;
      }
      nodes=layout.map(id=>{
        const p=position(id,narrow);
        return {x:w*p.x/100,y:h*p.y/100};
      });
      palette=Array.from(host.querySelectorAll('.match-node'),node=>getComputedStyle(node).getPropertyValue('--signal').trim());
      redraw();
      start();
    }
    function draw(now:number){
      raf=0;
      if(!visible||!w||!h||!beams.length||document.hidden) return;
      const still=motion.matches;
      const dt=last?Math.min(100,now-last):16;
      if(last && dt<15 && !still && !flight && !exploring.current){start();return;}
      last=now;
      elapsed+=dt*.001;
      if(selected!==selection.current){
        // A new click starts from the actual light level of every strand.
        // Leave the cached dust and neural filaments untouched.
        beams.forEach(beam=>{beam.from=beam.weight;});
        selected=selection.current;
        changed=elapsed;
        if(beams[selected].weight<.03)beams[selected].age=0;
        flash.style.setProperty('--beam',signal());
      }
      const next=exploring.current?selected:-1;
      if(next!==destination){
        flight=cameraFlight(pose,destination,next,paths,w,h);
        duration=next<0?1.65:2.1+Math.min(1,flight.distance/w)*.68;
        destination=next;flightStart=elapsed;
      }
      if(flight){
        const q=still?1:clamp((elapsed-flightStart)/duration);
        pose=flight(q);
        if(q===1)flight=undefined;
      }
      const depth=clamp((pose.zoom-1)/1.56);
      const since=elapsed-changed;
      beams.forEach((beam,i)=>{
        const active=i===selected;
        const mix=still?1:smooth(since/(active ? .88 : 1.42));
        beam.weight=beam.from+((active?1:0)-beam.from)*mix;
        if(still)beam.age=travel+1.6;
        else if(beam.weight>0||active)beam.age+=dt*.001;
      });
      const t=still?0:elapsed;
      const progress=still||!intro?1:ease(t/1.26);
      if(progress===1)initialized.current=true;
      const value=score===null?0:score*progress;
      if(number.current && number.current.textContent!==String(Math.round(value)))number.current.textContent=String(Math.round(value));
      const accent=day?'#d03612':'#ff6234',light=day?'#a02a07':'#ffdbb3';
      const ctx=c!;
      ctx.setTransform(dpr,0,0,dpr,ox*dpr,oy*dpr);
      ctx.clearRect(-ox,-oy,el.width/dpr,el.height/dpr);
      mx+=(tx-mx)*.07;my+=(ty-my)*.07;
      ctx.save();
      // Far dust, the network and foreground move at different depths.
      ctx.translate(cx+(still?0:mx*8)+(cx-w*pose.x)*.46,cy+(still?0:my*6)+(cy-h*pose.y)*.46);
      ctx.scale(1+depth*.45,1+depth*.45);
      ctx.rotate(-.36);
      ctx.scale(1.13,.77);
      ctx.rotate(t*.047-(1-progress)*.8);
      const extent=r*4;
      ctx.globalAlpha=(.32+progress*.53)*(1-depth*.55);
      ctx.drawImage(dust,-extent,-extent,extent*2,extent*2);
      ctx.restore();
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation=day?'source-over':'lighter';
      ctx.save();
      ctx.translate(cx,cy);ctx.scale(pose.zoom,pose.zoom);
      ctx.translate(-w*pose.x,-h*pose.y);
      ctx.globalAlpha=1-depth*.45;
      ctx.drawImage(fibers,-ox,-oy,el.width/dpr,el.height/dpr);
      if(depth<.99){
        ctx.globalAlpha=1;
        beams.forEach((beam,i)=>paintBeam(ctx,beam,palette[i],day,r,1-depth));
      }
      ctx.globalCompositeOperation="source-over";
      if(depth<.83){
      const coreFade=1-smooth(depth/.83);
      const core=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.12);
      const surface=day?'#f6f7fa':'#100d10';
      core.addColorStop(0,surface);core.addColorStop(.71,surface+'fa');core.addColorStop(1,surface+'00');
      ctx.globalAlpha=coreFade;ctx.fillStyle=core;ctx.fillRect(cx-r*1.12,cy-r*1.12,r*2.24,r*2.24);
      const begin=-Math.PI*.67, arc=-tau*value/100;
      if(score!==null) {
        ctx.lineCap='round';
        ctx.globalCompositeOperation=day?'source-over':'lighter';
        for(const [width,alpha] of [[r*.26,.036],[r*.14,.065],[r*.065,.15],[r*.025,.41],[1.45,.84]]){
          ctx.beginPath();ctx.arc(cx,cy,r,begin,begin+arc,true);
          ctx.strokeStyle=width===1.45?light:accent;
          ctx.lineWidth=width;ctx.globalAlpha=alpha*coreFade;ctx.stroke();
        }
      }
      for(let j=0;j<grains.length;j++){
        const {u,v,s}=grains[j];
        const halo=j<650 && score!==null;
        const angle=halo?begin+arc*((u+t*.046)%1):u*tau+t*(.12+v*.08);
        const radius=halo?1+(v-.5)*(.045+.12*s**4)+.007*Math.sin(t*2+u*31):1.1+v*1.75;
        const p=point(angle,radius);
        const size=.6+s**4*1.33;
        ctx.fillStyle=s>.54?light:accent;
        ctx.globalAlpha=coreFade*(.57+.39*Math.sin(50*v+t*3))*(halo?1:1-v);
        ctx.fillRect(p.x,p.y,size,size);
      }
      if(arc<0){
        const end=point(begin+arc);
        star(ctx,end.x,end.y,r*.043,accent,day,coreFade*(.92+.08*Math.sin(t*3)));
      }
      }
      ctx.globalCompositeOperation="source-over";
      if(!still)traces.forEach((track,i)=>{
        const u=(t*(.19+.037*(i%5))+i*.381)%1;
        const p=track(i%3?u:1-u);
        const intensity=Math.sin(u*Math.PI)**2;
        if(intensity>.03){
          ctx.globalAlpha=.68*intensity;
          ctx.fillStyle=light;
          ctx.fillRect(p.x-.7,p.y-.7,1.4,1.4);
        }
      });
      nodes.forEach((node,i)=>{
        const strength=beams[i].weight, color=palette[i];
        const pulse=.5+.5*Math.sin(t*2.3+i*1.5);
        if(!still) {
          const s=(t*.37+i*.27)%1, p=paths[i](s);
          if(strength>.01)star(ctx,p.x,p.y,1.75,color,day,Math.sin(s*Math.PI)*.78*strength);
          else {
            ctx.globalAlpha=.66*Math.sin(s*Math.PI);
            ctx.fillStyle=light;ctx.fillRect(p.x,p.y,1.6,1.6);
          }
        }
        const radius=Math.max(2.9,r*.052)*(.96+pulse*.07);
        glow(ctx,node.x,node.y,radius*4.8,day?color:'#ff9d67',.46);
        glow(ctx,node.x,node.y,radius*2.15,day?color:'#ffcfab',.82);
        ctx.globalAlpha=1;
        ctx.fillStyle=day?color:'#fff8f1';
        ctx.beginPath();ctx.arc(node.x,node.y,radius*.79,0,tau);ctx.fill();
        if(strength>.003)star(ctx,node.x,node.y,radius*(.79+.56*strength),color,day,strength);
      });
      ctx.restore();
      const detail=pose.detail;
      const focus={x:cx,y:cy};
      if(depth>.001){
        if(flight && !still)ride(ctx,flight,clamp((elapsed-flightStart)/duration),pose,w,h,day,signal());
        const nr=Math.min(w*.205,h*.303);
        if(detail>.001){
          const angle=Math.atan2(beamEnd.y-focus.y,beamEnd.x-focus.x);
          const entry={x:focus.x+nr*Math.cos(angle),y:focus.y+nr*Math.sin(angle)};
          const cord=pathBetween(entry,beamEnd,.044);
          ctx.beginPath();
          for(let i=0;i<=64;i++){const p=cord(i/64);ctx.lineTo(p.x,p.y);}
          ctx.strokeStyle=signal();
          ctx.lineWidth=5;ctx.globalAlpha=detail*.17;ctx.stroke();
          ctx.lineWidth=1.5;ctx.globalAlpha=detail*.98;ctx.stroke();
          if(!still){
            const u=(t*.47)%1, p=cord(u);
            star(ctx,p.x,p.y,2.4,signal(),day,detail*Math.sin(Math.PI*u));
          }
        }
        drawNucleus(ctx,focus,nr,detail,t,day,signal());
      }
      if (flight || lens.style.opacity!==String(detail) || !host.style.getPropertyValue('--map-alpha')) {
        lens.style.opacity=String(detail);
        lens.style.transform=detail<.001?'none':'translate('+ (focus.x-cx)+'px,'+(focus.y-cy)+'px)';
        host.style.setProperty('--map-alpha',String(1-smooth(depth*3.1)));

      }
      // A soft bloom at the exact intersection with the card, in the same clock
      // as the pulse. No animation queue or late flashes after rapid navigation.
      let bloom=0;
      for(const beam of beams){
        const age=beam.age%interval;
        bloom+=beam.weight*smooth((age-travel+.32)/.57)*(1-smooth((age-travel-.25)/1.32));
      }
      flash.style.transform='scale('+(1+.62*bloom).toFixed(3)+')';
      flash.style.opacity=String(.72+.28*bloom);
      ctx.globalAlpha=1;
      if(!still)start();
    }
    function start(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw);}
    function move(e:PointerEvent){
      if(e.pointerType!=='mouse'||motion.matches)return;
      const box=host.getBoundingClientRect();
      tx=(e.clientX-box.left)/w-.5;ty=(e.clientY-box.top)/h-.5;
    }
    function leave(){tx=ty=0;}
    const size=new ResizeObserver(resize);
    const theme=new MutationObserver(()=>{
      if(day!==document.body.classList.contains('day'))resize();
    });
    const state=new MutationObserver(start);
    const viewport=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start();});
    size.observe(host);viewport.observe(host);
    theme.observe(document.body,{attributes:true,attributeFilter:['class']});
    state.observe(host,{subtree:true,attributes:true,attributeFilter:['aria-pressed','data-focused']});
    motion.addEventListener('change',start);
    stacked.addEventListener('change',resize);
    host.addEventListener('pointermove',move);host.addEventListener('pointerleave',leave);
    document.addEventListener('visibilitychange',start);
    return ()=>{
      cancelAnimationFrame(raf);
      size.disconnect();theme.disconnect();viewport.disconnect();state.disconnect();
      motion.removeEventListener('change',start);
      stacked.removeEventListener('change',resize);
      host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);
      document.removeEventListener('visibilitychange',start);
    };
  },[key,layout,score]);
  return <div ref={web} className="match-web" data-focused={focused} onKeyDown={event=>{
    if(event.key==='Escape'&&focused){event.preventDefault();onBack();}
  }}>
    <canvas ref={canvas} aria-hidden="true"/>
    <div className="match-nucleus" data-kind={item.status} aria-hidden={!focused}>
      <span>{tr(item.label)}</span>
      <small>{tr(labels[item.status])}</small>
    </div>

    <button ref={back} type="button" className="galaxy-back" hidden={!focused} onClick={()=>{
      onBack();
      requestAnimationFrame(()=>web.current?.querySelector<HTMLButtonElement>('.match-node[aria-pressed=true]')?.focus({preventScroll:true}));
    }}>{tr("Vue globale · ")}{tr(score===null?'—':score+' %')}</button>
    <div className="match-dial" aria-hidden={focused} role="img" aria-label={tr(score===null?'Score indisponible':'Compatibilité globale de '+score+' %')}>
      {score===null?<span>{tr("Score")}<br/>{tr("indisponible")}</span>:<>
        <strong><span ref={number}>{score}</span><small>%</small></strong>
        <span>{tr("Compatibilité globale")}</span>
      </>}
    </div>
    {items.map((concept,i)=>{
      const id=layout[i],desktop=position(id,false),mobile=position(id,true);
      return <button key={concept.id} type="button" className="match-node" disabled={focused} aria-hidden={focused} data-kind={concept.status}
        data-slot={id} aria-pressed={i===active} onClick={()=>onSelect(i)}
        aria-label={tr(concept.label)+', '+tr(labels[concept.status])}
        style={{'--x':desktop.x+'%','--y':desktop.y+'%','--mx':mobile.x+'%','--my':mobile.y+'%'} as React.CSSProperties}>
        <span>{tr(concept.label)}</span>
      </button>;
    })}
  </div>;
}
