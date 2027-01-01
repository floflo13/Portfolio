import { tr } from '@/i18n';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

type NodeId = 'data' | 'ai' | 'product';
const NODES = [
  { id: 'data', label: 'DATA / BI', title: 'Business Intelligence', x: 103, y: 158, color: '#b0baff', body: 'Power BI, DAX et modèles décisionnels.', to: '/lab/bi', icon: 'M-7 6V-1M0 6V-7M7 6V-4' },
  { id: 'ai', label: 'APPLIED AI', title: 'Intelligence artificielle appliquée', x: 397, y: 158, color: '#b6f4ce', body: 'Modèles génératifs, API et automatisation.', to: '/lab/ia', icon: 'M0-9 2.5-2.5 9 0 2.5 2.5 0 9-2.5 2.5-9 0-2.5-2.5Z' },
  { id: 'product', label: 'PRODUCT', title: 'Produit numérique', x: 250, y: 411, color: '#efd0a7', body: 'Du besoin métier au produit en ligne.', to: '/#realisations', icon: 'M0-8 8-3 8 5 0 10-8 5-8-3ZM-8-3 0 2 8-3M0 2V10' },
] as const;
const ORBITS = [
  { rx: 192, ry: 89, angle: -31, color: '#b6f4ce', time: 13, spin: 68, offset: -3 },
  { rx: 188, ry: 101, angle: 39, color: '#a9b5ff', time: 17, spin: -94, offset: -10 },
  { rx: 165, ry: 137, angle: 91, color: '#efd0a7', time: 24, spin: 125, offset: -16 },
];
const stars = Array.from({length: 52}, (_, i) => {const a = i * 2.399963; const r = 95 + ((i*71)%133); return {x: 250+Math.cos(a)*r, y: 250+Math.sin(a)*r, size:i%9===0?1.5:.65, opacity:.12+(i%6)*.085};});
function orbitPath(rx: number, ry: number) { return `M${250+rx} 250 A${rx} ${ry} 0 1 1 ${250-rx} 250 A${rx} ${ry} 0 1 1 ${250+rx} 250`; }

