import { tr } from '@/i18n';
import { ArrowUpRight, ArrowRight, Image as ImageIcon, Map, Radio } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Project } from '@/data/projects';

function BrandRocketVisual({ project }: { project: Project }) {
  return (
    <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-[22px] bg-[#190b2a] p-6 md:min-h-[410px]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(226,70,143,.55),transparent_34%),radial-gradient(circle_at_78%_80%,rgba(122,30,140,.65),transparent_40%)]" />
      <div className="absolute inset-5 rounded-[18px] border border-white/10 bg-black/10" />
      <div className="absolute left-8 top-8 z-10 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/60">
        <span className="h-1.5 w-1.5 rounded-full bg-[#F27DC2]" />{tr(" Creative AI / SaaS")}</div>
      <div className="relative z-10 grid w-full max-w-[520px] grid-cols-[1.1fr_.9fr] gap-3">
        <div className="row-span-2 flex min-h-[235px] items-end rounded-2xl border border-white/15 bg-gradient-to-br from-[#6f24ff] via-[#a044f2] to-[#ed4ca9] p-4 shadow-2xl shadow-fuchsia-950/40">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/65">{tr("Brand system")}</p>
            <p className="mt-2 display text-3xl italic text-white">{tr("Make the idea visible.")}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#15172f]/90 p-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/45">{tr("Generated identity")}</p>
          <div className="mt-4 flex gap-2">
            {['#7A1E8C', '#E2468F', '#F27DC2', '#F7B8DD'].map((color) => <span key={color} className="h-7 flex-1 rounded-lg" style={{ background: color }} />)}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-4 backdrop-blur-sm">
          <p className="text-xs font-medium text-white/80">{tr(project.name)}</p>
          <p className="mt-2 font-mono text-[10px] text-white/45">{tr("BRANDBOOK / 04 MODULES")}</p>
        </div>
      </div>
      <p className="absolute bottom-7 left-8 font-mono text-[10px] uppercase tracking-[0.12em] text-white/45">{tr("Interface conceptuelle · univers produit")}</p>
    </div>
  );
}

function PulseMindVisual() {
  return (
    <div className="relative min-h-[260px] overflow-hidden rounded-[22px] bg-[#291b13]">
      <img src="/images/pulsemind-cover.webp" alt={tr("Visuel officiel PulseMind")} className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.03]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#21140d] via-[#21140d]/10 to-transparent" />
      <div className="absolute left-5 top-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#f3dcc0]">
        <Radio className="h-3.5 w-3.5" aria-hidden />{tr(" Audio AI / daily ritual")}</div>
      <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-5">
        <div className="flex h-9 items-end gap-1" aria-hidden>
          {[35, 60, 44, 82, 52, 72, 40, 94, 55, 70, 36].map((height, index) => <span key={index} className="w-1 rounded-full bg-[#E3B98A]" style={{ height: `${height}%` }} />)}
        </div>
        <p className="max-w-[150px] text-right display text-xl italic text-[#fbf1e6]">{tr("An audio that meets you where you are.")}</p>
      </div>
    </div>
  );
}

function SpotersVisual() {
  return (
    <div className="relative min-h-[260px] overflow-hidden rounded-[22px] bg-[#06151b]">
      <div className="absolute inset-0 opacity-75" style={{ backgroundImage: 'linear-gradient(rgba(94,227,245,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(94,227,245,.12) 1px, transparent 1px)', backgroundSize: '24px 24px', transform: 'perspective(500px) rotateX(42deg) scale(1.35)' }} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(94,227,245,.2),transparent_42%)]" />
      <Map className="absolute left-6 top-6 h-4 w-4 text-[#5EE3F5]" aria-hidden />
      <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#5EE3F5]/50" />
      <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5EE3F5] shadow-[0_0_0_10px_rgba(94,227,245,.12),0_0_35px_rgba(94,227,245,.8)]" />
      <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5EE3F5]/70">{tr("46.2044° N · 6.1432° E")}</p>
          <p className="mt-1 display text-xl italic text-[#e6fbff]">{tr("The fairest place to meet.")}</p>
        </div>
        <span className="rounded-full border border-[#5EE3F5]/40 px-2 py-1 font-mono text-[9px] uppercase text-[#b5f2fa]">{tr("midpoint")}</span>
      </div>
    </div>
  );
}

function ProductVisual({ project }: { project: Project }) {
  if (project.slug === 'brandrocket') return <BrandRocketVisual project={project} />;
  if (project.slug === 'pulsemind') return <PulseMindVisual />;
  return <SpotersVisual />;
}

export function ShowcasePlate({ project }: { project: Project }) {
  const isPrimary = project.slug === 'brandrocket';
  return (
    <article className={`group relative overflow-hidden rounded-[26px] border border-white/10 bg-[#11151d] transition-transform duration-500 hover:-translate-y-1 ${isPrimary ? 'md:col-span-2' : ''}`}>
      <Link to={`/projets/${project.slug}`} className="block focus:outline-none">
        <div className="p-3 md:p-4">
          <ProductVisual project={project} />
        </div>
        <div className="grid gap-5 px-5 pb-6 pt-2 md:grid-cols-[1fr_auto] md:px-7 md:pb-7">
          <div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-300">
              <span style={{ color: project.theme.accent }}>{tr(project.index)}</span>
              <span className="h-px w-6 bg-ink-600" />
              {tr(project.category)}
            </div>
            <h3 className="mt-3 text-2xl font-medium tracking-[-0.035em] text-ink-50 md:text-3xl">{tr(project.name)}</h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-200">{tr(project.pitch)}</p>
          </div>
          <div className="flex items-end gap-2 md:flex-col md:items-end md:justify-between">
            <span className="rounded-lg border px-3 py-1 text-xs" style={{ borderColor: `${project.theme.accent}66`, color: project.theme.accentSoft }}>{tr(project.role)}</span>
            <span className="inline-flex items-center gap-1 text-sm text-ink-50 transition-colors group-hover:text-mint-200">{tr("Étude de cas ")}<ArrowRight className="h-4 w-4" aria-hidden /></span>
          </div>
        </div>
      </Link>
      <div className="flex flex-wrap gap-2 border-t border-white/10 px-5 py-4 md:px-7">
        {project.tags.slice(0, isPrimary ? 5 : 4).map((tag) => <span key={tag} className="rounded bg-white/[0.05] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-300">{tr(tag)}</span>)}
        <a href={project.url} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1 text-xs text-ink-100 transition-colors hover:text-mint-200">{tr("Site officiel ")}<ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></a>
      </div>
    </article>
  );
}

export function ShowcaseMediaNote() {
  return <p className="mt-5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-400"><ImageIcon className="h-3.5 w-3.5" aria-hidden />{tr(" Visuels officiels disponibles · captures produit à intégrer sur validation")}</p>;
}
