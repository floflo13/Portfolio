import { tr } from '@/i18n';
import { ArrowRight } from 'lucide-react';

function NotFoundView() {
  return (
    <section className="shell flex min-h-[70vh] flex-col items-center justify-center py-32 text-center">
      <p className="meta text-mint-200">{tr("Erreur 404")}</p>
      <h1 className="display mt-6 text-[clamp(2.4rem,6vw,4.5rem)] leading-[1] text-ink-50">{tr("Cette page n’existe ")}<span className="text-mint-200">{tr("pas.")}</span>
      </h1>
      <p className="mt-6 max-w-md leading-relaxed text-ink-200">{tr("Le lien est peut-être obsolète. Les repères principaux restent accessibles ci-dessous.")}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <a href="/" className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-mint-200 px-6 text-sm font-medium text-ink-900 transition-colors hover:bg-mint-100">{tr("Accueil ")}<ArrowRight className="h-4 w-4" aria-hidden />
        </a>
        <a href="/#realisations" className="inline-flex min-h-[44px] items-center rounded-lg border border-ink-500 px-6 text-sm text-ink-50 transition-colors hover:border-ink-300">{tr("Réalisations")}</a>
        <a href="/#contact" className="inline-flex min-h-[44px] items-center rounded-lg border border-ink-500 px-6 text-sm text-ink-50 transition-colors hover:border-ink-300">
          Contact
        </a>
      </div>
    </section>
  );
}

export default function NotFound() {
  return <NotFoundView />;
}
