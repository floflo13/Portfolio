import { tr } from '@/i18n';
import { LanguageSwitch } from '@/i18n/LanguageSwitch';
import {Theme} from '@/folio/Theme';
import { useEffect, useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X, FileText, Linkedin } from 'lucide-react';
import { LINKEDIN_URL } from '@/data/profile';

export const NAV = [
  { id: 'top', label: 'Accueil' },
  { id: 'realisations', label: 'Réalisations' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'assistant', label: 'Questions' },
  { id: 'compatibilite', label: 'Match Studio' },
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

function returnToHero() {
  window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}

export function Logo() {
  const {pathname,hash}=useLocation()
  return (
    <Link to="/" onClick={event=>{
      if(pathname!=='/' || hash || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return
      event.preventDefault()
      returnToHero()
    }} className="group flex items-baseline gap-2.5" aria-label={tr("Florian Guillot - accueil")}>
      <span className="text-[15px] font-semibold tracking-[-0.06em] text-ink-50 transition-colors group-hover:text-mint-200">
        FG<span className="text-mint-200">.</span>
      </span>
      <span className="meta hidden sm:block">{tr("Florian Guillot")}</span>
    </Link>
  );
}

export function Header() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const reduce=useReducedMotion()
  const pending=useRef<string|null>(null)
  const navigate=useNavigate()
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
    const main=document.querySelector('main')
    const footer=document.querySelector('footer')
    const trigger=document.querySelector<HTMLButtonElement>('[aria-controls="mobile-menu"]')
    if(main)main.inert=true
    if(footer)footer.inert=true
    const media=matchMedia('(min-width:1024px)')
    const dismiss=()=>setOpen(false)
    media.addEventListener('change',dismiss)
    const raf=requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>('.glass-close')?.focus({preventScroll:true}))
    const onKey = (e: KeyboardEvent) => {
      if(e.key==='Escape')dismiss()
      if(e.key!=='Tab')return
      const links=Array.from(document.querySelectorAll<HTMLElement>('#mobile-menu a,#mobile-menu button'))
      const first=links[0],last=links[links.length-1]
      if(e.shiftKey && document.activeElement===first){e.preventDefault();last?.focus()}
      else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first?.focus()}
    }
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf)
      if(main)main.inert=false
      if(footer)footer.inert=false
      media.removeEventListener('change',dismiss)
      trigger?.focus({preventScroll:true})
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
      >{tr("Aller au contenu")}</a>
      <header
        data-scroll={scrolled} className={`fg-global-header no-print fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
          scrolled || open ? 'border-ink-600/70 bg-ink-900/85 backdrop-blur-xl' : 'border-ink-600/40 bg-transparent'
        }`}
      >
        <div className="shell flex h-[72px] items-center justify-between gap-6">
          <Logo />
          <nav aria-label={tr("Navigation principale")} className="hidden lg:block">
            <ul className="flex items-center gap-6">
              {NAV.slice(1,-1).map((item) => {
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
                      {tr(item.label)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitch/><Theme/><Link className="crystal talk" to="/#contact">Contact <ArrowUpRight size={16}/></Link>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-ink-600 text-ink-50 transition-colors hover:border-ink-400 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={tr(open ? 'Fermer le menu' : 'Ouvrir le menu')}
            >
              <span aria-hidden className="hamburger"/>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence onExitComplete={()=>{
        const id=pending.current
        pending.current=null
        if(!id)return
        if(id.startsWith("/")){navigate(id);return}
        const url=href(id)
        if(location.pathname+location.hash===url){
          if(id==='top'){returnToHero();return}
          document.getElementById(id)?.scrollIntoView({behavior:reduce?'instant':'smooth'})
        }else navigate(url)
      }}>
        {open && <motion.div id="mobile-menu" role="dialog" aria-modal="true" aria-label={tr("Menu")}
           onClick={e=>{if(e.target===e.currentTarget)setOpen(false)}}
           initial={{backgroundColor:"rgba(11,8,6,0)"}} animate={{backgroundColor:"rgba(11,8,6,.14)"}} exit={{backgroundColor:"rgba(11,8,6,0)",transition:{duration:reduce?0:.49}}}
           transition={{duration:reduce?0:.23}}>
          <motion.nav aria-label={tr("Navigation mobile")}
            initial={reduce?false:{scaleX:.13,scaleY:.085,y:-2,opacity:.35}}
            animate={{scaleX:1,scaleY:1,y:0,opacity:1}}
            exit={reduce?undefined:{scaleX:.125,scaleY:.075,opacity:0,transition:{duration:.49,ease:[.62,0,.19,1],opacity:{duration:.18,delay:.31}}}}
            transition={{type:'spring',stiffness:204,damping:25.5,mass:1}}>
            <div className="glass-brand">
              <Link to="/" aria-label={tr("Florian Guillot - accueil")} onClick={event=>{
                if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
                event.preventDefault()
                pending.current='top'
                setOpen(false)
              }}>FG<span>.</span></Link>
              <button type="button" className="glass-close" aria-label={tr("Fermer la navigation")} onClick={()=>setOpen(false)}><X size={20}/></button>
            </div>
            <ul>{NAV.map((item,i)=><motion.li key={item.id}
              initial={reduce?false:{opacity:0,y:-16,scale:.97}}
              animate={{opacity:1,y:0,scale:1}}
              exit={reduce?undefined:{opacity:0,y:-10,scale:.98,transition:{duration:.16,delay:(NAV.length-1-i)*.015,ease:"easeOut"}}}
              transition={{delay:reduce?0:.08+i*.033,duration:reduce?0:.4,ease:[.19,1,.22,1]}}>
              <Link to={href(item.id)} aria-current={active===item.id?'location':undefined} onClick={e=>{
                if(e.ctrlKey||e.metaKey||e.shiftKey)return
                e.preventDefault()
                pending.current=item.id
                setOpen(false)

              }}>{tr(item.label)}</Link>
            </motion.li>)}</ul>
            <motion.div className="glass-tools" exit={{opacity:0,transition:{duration:reduce?0:.13}}} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:reduce?0:.26}}>
              <Link to="/cv" onClick={e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();pending.current="/cv";setOpen(false)}}><FileText size={17}/>{tr("Mon CV")}</Link>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer"><Linkedin size={16}/>LinkedIn</a>
              <Link to="/lab/bi" onClick={e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();pending.current="/lab/bi";setOpen(false)}}>{tr("BI Lab")}</Link>
              <Link to="/lab/ia" onClick={e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();pending.current="/lab/ia";setOpen(false)}}>{tr("Lab IA")}</Link>
            </motion.div>
          </motion.nav>
        </motion.div>}
      </AnimatePresence>
    </>
  )
}



