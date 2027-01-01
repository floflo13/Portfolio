import { tr } from '@/i18n';
import {useState} from 'react'
import {Plus,Minus} from 'lucide-react'
const layers={
 eglise:['Bible interactive','Passez de la lecture d’un chapitre à l’étude des mots grecs et hébreux grâce au lexique Strong et à la concordance.'],
 suivi:['Suivi de fréquentation','Explorez deux ans de réunions et 180 profils fictifs dans l’application d’origine.'],
 brandrocket:['Identité de marque','Logo, palette et guide de marque se construisent à partir du même brief.'],
 pulsemind:['De l’écrit à la voix','Un modèle de langage rédige le script. La synthèse vocale le transforme en audio personnalisé.'],
 spoters:['Point de rencontre','Les participants indiquent leurs points de départ pour chercher un lieu de rendez-vous commun.']
}
export function Focus({slug}:{slug:keyof typeof layers}){
 const [active,set]=useState(false)
 const [label,body]=layers[slug]
 return <div className="focus-detail">
   <button aria-expanded={active} onClick={()=>set(!active)}>{active?<Minus size={16}/>:<Plus size={16}/>}{tr(label)}</button>
   <div aria-hidden={!active}><p>{tr(body)}</p></div>
 </div>
}
export function Wave(){
 return <svg className="audio-ribbon" aria-hidden="true" viewBox="0 0 640 120" preserveAspectRatio="none">
 {Array.from({length:18},(_,i)=><path key={i} d={Array.from({length:161},(_,j)=>{
  const x=j/160
  return (j?'L':'M')+j*4+' '+(60+Math.sin(17*x+i*.17)*Math.sin(Math.PI*x)**2*(18+i*2)).toFixed(2)
 }).join(' ')} stroke="currentColor" fill="none" strokeOpacity={.3+i*.035}/>)}
 </svg>
}
