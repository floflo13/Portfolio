import { tr } from '@/i18n';
import { FlaskConical } from 'lucide-react';

export function Disclaimer({ children, tone = 'lavender' }: { children: React.ReactNode; tone?: 'lavender' | 'champagne' | 'mint' }) {
  const tones = {
    lavender: 'border-lavender-300/30 bg-lavender-900/40 text-lavender-200',
    champagne: 'border-champagne-300/30 bg-champagne-900/40 text-champagne-200',
    mint: 'border-mint-200/30 bg-mint-900/40 text-mint-100',
  };
  return (
    <p className={`inline-flex items-start gap-2 rounded-lg border px-3 py-2 text-xs leading-relaxed ${tones[tone]}`}>
      <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      <span>{tr(children)}</span>
    </p>
  );
}
