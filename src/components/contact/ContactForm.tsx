import { tr } from '@/i18n';
import { useLayoutEffect, useRef } from 'react';
import { Send } from 'lucide-react';
import { submitContact } from '@/lib/contact';

export function ContactForm() {
  const statusRef = useRef<HTMLParagraphElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  useLayoutEffect(()=>{
    if(CSS.supports('field-sizing','content'))return
    const form=formRef.current!,field=form.querySelector('textarea')!
    const fit=()=>{field.style.height='auto';field.style.height=(field.scrollHeight+2)+'px'}
    let width=0
    const resize=new ResizeObserver(([entry])=>{
      if(width!==entry.contentRect.width){width=entry.contentRect.width;fit()}
    })
    resize.observe(form)
    const reset=()=>queueMicrotask(fit)
    form.addEventListener('reset',reset)
    field.addEventListener('input',fit)
    return ()=>{resize.disconnect();field.removeEventListener('input',fit);form.removeEventListener('reset',reset)}
  },[])
  return (
    <form name="contact" method="post" ref={formRef} className="fg-message-form" aria-labelledby="contact-form-title" onSubmit={(e) => {
      e.preventDefault();
      if (formRef.current) void submitContact(formRef.current, statusRef.current);
    }}>
      <div className="fg-message-heading"><h3 id="contact-form-title">{tr("Votre message")}</h3><span>{tr("* Champs requis")}</span></div>
      <input type="hidden" name="form-name" value="contact"/><input type="hidden" name="website" value="" aria-hidden="true" />
      <div className="fg-message-fields">
        <div><label htmlFor="cf-name">{tr("Nom ")}<span>*</span></label><input id="cf-name" name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder={tr("Votre nom")} /></div>
        <div><label htmlFor="cf-email">{tr("E-mail ")}<span>*</span></label><input id="cf-email" name="email" type="email" required maxLength={150} autoComplete="email" placeholder={tr("vous@entreprise.com")} /></div>
        <div><label htmlFor="cf-company">{tr("Entreprise ")}<small>{tr("(facultatif)")}</small></label><input id="cf-company" name="company" maxLength={120} autoComplete="organization" placeholder={tr("Nom de l’entreprise")} /></div>
        <div><label htmlFor="cf-subject">{tr("Objet ")}<span>*</span></label><select id="cf-subject" name="objet" required defaultValue="opportunite"><option value="opportunite">{tr("Opportunité / recrutement")}</option><option value="mission">{tr("Mission / freelance")}</option><option value="projet">{tr("Projet commun")}</option><option value="autre">{tr("Autre")}</option></select></div>
        <div className="fg-message-full"><label htmlFor="cf-message">{tr("Message ")}<span>*</span></label><textarea id="cf-message" name="message" required minLength={10} maxLength={4000} rows={4} placeholder={tr("Parlez-moi de votre besoin…")} /></div>
      </div>
      <div className="fg-message-consent"><input type="checkbox" id="cf-consent" name="consent" required value="true"/><label htmlFor="cf-consent">{tr("J’accepte que mes coordonnées et mon message soient utilisés pour répondre à ma demande. *")}</label></div>
      <p ref={statusRef} data-contact-status="idle" role="status" aria-live="polite" />
      <div className="fg-message-bottom"><button type="submit" className="fg-about-cta fg-about-cta-primary"><span>{tr("Envoyer le message")}</span><Send size={17} aria-hidden="true" /></button></div>
    </form>
  );
}
