import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { LINKEDIN_URL } from '@/data/profile';

export const NAV = [
  { id: 'top', label: 'Accueil' },
  { id: 'realisations', label: 'Réalisations' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'lab', label: 'Lab' },
  { id: 'assistant', label: 'Assistant IA' },
  { id: 'contact', label: 'Contact' },
];

function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState('top');
  useEffect(() => {
    if (!enabled) return;
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.2, 0.5] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [enabled]);
  return enabled ? active : null;
}

export function Logo() {
  return (
    <Link to="/" className="group flex items-baseline gap-2.5" aria-label="Florian Guillot — accueil">
      <span className="text-[15px] font-semibold tracking-[-0.06em] text-ink-50 transition-colors group-hover:text-mint-200">
        FG<span className="text-mint-200">.</span>
      </span>
      <span className="meta hidden sm:block">Florian Guillot</span>
    </Link>
  );
}

export function Header() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const active = useActiveSection(isHome);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const href = (id: string) => (id === 'top' ? '/' : `/#${id}`);

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-3 z-[60] -translate-y-20 rounded-lg bg-mint-200 px-4 py-2 text-sm font-medium text-ink-900 transition-transform focus:translate-y-0"
      >
        Aller au contenu
      </a>
      <header
        className={`fg-global-header no-print fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
          scrolled || open ? 'border-ink-600/70 bg-ink-900/85 backdrop-blur-xl' : 'border-ink-600/40 bg-transparent'
        }`}
      >
        <div className="shell flex h-[72px] items-center justify-between gap-6">
          <Logo />
          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex items-center gap-6">
              {NAV.slice(1).map((item) => {
                const on = active === item.id;
                return (
                  <li key={item.id}>
                    <Link
                      to={href(item.id)}
                      aria-current={on ? 'true' : undefined}
                      className={`-mx-0.5 border-b pb-1 pt-0.5 text-[13px] transition-all duration-200 ${
                        on
                          ? 'border-mint-200 text-ink-50'
                          : 'border-transparent text-ink-200 hover:-translate-y-0.5 hover:text-mint-200'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/cv"
              className="hidden min-h-[40px] items-center rounded-lg border border-ink-600 px-4 text-[13px] text-ink-50 transition-all duration-200 hover:-translate-y-0.5 hover:border-mint-200/60 hover:text-mint-200 sm:inline-flex"
            >
              CV
            </Link>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-[40px] items-center gap-1.5 rounded-lg bg-ink-50 px-4 text-[13px] font-medium text-ink-900 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white sm:inline-flex"
            >
              LinkedIn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-ink-600 text-ink-50 transition-colors hover:border-ink-400 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-ink-900/95 pt-[96px] backdrop-blur-xl lg:hidden"
          >
            <nav aria-label="Navigation mobile" className="shell flex min-h-full flex-col pb-10">
              <ul className="border-t border-ink-600/70">
                {NAV.map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.4 }}
                    className="border-b border-ink-600/70"
                  >
                    <Link
                      to={href(item.id)}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline justify-between py-4 text-[26px] font-medium tracking-[-0.04em] text-ink-50"
                    >
                      {item.label}
                      <span className="meta">{String(i).padStart(2, '0')}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <Link to="/cv" onClick={() => setOpen(false)} className="flex min-h-[48px] items-center justify-center rounded-lg border border-ink-600 text-sm">
                  Consulter le CV
                </Link>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-lg bg-mint-200 text-sm font-medium text-ink-900"
                >
                  LinkedIn <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
              <div className="mt-auto pt-10 meta grid grid-cols-2 gap-2">
                <Link to="/lab/bi" onClick={() => setOpen(false)} className="transition-colors hover:text-mint-200">→ BI Lab</Link>
                <Link to="/lab/ia" onClick={() => setOpen(false)} className="transition-colors hover:text-mint-200">→ Applied AI Lab</Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
