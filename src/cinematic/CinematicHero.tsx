import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { chapterStarts, chapters, cityPoster } from './chapters';
import './cinematic.css';

export function CinematicHero() {
  const track = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let teardown: (() => void) | undefined;
    let revision = 0;
    async function configure() {
      const current = ++revision;
      teardown?.();
      teardown = undefined;
      setInteractive(false);
      if (preference.matches) return;
      const element = track.current;
      const host = film.current;
      const stage = sticky.current;
      if (!element || !host || !stage) return;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'), import('gsap/ScrollTrigger'),
      ]);
      if (current !== revision) return;
      gsap.registerPlugin(ScrollTrigger);
      const sync = (progress: number) => {
        element.style.setProperty('--cine-progress', String(progress));
        const nextChapter = chapterStarts.findIndex(start => start > progress);
        setChapter(nextChapter < 0 ? chapters.length - 1 : nextChapter - 1);
        world?.render(progress);
      };
      let world: ReturnType<typeof import('./world').createWorld> | undefined;
      const trigger = ScrollTrigger.create({
        trigger: element,
        start: 'top top',
        end: () => '+=' + Math.max(1, element.offsetHeight - stage.offsetHeight),
        onUpdate: self => sync(self.progress),
        onRefresh: self => sync(self.progress),
      });
      setInteractive(true);
      const update = requestAnimationFrame(() => { trigger.refresh(); sync(trigger.progress); });
      teardown = () => {
        cancelAnimationFrame(update);
        trigger.kill();
        world?.dispose();
        host.dataset.rendering = 'false';
      };
      try {
        const { createWorld } = await import('./world');
        if (current !== revision) return;
        world = createWorld(host);
        world.render(trigger.progress);
      } catch {
        host.dataset.rendering = 'false';
      }
    }
    const configureSafely = () => { void configure().catch(() => setInteractive(false)); };
    configureSafely();
    preference.addEventListener('change', configureSafely);
    return () => {
      revision++;
      preference.removeEventListener('change', configureSafely);
      teardown?.();
    };
  }, []);

  function jump(index: number) {
    if (!track.current || !sticky.current) return;
    const y = track.current.getBoundingClientRect().top + window.scrollY;
    const distance = track.current.offsetHeight - sticky.current.offsetHeight;
    const from = chapterStarts[index];
    const to = chapterStarts[index + 1] ?? 1;
    const progress = index === 0 ? 0 : from + (to - from) * 0.42;
    window.scrollTo({ top: y + distance * progress, behavior: 'instant' });
  }

  const active = interactive ? chapter : 0;
  const current = chapters[active];
  return (
    <section ref={track} id="top" className="cine-track" data-interactive={interactive} aria-label="Le parcours de Florian Guillot">
      <div className="cine-stage" ref={sticky} style={{ '--cine-accent': current.color } as React.CSSProperties}>
        <div className="cine-visual" aria-hidden="true">
          <img className="cine-poster" src={cityPoster} fetchPriority="high" alt="" />
          <div className="cine-world" ref={film} />
        </div>
        <div className="cine-overlay" aria-hidden="true" />
        <div className="cine-inner">
          <div className="cine-header">
            <span>FLORIAN GUILLOT</span>
            <span>BI · DATA · IA · PRODUIT</span>
          </div>
          <div className="cine-editorial">
            <span className="cine-chapter-label">{current.label}</span>
            <h1 className={active === 0 ? undefined : 'sr-only'}>{chapters[0].title}</h1>
            {active !== 0 && <h2>{current.title}</h2>}
            <p>{current.description}</p>
            <div className="cine-actions">
              <Link to={current.to}>{current.action}<ArrowUpRight size={17} aria-hidden="true" /></Link>
              <Link to="/#realisations">Toutes les réalisations<ArrowDown size={16} aria-hidden="true" /></Link>
            </div>
          </div>
          {interactive && <div className="cine-controls">
            <nav aria-label="Chapitres de l’expérience">
              {chapters.map((item, index) => <button key={item.id} type="button"
                aria-current={index === active ? 'step' : undefined} onClick={() => jump(index)}>{item.label}</button>)}
            </nav>
            <div className="cine-progress" aria-hidden="true"><div /></div>
          </div>}
        </div>
      </div>
    </section>
  );
}

