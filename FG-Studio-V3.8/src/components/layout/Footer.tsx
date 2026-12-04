import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, ArrowUpRight, MapPin } from 'lucide-react';
import { LINKEDIN_URL, identity } from '@/data/profile';
import { projects } from '@/data/projects';

export function Footer() {
  return (
    <footer className="fg-global-footer no-print border-t border-[#262f38] bg-[#090d11]">
      <div className="shell py-16 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_.85fr] lg:gap-14">
          <div className="space-y-6">
            <p className="meta">Florian Guillot · {identity.positioning}</p>
            <div className="space-y-4">
              <p className="display max-w-xl text-[clamp(2.1rem,4.6vw,4.1rem)] leading-[0.98] tracking-[-0.06em] text-ink-50">
                Une expertise hybride,<br />
                <span className="text-mint-200">orientée usage et livraison.</span>
              </p>
              <p className="max-w-xl text-[15px] leading-7 text-ink-300">
                Business Intelligence, data produit et IA appliquée, avec une recherche ciblée sur Genève, la Suisse romande et la région lyonnaise.
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#2f3a44] bg-[#10151b] px-3 py-2 text-[12px] text-ink-200">
                <MapPin className="h-3.5 w-3.5 text-mint-200" aria-hidden />
                Genève · Suisse romande · Région lyonnaise
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/cv" className="fg-about-cta fg-about-cta-primary">
                <span>Consulter mon CV</span>
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="fg-about-cta fg-about-cta-secondary">
                <span className="fg-about-linkedin" aria-hidden="true">in</span>
                <span>LinkedIn</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-[#262f38] bg-[#0d1217] p-5">
              <p className="meta mb-4">Réalisations</p>
              <ul className="space-y-3 text-sm text-ink-200">
                {projects.map((p) => (
                  <li key={p.slug}>
                    <Link to={`/projets/${p.slug}`} className="transition-colors hover:text-mint-200">{p.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[#262f38] bg-[#0d1217] p-5">
              <p className="meta mb-4">Labs</p>
              <ul className="space-y-3 text-sm text-ink-200">
                <li><Link to="/lab/bi" className="transition-colors hover:text-mint-200">BI Lab</Link></li>
                <li><Link to="/lab/ia" className="transition-colors hover:text-mint-200">Applied AI Lab</Link></li>
                <li><Link to="/lab/ia#compatibilite" className="transition-colors hover:text-mint-200">Analyse d’offre</Link></li>
                <li><Link to="/#assistant" className="transition-colors hover:text-mint-200">Ask Florian</Link></li>
              </ul>
            </div>
            <div className="rounded-2xl border border-[#262f38] bg-[#0d1217] p-5 sm:col-span-2 lg:col-span-1">
              <p className="meta mb-4">Profil</p>
              <ul className="space-y-3 text-sm text-ink-200">
                <li><Link to="/#parcours" className="transition-colors hover:text-mint-200">Parcours</Link></li>
                <li><Link to="/#expertise" className="transition-colors hover:text-mint-200">Expertise</Link></li>
                <li><Link to="/cv" className="transition-colors hover:text-mint-200">CV</Link></li>
                <li><Link to="/#contact" className="transition-colors hover:text-mint-200">Contact</Link></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-[#262f38] pt-6 text-xs text-ink-300 lg:flex-row lg:items-center lg:justify-between">
          <p>© {new Date().getFullYear()} Florian Guillot. Portfolio public — version démonstration.</p>
          <p className="max-w-lg">Données fictives dans les démonstrations. Aucune donnée confidentielle ou d’ancien employeur n’est exposée.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#36424d] px-3.5 py-2 text-ink-200 transition-colors hover:border-mint-200/60 hover:text-ink-50 lg:self-auto"
          >
            Haut de page <ArrowUp className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>
    </footer>
  );
}
