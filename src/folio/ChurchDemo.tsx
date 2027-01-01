import { tr } from '@/i18n';
import {useState} from 'react'
import './church.css'

// Synthetic counts for the first quarter of 2026. No external data source.
const months=['Janvier','Février','Mars']
const sessions=[
 [42,96,55,115,48,104,64,126,56],
 [117,58,136,62,128,59,121,73],
 [134,63,149,72,127,81,172,68,156]
].map((counts,m)=>{
 const rows=[]
 for(let d=1;rows.length<counts.length;d++){
   const day=new Date(Date.UTC(2026,m,d)).getUTCDay()
   if(day===5||day===0)rows.push({d,day:day?'Vendredi':'Dimanche',n:counts[rows.length]})
 }
 return rows
})
export function ChurchDemo({expanded=false}:{expanded?:boolean}){
 const [month,setMonth]=useState(2)
 const [filter,setFilter]=useState('Tous')
 const [date,select]=useState(0)
 const rows=sessions[month].filter(r=>filter==='Tous'||r.day===filter)
 const total=rows.reduce((sum,r)=>sum+r.n,0)
 const peak=Math.max(...rows.map(r=>r.n))
 const chosen=rows.find(r=>r.d===date)
 const answer=Math.max(...sessions[2].filter(r=>r.day==='Dimanche').map(r=>r.n))
 const label=months[month].toLowerCase()
 return <div className={'attendance'+(expanded?' expanded':'')}>
  <div className="att-head"><strong>{tr("Suivi de l’église")}</strong><small>{tr("Données fictives · 2026")}</small></div>
  <div className="att-controls">
   <select aria-label={tr("Mois des réunions")} value={month} onChange={e=>{setMonth(+e.target.value);select(0)}}>
    {months.map((m,i)=><option key={m} value={i}>{tr(m)}</option>)}
   </select>
   <select aria-label={tr("Jour des réunions")} value={filter} onChange={e=>{setFilter(e.target.value);select(0)}}>
    {['Tous','Vendredi','Dimanche'].map(day=><option key={day} value={day}>{tr(day==='Tous'?'Tous les jours':day)}</option>)}
   </select>
  </div>
  <dl aria-live="polite">{[['Réunions',rows.length],['Moyenne',Math.round(total/rows.length)],['Record',peak]].map(([k,v])=><div key={k}><dt>{tr(k)}</dt><dd>{tr(v)}</dd></div>)}</dl>
  <div className="att-chart" role="group" aria-label={tr("Présences par réunion")}>
    {rows.map(r=><button key={r.d} aria-pressed={r.d===date} aria-label={tr(r.day+' '+r.d+' '+label+', '+r.n+' présences')} onClick={()=>select(r.d)}>
     <b>{tr(r.n)}</b><i style={{height:r.n/2.2+'%'}}/><small>{tr(r.day[0])} {tr(r.d)}</small>
    </button>)}
  </div>
  <div className="att-result" role="status">{tr(chosen?
    chosen.day+' '+date+' '+label+' · '+chosen.n+' présences. '+(month!==2?'Cherchez en mars.':chosen.day!=='Dimanche'?'Essayez un dimanche.':chosen.n===answer?'Bravo, c’est le record du dimanche en mars !':'Un autre dimanche a réuni davantage de monde.'):'Sélectionnez la barre du dimanche le plus fréquenté de mars.')}</div>
 </div>
}
