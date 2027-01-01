import { tr } from '@/i18n';
import { Suspense, useEffect, useState, useRef } from 'react';
import { useLocation, useOutlet, useNavigationType, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const productPositions=new Map<string,string>()
function useHashScroll() {
  const { pathname, hash, key } = useLocation();
  const navigation=useNavigationType()
  useEffect(()=>{
    const old=history.scrollRestoration
    history.scrollRestoration='manual'
    return ()=>{history.scrollRestoration=old}
  },[])
  useEffect(()=>{
    if(pathname!=='/')return
    const remember=(e:MouseEvent)=>{
      const link=(e.target as Element).closest('a[href^="/projets/"]')
      const id=link?.closest('.sg-case')?.id
      if(id){
        productPositions.set(key,id)
        if(productPositions.size>50)productPositions.delete(productPositions.keys().next().value!)
      }
      else if(link)productPositions.delete(key)
    }
    document.addEventListener('click',remember,true)
    return ()=>document.removeEventListener('click',remember,true)
  },[key,pathname])
  const previous = useRef<string | null>(null);
  useEffect(() => {
    const animate = previous.current === pathname;

    const saved=navigation==='POP'&&pathname==='/'&&previous.current?.startsWith('/projets/')?productPositions.get(key):undefined
    if (!hash&&!saved) {
      previous.current = pathname;
      window.scrollTo({ top: 0, behavior: animate && pathname === '/' && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });
      return;
    }
    let id: string;
    try {
      id = saved||decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }
    let frame = 0;
    const seek = () => {
      const target = document.getElementById(id);
      if (!target) return;
      observer.disconnect();

      frame = requestAnimationFrame(() => { previous.current = pathname; target.scrollIntoView({ block: id.startsWith('produit-')?'center':'start', behavior: animate && pathname === '/' && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' }); });
    };
    const observer = new MutationObserver(seek);
    observer.observe(document.querySelector('#root') ?? document.body, { childList: true, subtree: true });
    seek();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [pathname, hash]);
}

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const composer = document.querySelector('.fg-ask-composer');
      const r = composer?.getBoundingClientRect();
      const overlapsComposer = Boolean(r && r.right > window.innerWidth - 68 && r.left < window.innerWidth - 20 && r.bottom > window.innerHeight - 68 && r.top < window.innerHeight - 20);
      setShow(window.scrollY > 1200 && !overlapsComposer);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 0px)", transitionEnd: {clipPath:"none"} }}
          exit={{ opacity: 0, y: 12 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="no-print fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-lg border border-ink-500 bg-ink-900/80 text-ink-50 backdrop-blur transition-colors hover:border-mint-200/60"
          aria-label={tr("Retour en haut de page")}
        >
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

function PageFallback() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center" role="status" aria-live="polite">
      <span className="meta flex items-center gap-2">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint-200" />{tr(" Chargement")}</span>
    </div>
  );
}

export function Layout() {
  const location = useLocation();
  const outlet = useOutlet();
  const reduce = useReducedMotion();
  const navigate=useNavigate()
  useHashScroll();
  useEffect(()=>{
    if(location.pathname==='/'&&location.hash==='#lab')navigate('/',{replace:true})
  },[location.hash,location.pathname,navigate]);
  const report=useRef<HTMLDialogElement>(null)
  const [wide,setWide]=useState(false)
  const [bible,setBible]=useState('')
  const open=Boolean(bible)||location.state?.showReport===true
  const closeReport=()=>bible?setBible(''):navigate(-1)
  useEffect(()=>setBible(''),[location.key])
  useEffect(()=>{
    if(open)report.current?.showModal()
    else {report.current?.close();setWide(false)}
  },[open])
  function showReport(event:React.MouseEvent){
    const link=(event.target as Element).closest<HTMLAnchorElement>('a[href="/suivi/"],a.bible-launch')
    if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
    event.preventDefault()
    if(link.classList.contains('bible-launch')){
      setBible(link.href)
      return
    }
    navigate(location.pathname+location.search+location.hash,{state:{showReport:true}})
  }

  return (
    <div className="relative min-h-screen portfolio-shell" onClickCapture={showReport}>
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          id="main"
          key={location.pathname}
          tabIndex={-1}
          className={location.pathname === "/" ? "outline-none" : "outline-none interior"}
          initial={reduce ? false : { opacity: 0, y: 32, clipPath: "inset(0% 3% 0% 3% round 36px)" }}
          animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 0px)", transitionEnd: {clipPath:"none"} }}
          exit={reduce ? undefined : { opacity: 0, y: -24 }}
          transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <Suspense fallback={<PageFallback />}>{tr(outlet)}</Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <BackToTop />
      <dialog ref={report} className={'report-view'+(wide?' wide':'')} aria-label={tr(bible?'Bible interactive':'Suivi Église')} onCancel={e=>{e.preventDefault();closeReport()}}>
        <div className="report-bar"><button type="button" onClick={closeReport}>{tr("Fermer")}</button>
          {bible?<a className="bible-external" href={bible} target="_blank" rel="noopener noreferrer">{tr("Bible · Nouvel onglet")}</a>:<strong>{tr("Suivi Église")}</strong>}
          <button type="button" aria-pressed={wide} onClick={()=>setWide(!wide)}>{tr(wide?'Réduire':'Agrandir')}</button></div>
              {bible?<iframe key="bible" title={tr("Bible interactive - ADD Lons")} src={bible} referrerPolicy="no-referrer"/>:open&&<iframe key="suivi" title={tr("Suivi Église - Données fictives")} src="/suivi/" onLoad={e=>{
          const doc=e.currentTarget.contentDocument
          doc?.querySelector('.topacts a')?.remove()
          doc?.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!doc.querySelector('dialog[open]'))navigate(-1)})
        }}/>}
      </dialog>
    </div>
  );
}





