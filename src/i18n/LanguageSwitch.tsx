import { useLanguage, setLanguage } from './index';
import './language.css';

export function LanguageSwitch(){
  const en=useLanguage()==='en';
  return <button type="button" className="fg-language" aria-label={en?'Switch to French':'Passer en anglais'}
    data-en={en} onClick={()=>setLanguage(en?'fr':'en')}>
    <i aria-hidden="true"/>
    <span lang="fr" aria-hidden="true">FR</span><span lang="en" aria-hidden="true">EN</span>
  </button>
}