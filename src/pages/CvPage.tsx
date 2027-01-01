import { tr } from '@/i18n';
import '@/folio/polish.css';
import { ArrowLeft, ArrowUpRight, BadgeCheck, Download, GraduationCap, Languages, MapPin, Printer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';
import { contact, certifications, education, experiences, identity, languages, LINKEDIN_URL } from '@/data/profile';
import { projects } from '@/data/projects';
import { levelMeta, skillDomains } from '@/data/skills';
import { downloadPdf, type PdfLine } from '@/lib/pdf';

const SUMMARY = "Professionnel hybride à l'interface de la Business Intelligence, de l'IA appliquée et du produit numérique. Après près de six ans en BI chez Evoteo puis Audemars Piguet, je conçois depuis mars 2024 des produits web intégrant l'IA, de l'analyse du besoin à la mise en production. Je transforme des problématiques métier en solutions lisibles, utiles et livrables.";

function buildCvLines(): PdfLine[] {
  const lines: PdfLine[] = [
    { kind: 'text', text: 'FLORIAN GUILLOT', size: 28, bold: true, gray: 0.08 },
    { kind: 'text', text: identity.positioning, size: 11, gray: 0.35, gapBefore: 3 },
    { kind: 'text', text: contact.phone, size: 10, bold:true, gapBefore:4,link:'tel:'+contact.phone.split(' ').join('') },
    { kind:'text',text:'flo.guill@gmail.com',size:10,link:'mailto:flo.guill@gmail.com' },
    { kind:'text',text:contact.address+tr(' · Mobilité : Genève et Vaud · LinkedIn : ') + LINKEDIN_URL.replace('https://www.', ''), size: 8.5, gray: 0.45, gapBefore: 5, link: LINKEDIN_URL },
    { kind: 'rule', gapBefore: 12 },
    { kind: 'text', text: 'RÉSUMÉ PROFESSIONNEL', size: 12, bold: true, accent:true, gray: 0.12, gapBefore: 7 },
    { kind: 'text', text: SUMMARY, size: 9.5, gray: 0.18, gapBefore: 4 },
    { kind: 'text', text: 'EXPÉRIENCES', size: 12, bold: true, accent:true, gray: 0.12, gapBefore: 16 },
  ];
  for (const experience of experiences) {
    lines.push({ kind: 'text', text: `${tr(experience.period)}  |  ${tr(experience.company)}`, size: 11, bold: true, gray: 0.08, gapBefore: 15 });
    lines.push({ kind: 'text', text: `${tr(experience.title)} · ${experience.contract ? `${tr(experience.place)} · ${tr(experience.contract)}` : experience.place}`, size: 8.5, italic: true, gray: 0.4 });
    for (const highlight of experience.highlights.slice(0, 6)) lines.push({ kind: 'text', text: '• ' + tr(highlight), size: 9.5, gray: 0.2, gapBefore: 1.5 });
  }
  lines.push({ kind: 'break' });
  lines.push({ kind: 'text', text: 'PROJETS SÉLECTIONNÉS', size: 12, bold: true, accent:true, gray: 0.12, gapBefore: 15 });
  for (const project of projects) {
    lines.push({ kind: 'text', text: `${tr(project.name)} - ${tr(project.role)}`, size: 9.8, bold: true, gray: 0.08, gapBefore: 6 });
    lines.push({ kind: 'text', text: project.pitch, size: 8.8, gray: 0.2 });
    lines.push({ kind: 'text', text: project.urlLabel, size: 8.2, italic: true, gray: 0.4, link: new URL(project.url,import.meta.env.VITE_SITE_URL || 'https://florian-guillot-portfolio.netlify.app/').href });
  }
  lines.push({ kind: 'text', text: 'COMPÉTENCES PRINCIPALES', size: 12, bold: true, accent:true, gray: 0.12, gapBefore: 15 });
  for (const domain of skillDomains.slice(0, 4)) {
    lines.push({ kind: 'text', text: domain.title, size: 9.2, bold: true, gray: 0.1, gapBefore: 5 });
    lines.push({ kind: 'text', text: domain.skills.filter((skill) => skill.level !== 'intermediaire').map((skill) => `${tr(skill.name)} (${tr(levelMeta[skill.level].label).toLowerCase()})`).join(' · '), size: 8.5, gray: 0.22 });
  }
  lines.push({ kind: 'text', text: 'FORMATION · CERTIFICATION · LANGUES', size: 12, bold: true, accent:true, gray: 0.12, gapBefore: 15 });
  for (const item of education) lines.push({ kind: 'text', text: `${tr(item.title)} - ${item.school}, ${tr(item.place)} (${tr(item.period)})`, size: 8.8, gray: 0.18 });
  for (const certification of certifications) lines.push({ kind: 'text', text: `${certification.title} - ${tr(certification.note)}`, size: 8.8, gray: 0.18 });
  lines.push({ kind: 'text', text: languages.map((language) => `${tr(language.name)} : ${tr(language.level)}`).join(' · '), size: 8.8, gray: 0.18 });
  return lines.map(line=>line.kind==='text'?{...line,text:tr(line.text)}:line);
}

export default function CvPage() {
  const navigate = useNavigate();
  function returnToPortfolio() {
    // BrowserRouter counts entries created by navigation within the portfolio.
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate('/', { replace: true });
    }
  }
  usePageMeta('CV - Florian Guillot', 'CV public de Florian Guillot, Business Intelligence, Applied AI et Digital Product.');

  return (
    <div className="fg-cv-page min-h-screen bg-[#0b0d12] pb-24 pt-28 md:pt-36">
      <div className="shell">
        <button type="button" onClick={returnToPortfolio} className="no-print meta mb-4 inline-flex min-h-[44px] items-center gap-2 text-[var(--tone)] transition-opacity hover:opacity-70">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />{tr(" Retour au portfolio")}</button>
        <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-4">
          <p className="meta text-[var(--line)]">{tr("Curriculum vitae")}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => downloadPdf(buildCvLines(), 'CV-Florian-Guillot-public.pdf', 'CV Florian Guillot')} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg cv-download px-5 text-sm font-medium text-ink-900 transition-colors "><Download className="h-4 w-4" aria-hidden />{tr(" Télécharger le PDF")}</button>
            <button type="button" onClick={() => window.print()} className="no-print inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-ink-500 px-4 text-sm text-ink-100 transition-colors hover:border-ink-300"><Printer className="h-4 w-4" aria-hidden />{tr(" Imprimer")}</button>
          </div>
        </div>

        <article className="cv-paper bg-[#ffffff] text-[#171a1e] shadow-[0_30px_100px_rgba(0,0,0,.35)] print:shadow-none">
          <header className="grid gap-8 border-b border-[#d2d4d9] px-6 py-8 sm:px-10 md:grid-cols-[1fr_auto] md:px-14 md:py-12">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#515564]">{tr("Genève   /   Suisse")}</p>
              <h1 className="mt-4 font-sans text-[clamp(2.8rem,7vw,6rem)] font-medium leading-[.9] tracking-[-.065em]">Florian <span>Guillot</span></h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#333642]">{tr(identity.positioning)}</p>
            </div>
            <div className="flex flex-col items-start justify-between gap-6 md:items-end">
              <div className="cv-photo flex items-center gap-4 rounded-[24px] border border-[#d2d4d9] bg-[#f5f6f8] p-3 md:gap-5 md:p-4">
                <img src="/images/florian-portrait.webp" alt={tr("Portrait de Florian Guillot")} className="h-20 w-20 rounded-[20px] object-cover md:h-28 md:w-28" />
                <div>
                  <p>{tr("Route de Collex")}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[.16em] text-[#515564]">{tr("1293 Bellevue")}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[.16em] text-[#515564]">{tr("Genève, CH")}</p>
                </div>
              </div>
              <a className="direct-call" href={'tel:'+contact.phone.split(' ').join('')}>{contact.phone}</a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-[#b12a10] underline decoration-[#ff9064] underline-offset-4">LinkedIn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></a>
            </div>
          </header>

          <div className="cv-grid grid">
            <div className="px-6 py-8 sm:px-10 md:px-14 md:py-12">
              <section aria-labelledby="resume-professionnel">
                <p id="resume-professionnel" className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#b12a10]">{tr("Résumé professionnel")}</p>
                <p className="mt-4 max-w-3xl text-lg leading-[1.65] text-[#262830]">{tr(SUMMARY)}</p>
              </section>

              <section className="mt-12" aria-labelledby="experiences">
                <div className="flex items-baseline justify-between gap-4"><h2 id="experiences" className="text-2xl font-medium tracking-[-.04em]">{tr("Expériences")}</h2><span className="font-mono text-[10px] uppercase tracking-[.12em] text-[#505365]">{tr("2018 - aujourd’hui")}</span></div>
                <ol className="mt-7 space-y-8 border-l border-[#ccd0d8] pl-5 sm:pl-7">
                  {experiences.map((experience) => <li key={experience.id} className="relative"><span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-[#ffffff] bg-[#b12a10] sm:-left-[33px]" aria-hidden /><p className="font-mono text-[10px] uppercase tracking-[.1em] text-[#515564]">{tr(experience.period)} · {tr(experience.contract ?? 'Indépendant')}</p><h3 className="mt-2 text-lg font-medium">{tr(experience.company)}</h3><p className="mt-0.5 text-sm text-[#515564]">{tr(experience.title)} · {tr(experience.place)}</p><p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#333642]">{tr(experience.summary)}</p><details className="mt-3 group"><summary className="cursor-pointer list-none text-xs font-medium text-[#b12a10] underline decoration-[#ff9064] underline-offset-4">{tr("Contributions principales ")}<span className="ml-1 inline-block transition-transform group-open:rotate-90">→</span></summary><ul className="mt-3 grid gap-x-6 gap-y-1 text-xs leading-relaxed text-[#484c58] sm:grid-cols-2">{experience.highlights.slice(0, 6).map((highlight) => <li key={highlight}>- {tr(highlight)}</li>)}</ul></details></li>)}
                </ol>
              </section>

              <section className="mt-12" aria-labelledby="realisations-cv"><h2 id="realisations-cv" className="text-2xl font-medium tracking-[-.04em]">{tr("Projets sélectionnés")}</h2><div className="mt-6 grid gap-3 sm:grid-cols-2">{projects.map((project) => <article key={project.slug} className="border border-[#d7d9de] p-4"><p className="font-mono text-[10px] text-[#b12a10]">{tr(project.index)} · {tr(project.role)}</p><h3 className="mt-3 text-base font-medium">{tr(project.name)}</h3><p className="mt-2 text-xs leading-relaxed text-[#484c58]">{tr(project.tagline)}</p><a href={project.url} target={project.slug==='suivi'?undefined:'_blank'} rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-xs text-[#b12a10] underline underline-offset-4">{tr(project.urlLabel)} <ArrowUpRight className="h-3 w-3" aria-hidden /></a></article>)}</div></section>
            </div>

            <aside className="border-t border-[#d2d4d9] bg-[#f3f4f6] px-6 py-8 sm:px-10 lg:border-l lg:border-t-0 lg:px-7 lg:py-12">
              <section aria-labelledby="competences"><h2 id="competences" className="font-mono text-[10px] font-medium uppercase tracking-[.16em] text-[#b12a10]">{tr("Compétences principales")}</h2><div className="mt-6 space-y-6">{skillDomains.slice(0, 4).map((domain) => <div key={domain.id}><h3 className="text-sm font-medium">{tr(domain.title)}</h3><p className="mt-2 text-xs leading-[1.7] text-[#484c58]">{domain.skills.filter((skill) => skill.level !== 'intermediaire').slice(0, 6).map((skill) => skill.name).join(' · ')}</p></div>)}</div></section>
              <section className="mt-10 border-t border-[#d7d9de] pt-7" aria-labelledby="coordonnees"><h2 id="coordonnees" className="font-mono text-[10px] font-medium uppercase tracking-[.16em] text-[#b12a10]">{tr("Repères")}</h2><dl className="mt-5 space-y-5 text-sm"><div><dt className="flex items-center gap-2 text-[#515564]"><MapPin className="h-3.5 w-3.5" aria-hidden />{tr(" Mobilité")}</dt><dd className="mt-1">{contact.address}<br />{tr("Genève · Vaud")}</dd></div><div><dt className="flex items-center gap-2 text-[#515564]"><Languages className="h-3.5 w-3.5" aria-hidden />{tr(" Langues")}</dt><dd className="mt-1">{tr("Français · langue maternelle")}<br />{tr("Anglais · opérationnel")}</dd></div><div><dt className="flex items-center gap-2 text-[#515564]"><GraduationCap className="h-3.5 w-3.5" aria-hidden />{tr(" Formation")}</dt>{education.map((item) => <dd key={item.title} className="mt-1">{tr(item.title)}<span className="block text-xs text-[#515564]">{tr(item.school)}, {tr(item.place)} · {tr(item.period)}</span></dd>)}</div><div><dt className="flex items-center gap-2 text-[#515564]"><BadgeCheck className="h-3.5 w-3.5" aria-hidden />{tr(" Certification")}</dt>{certifications.map((item) => <dd key={item.title} className="mt-1">{tr(item.title)}<span className="block text-xs text-[#515564]">{tr(item.note)}</span></dd>)}</div></dl></section>
              <p className="mt-10 border-t border-[#d7d9de] pt-5 text-[10px] leading-relaxed text-[#515564]">{tr("Téléchargez la version PDF pour conserver mon parcours et mes coordonnées professionnelles.")}</p>
            </aside>
          </div>
        </article>
      </div>
    </div>
  );
}
