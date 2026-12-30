import { useRef } from 'react';
import { Send } from 'lucide-react';
import { submitContact } from '@/lib/contact';

export function ContactForm() {
  const statusRef = useRef<HTMLParagraphElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form name="contact" method="post" ref={formRef} className="fg-message-form" aria-labelledby="contact-form-title" onSubmit={(e) => {
      e.preventDefault();
      if (formRef.current) void submitContact(formRef.current, statusRef.current);
    }}>
      <div className="fg-message-heading"><h3 id="contact-form-title">Votre message</h3><span>* Champs requis</span></div>
      <input type="hidden" name="form-name" value="contact"/><input type="hidden" name="website" value="" aria-hidden="true" />
      <div className="fg-message-fields">
        <div><label htmlFor="cf-name">Nom <span>*</span></label><input id="cf-name" name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder="Votre nom" /></div>
        <div><label htmlFor="cf-email">E-mail <span>*</span></label><input id="cf-email" name="email" type="email" required maxLength={150} autoComplete="email" placeholder="vous@entreprise.com" /></div>
        <div><label htmlFor="cf-company">Entreprise <small>(facultatif)</small></label><input id="cf-company" name="company" maxLength={120} autoComplete="organization" placeholder="Nom de l’entreprise" /></div>
        <div><label htmlFor="cf-subject">Objet <span>*</span></label><select id="cf-subject" name="objet" required defaultValue="opportunite"><option value="opportunite">Opportunité / recrutement</option><option value="mission">Mission / freelance</option><option value="projet">Projet commun</option><option value="autre">Autre</option></select></div>
        <div className="fg-message-full"><label htmlFor="cf-message">Message <span>*</span></label><textarea id="cf-message" name="message" required minLength={10} maxLength={4000} rows={4} placeholder="Parlez-moi de votre besoin…" /></div>
      </div>
      <div className="fg-message-consent"><input type="checkbox" id="cf-consent" name="consent" required value="true"/><label htmlFor="cf-consent">J’accepte que mes coordonnées et mon message soient utilisés pour répondre à ma demande. *</label></div>
      <p ref={statusRef} data-contact-status="idle" role="status" aria-live="polite" />
      <div className="fg-message-bottom"><button type="submit" className="fg-about-cta fg-about-cta-primary"><span>Envoyer le message</span><Send size={17} aria-hidden="true" /></button></div>
    </form>
  );
}
