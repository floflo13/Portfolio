import {LINKEDIN_URL} from '@/data/profile';

const FIELD_LABELS: Record<string, string> = {
  name: 'nom',
  email: 'adresse e-mail',
  subject: 'objet',
  message: 'message',
  consent: 'consentement',
};

type Status = 'idle' | 'sending' | 'ok' | 'error';

export async function submitContact(form: HTMLFormElement, statusEl: HTMLElement | null) {
  const setStatus = (s: Status, msg: string) => {
    if (!statusEl) return;
    statusEl.dataset.contactStatus = s;
    statusEl.textContent = msg;
    statusEl.className =
      s === 'ok'
        ? 'rounded-lg border border-success-300/40 bg-success-900/40 px-3 py-2 text-sm text-success-300'
        : s === 'error'
          ? 'rounded-lg border border-error/40 bg-error-900/40 px-3 py-2 text-sm text-error-300'
          : 'text-sm';
  };

  const data = new FormData(form);
  if ((data.get('website') as string)?.length) return; // honeypot
  if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
    setStatus('error', 'Le formulaire est temporairement indisponible. Vous pouvez me contacter sur LinkedIn.');
    return;
  }
  setStatus('sending', 'Envoi en cours…');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (submit) submit.disabled = true;

  try {
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}` },
      body: JSON.stringify({
        name: data.get('name'),
        email: data.get('email'),
        company: data.get('company') || undefined,
        subject: data.get('subject'),
        message: data.get('message'),
        consent: data.get('consent') === 'true',
      }),
    });
    const body: unknown = await res.json().catch(() => null);
    if (res.ok && (body as { ok?: boolean })?.ok) {
      form.reset();
      setStatus('ok', 'Message bien reçu — merci. Je vous réponds rapidement, en général sous 48 h.');
      return;
    }
    const b = body as { error?: string; fields?: Record<string, string[]> } | null;
    if (res.status === 429) {
      setStatus('error', 'Trop de messages envoyés récemment. Réessayez plus tard ou passez par LinkedIn.');
    } else if (b?.error === 'invalid_fields' && b.fields) {
      const fields = Object.keys(b.fields)
        .map((f) => FIELD_LABELS[f] ?? f)
        .join(', ');
      setStatus('error', `Certains champs sont à corriger : ${fields}.`);
    } else {
      setStatus('error', `L'envoi a échoué (${res.status}). Réessayez ou contactez-moi sur LinkedIn.`);
    }
  } catch {
    setStatus('error', `Impossible de joindre le service d'envoi. Réessayez ou contactez-moi sur LinkedIn : ${LINKEDIN_URL}`);
  } finally {
    if (submit) submit.disabled = false;
  }
}