export function SystemMap({className = ''}: {className?: string}) {
  const uid = `orbit-${useId().replace(/[^a-zA-Z0-9_-]/g,'')}`;
  const svg = useRef<SVGSVGElement>(null);
  const [selected, setSelected] = useState<NodeId | null>(null);
  const [reduce, setReduce] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Keep the last explored domain available when the pointer leaves the node.
  const active = selected;
  const current = NODES.find(n=>n.id===active);
  const moving = !reduce;
  useEffect(()=>{
    const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>setReduce(mq.matches);
    mq.addEventListener('change',change);
    return ()=>mq.removeEventListener('change',change);
  },[]);
  useEffect(()=>{ if(moving) svg.current?.unpauseAnimations?.(); else svg.current?.pauseAnimations?.(); },[moving]);
  return <div className={`fg-cosmos ${className}`} data-motion={moving?'running':'paused'} role="group" aria-label={tr("Cartographie interactive : Business Intelligence, IA appliquée et produit numérique")} onKeyDown={e=>{if(e.key==='Escape'){setSelected(null);}}}>
    <div className="fg-cosmos-top"><span><i/>{tr(" SYSTEM MAP")}</span></div>
    <svg ref={svg} className="fg-cosmos-svg" viewBox="0 0 500 500" role="group" aria-label={tr("Trois domaines reliés autour du portrait de Florian Guillot")}>
      <defs>
        <radialGradient id={`${uid}-aura`}><stop stopColor="#78c7ad" stopOpacity=".23"/><stop offset=".48" stopColor="#4e928e" stopOpacity=".105"/><stop offset="1" stopColor="#0d1318" stopOpacity="0"/></radialGradient>
        <radialGradient id={`${uid}-core`}><stop stopColor="#d0ffe1" stopOpacity=".36"/><stop offset=".56" stopColor="#76e0b4" stopOpacity=".13"/><stop offset="1" stopColor="#76e0b4" stopOpacity="0"/></radialGradient>
        <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e5fff0"/><stop offset=".35" stopColor="#83dab7"/><stop offset=".7" stopColor="#55738e"/><stop offset="1" stopColor="#bac7ff"/></linearGradient>
        <clipPath id={`${uid}-portrait`}><circle cx="250" cy="250" r="58"/></clipPath>
        <filter id={`${uid}-glow`} x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3.5"/></filter>
        {ORBITS.map((o,i)=><linearGradient key={i} id={`${uid}-track-${i}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={o.color} stopOpacity=".08"/><stop offset=".43" stopColor={o.color} stopOpacity=".92"/><stop offset=".7" stopColor={o.color} stopOpacity=".38"/><stop offset="1" stopColor={o.color} stopOpacity=".1"/></linearGradient>)}
      </defs>
      <g aria-hidden="true" pointerEvents="none">
        <circle cx="250" cy="250" r="247" fill={`url(#${uid}-aura)`}/>
        {stars.map((s,i)=><circle className={i%9===0?'fg-cosmos-star':undefined} style={{animationDelay:`${-i*.19}s`}} key={i} cx={s.x} cy={s.y} r={s.size} fill={i%3===0?'#b6f4ce':'#a9b5ff'} opacity={s.opacity}/>)}
        {[104,147,180,216].map((r,i)=><circle key={r} cx="250" cy="250" r={r} fill="none" stroke="#9ab5bd" strokeOpacity={i===3 ? .18 : .12} strokeDasharray={i===3?'1 6':undefined}/>)}
        <g className="fg-cosmos-dial">{Array.from({length:72},(_,i)=><line key={i} x1="250" y1={i%6===0?26:29} x2="250" y2="34" transform={`rotate(${i*5} 250 250)`} stroke={i%6===0?'#9fb5bb':'#607b84'} strokeOpacity={i%6===0 ? .55 : .32} strokeWidth={i%6===0?1.4:.75}/>)}<path d="M250 34 A216 216 0 0 1 358 63" fill="none" stroke="#b6f4ce" strokeOpacity=".6" strokeWidth="1.7" strokeLinecap="round"/></g>
        <path d="M250 39V95M250 405V462M36 250H80M420 250H464" stroke="#91afb9" opacity=".22" strokeDasharray="2 5"/>
        {ORBITS.map((o,i)=>{const path=orbitPath(o.rx,o.ry);return <g key={i} className="fg-cosmos-track" style={{'--cosmos-spin':`${Math.abs(o.spin)}s`,animationDirection:o.spin<0?'reverse':'normal'} as React.CSSProperties}><g transform={`rotate(${o.angle} 250 250)`}>
          <path d={path} fill="none" stroke={o.color} strokeWidth="4.6" opacity=".065"/>
          <path d={path} fill="none" stroke={`url(#${uid}-track-${i})`} strokeWidth={i===2?'.9':'1.4'}/>
          <path d={path} pathLength="100" fill="none" stroke={o.color} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 95" opacity=".67" className="fg-cosmos-trail" style={{animationDuration:`${o.time}s`,animationDelay:`${o.offset}s`}}/>
          <g className="fg-cosmos-satellite" transform={reduce ? `translate(${250+o.rx} 250)` : undefined}><circle r={i===2?8:13} fill={o.color} opacity=".48" filter={`url(#${uid}-glow)`}/><circle r={i===2?2.7:4.7} fill={o.color}/><circle r={i===2?1.1:2.1} fill="#f0fff8"/>{!reduce?<animateMotion dur={`${o.time}s`} begin={`${o.offset}s`} repeatCount="indefinite" path={path}/>:null}</g>
        </g></g>})}
        {NODES.map(n=>{const on=active===n.id; const path=`M250 250 L${n.x} ${n.y}`;return <g key={n.id} opacity={active && !on ? .32 : 1} className="fg-cosmos-connection"><path d={path} stroke={n.color} strokeWidth={on?2:1} opacity={on ? .9 : .34}/><path d={path} stroke={n.color} strokeWidth="1.8" strokeLinecap="round" strokeDasharray="3 18" opacity={on ? .95 : .5} className="fg-cosmos-flow"/><g transform={reduce ? `translate(${(250+n.x)/2} ${(250+n.y)/2})` : undefined}><circle r="3" fill={n.color}/><circle r="7" fill={n.color} opacity=".3" filter={`url(#${uid}-glow)`}/>{!reduce&&<animateMotion path={path} dur={on?'1.3s':'3.8s'} begin={n.id==='data'?'-.8s':n.id==='ai'?'-1.9s':'-3s'} repeatCount="indefinite"/>}</g></g>})}
        <circle cx="250" cy="250" r="118" className="fg-cosmos-breathe" fill={`url(#${uid}-core)`}/>
        <circle cx="250" cy="250" r="78" fill="none" stroke="#b6f4ce" strokeOpacity=".22" strokeDasharray="1.5 4"/>
        <g className="fg-cosmos-core-ring"><circle cx="250" cy="250" r="71" fill="none" stroke="#b6f4ce" strokeOpacity=".18"/><path d="M250 179 A71 71 0 0 1 312 215 M250 321 A71 71 0 0 1 188 285" fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="2.8" strokeLinecap="round"/></g>
        <circle cx="250" cy="250" r="64" fill="#142522" stroke={`url(#${uid}-rim)`} strokeWidth="1.7"/>
        <image href="/images/florian-portrait.webp" x="188" y="188" width="124" height="124" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${uid}-portrait)`}/>
        <circle cx="250" cy="250" r="58" stroke="#e1faec" strokeOpacity=".55" fill="none"/>
        <g><rect x="194" y="319" width="112" height="24" rx="12" fill="#101b20" stroke="#46615e"/><circle cx="206" cy="331" r="3" fill="#b6f4ce"/><text x="255" y="335" fill="#e9f4f0" textAnchor="middle" fontSize="10.8" fontWeight="600">{tr("Florian Guillot")}</text></g>
      </g>
      {NODES.map(n=>{const on=active===n.id;const labelY=n.id==='product'?n.y+39:n.y-38;return <Link key={n.id} to={n.to} tabIndex={0} aria-label={tr(`${n.title} - explorer le domaine`)} className="fg-cosmos-node" data-active={on} onPointerEnter={e=>{if(e.pointerType==='mouse')setSelected(n.id);}} onFocus={()=>setSelected(n.id)} onClick={()=>setSelected(n.id)} style={{'--node-color':n.color} as React.CSSProperties}>
        <circle cx={n.x} cy={n.y} r="33" fill="transparent"/>
        <rect x={n.x-58} y={labelY-14} width="116" height="25" rx="12.5" fill="transparent"/>
        <circle className="fg-cosmos-node-halo" cx={n.x} cy={n.y} r="19" fill="none" stroke={n.color} strokeOpacity=".32"/>
        <circle className="fg-cosmos-node-ring" cx={n.x} cy={n.y} r="19" fill="#15202a" stroke={n.color} strokeOpacity=".75" strokeWidth="1.1"/>
        <g transform={`translate(${n.x} ${n.y})`}><path d={n.icon} fill="none" stroke={n.color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></g>
        <text x={n.x} y={labelY+3} textAnchor="middle" fill={n.color} fontSize="11" fontWeight="600" letterSpacing="1.1">{tr(n.label)}</text>
      </Link>})}
    </svg>
    <div className="fg-cosmos-bottom" aria-live="polite">{current?<Link className="fg-cosmos-detail" to={current.to}><span><strong style={{color:current.color}}>{tr(current.title)}</strong><small>{tr(current.body)}</small></span><ArrowUpRight size={17} aria-hidden="true"/></Link>:<><span>{tr("Trois expertises, un point de convergence.")}</span><span className="fg-cosmos-online"><i/>{tr(" CONNECTED")}</span></>}</div>
  </div>;
}
