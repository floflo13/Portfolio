import { useSyncExternalStore } from 'react';
import english from './en.json';

const key = 'fg.language';
type Locale = 'fr' | 'en';
let lang: Locale = 'fr';
try { if (localStorage.getItem(key) === 'en') lang='en'; } catch { /* session only */ }
document.documentElement.lang=lang;
const listeners=new Set<()=>void>();
function subscribe(fn:()=>void) {
  listeners.add(fn);
  return ()=>{listeners.delete(fn)};
}
export const useLanguage=()=>useSyncExternalStore(subscribe,()=>lang);
export function setLanguage(next: Locale) {
  if(lang===next)return;
  lang=next;
  document.documentElement.lang=next;
  try { localStorage.setItem(key,next); } catch { /* session only */ }
  listeners.forEach(fn=>fn());
}
const dictionary:Record<string,string>=english;
export function tr<T>(value:T):T {
  if(lang==='fr'||typeof value!=='string')return value;
  const key=value.trim().replace(/\s+/g,' ');
  if(!key)return value;
  let result=Object.prototype.hasOwnProperty.call(dictionary,key)?dictionary[key]:undefined;
  if(!result) {
    for(const [fr,en] of [['Découvrir ','Explore '],['Retour à ','Back to '],['Compatibilité globale de ','Overall match '],['Voir ','View '],['Fermer ','Close ']]) {
      if(key.startsWith(fr)){result=en+tr(key.slice(fr.length));break}
    }
  }
  if(!result)return value;
  return (value.slice(0,value.length-value.trimStart().length)+result+value.slice(value.trimEnd().length)) as T;
}
