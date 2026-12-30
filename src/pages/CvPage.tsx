import '@/folio/polish.css';
import { ArrowUpRight, BadgeCheck, Download, GraduationCap, Languages, MapPin, Printer } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { contact, certifications, education, experiences, identity, languages, LINKEDIN_URL } from '@/data/profile';
import { projects } from '@/data/projects';
import { levelMeta, skillDomains } from '@/data/skills';
import { downloadPdf, type PdfLine } from '@/lib/pdf';

const SUMMARY = "Professionnel hybride à l'interface de la Business Intelligence, de l'IA appliquée et du produit numérique. Après près de six ans en BI chez Evoteo puis Audemars Piguet, je conçois depuis mars 2024 des produits web intégrant l'IA, de l'analyse du besoin à la mise en production. Je transforme des problématiques métier en solutions lisibles, utiles et livrables.";

function buildCvLines(): PdfLine[] {
  const lines: PdfLine[] = [
    { kind: 'text', text: 'FLORIAN GUILLOT', size: 25, bold: true, gray: 0.08 },
    { kind: 'text', text: identity.positioning, size: 11, gray: 0.35, gapBefore: 3 },
    { kind: 'text', text: contact.phone, size: 10, bold:true, gapBefore:4,link:'tel:'+contact.phone.split(' ').join('') },
    { kind:'text',text:contact.address+' · Genève · LinkedIn : ' + LINKEDIN_URL.replace('https://www.', ''), size: 8.5, gray: 0.45, gapBefore: 5, link: LINKEDIN_URL },
    { kind: 'rule', gapBefore: 12 },
    { kind: 'text', text: 'RÉSUMÉ PROFESSIONNEL', size: 10, bold: true, gray: 0.12, gapBefore: 7 },
    { kind: 'text', text: SUMMARY, size: 9.5, gray: 0.18, gapBefore: 4 },
    { kind: 'text', text: 'EXPÉRIENCES', size: 10, bold: true, gray: 0.12, gapBefore: 16 },
  ];
  for (const experience of experiences) {
    lines.push({ kind: 'text', text: `${experience.period}  |  ${experience.company}`, size: 10.5, bold: true, gray: 0.08, gapBefore: 8 });
    lines.push({ kind: 'text', text: `${experience.title} · ${experience.contract ? `${experience.place} · ${experience.contract}` : experience.place}`, size: 8.5, italic: true, gray: 0.4 });
    for (const highlight of experience.highlights.slice(0, 5)) lines.push({ kind: 'text', text: '• ' + highlight, size: 8.8, gray: 0.2 });
  }
  lines.push({ kind: 'text', text: 'PROJETS SÉLECTIONNÉS', size: 10, bold: true, gray: 0.12, gapBefore: 15 });
  for (const project of projects) {
    lines.push({ kind: 'text', text: `${project.name} - ${project.role}`, size: 9.8, bold: true, gray: 0.08, gapBefore: 6 });
    lines.push({ kind: 'text', text: project.pitch, size: 8.8, gray: 0.2 });
    lines.push({ kind: 'text', text: project.urlLabel, size: 8.2, italic: true, gray: 0.4, link: new URL(project.url,window.location.origin).href });
  }
  lines.push({ kind: 'text', text: 'COMPÉTENCES PRINCIPALES', size: 10, bold: true, gray: 0.12, gapBefore: 15 });
  for (const domain of skillDomains.slice(0, 4)) {
    lines.push({ kind: 'text', text: domain.title, size: 9.2, bold: true, gray: 0.1, gapBefore: 5 });
    lines.push({ kind: 'text', text: domain.skills.filter((skill) => skill.level !== 'intermediaire').slice(0, 7).map((skill) => `${skill.name} (${levelMeta[skill.level].label.toLowerCase()})`).join(' · '), size: 8.5, gray: 0.22 });
  }
  lines.push({ kind: 'text', text: 'FORMATION · CERTIFICATION · LANGUES', size: 10, bold: true, gray: 0.12, gapBefore: 15 });
  for (const item of education) lines.push({ kind: 'text', text: `${item.title} - ${item.school}, ${item.place} (${item.period})`, size: 8.8, gray: 0.18 });
  for (const certification of certifications) lines.push({ kind: 'text', text: `${certification.title} - ${certification.note}`, size: 8.8, gray: 0.18 });
  lines.push({ kind: 'text', text: languages.map((language) => `${language.name} : ${language.level}`).join(' · '), size: 8.8, gray: 0.18 });
  return lines;
}

export default function CvPage() {
  usePageMeta('CV - Florian Guillot', 'CV public de Florian Guillot, Business Intelligence, Applied AI et Digital Product.');

  return (
    <div className="fg-cv-page min-h-screen bg-[#0b0d12] pb-24 pt-28 md:pt-36">
      <div className="shell">
        <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-4">
          <p className="meta text-mint-200">Curriculum vitae</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => downloadPdf(buildCvLines(), 'CV-Florian-Guillot-public.pdf', 'CV Florian Guillot')} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-mint-200 px-5 text-sm font-medium text-ink-900 transition-colors hover:bg-mint-100"><Download className="h-4 w-4" aria-hidden /> Télécharger le PDF</button>
            <button type="button" onClick={() => window.print()} className="no-print inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-ink-500 px-4 text-sm text-ink-100 transition-colors hover:border-ink-300"><Printer className="h-4 w-4" aria-hidden /> Imprimer</button>
          </div>
        </div>

        <article className="cv-paper bg-[#f4f1ea] text-[#171a1e] shadow-[0_30px_100px_rgba(0,0,0,.35)] print:shadow-none">
          <header className="grid gap-8 border-b border-[#c8c4bb] px-6 py-8 sm:px-10 md:grid-cols-[1fr_auto] md:px-14 md:py-12">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#68706e]">Genève &nbsp; / &nbsp; Suisse</p>
              <h1 className="mt-4 font-sans text-[clamp(2.8rem,7vw,6rem)] font-medium leading-[.9] tracking-[-.065em]">Florian <span>Guillot</span></h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#343b3d]">{identity.positioning}</p>
            </div>
            <div className="flex flex-col items-start justify-between gap-6 md:items-end">
              <div className="cv-photo flex items-center gap-4 rounded-[24px] border border-[#d7d2c7] bg-[#ece8df] p-3 md:gap-5 md:p-4">
                <img src="/images/florian-portrait.webp" alt="Portrait de Florian Guillot" className="h-20 w-20 rounded-[20px] object-cover md:h-28 md:w-28" />
                <div>
                  <p>Route de Collex</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[.16em] text-[#68706e]">1293 Bellevue</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[.16em] text-[#68706e]">Genève, CH</p>
                </div>
              </div>
              <a className="direct-call" href={'tel:'+contact.phone.split(' ').join('')}>{contact.phone}</a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-[#315e4c] underline decoration-[#a6cbb6] underline-offset-4">LinkedIn <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></a>
            </div>
          </header>

          <div className="cv-grid grid">
            <div className="px-6 py-8 sm:px-10 md:px-14 md:py-12">
              <section aria-labelledby="resume-professionnel">
                <p id="resume-professionnel" className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#54816c]">Résumé professionnel</p>
                <p className="mt-4 max-w-3xl text-lg leading-[1.65] text-[#252b2d]">{SUMMARY}</p>
              </section>

              <section className="mt-12" aria-labelledby="experiences">
                <div className="flex items-baseline justify-between gap-4"><h2 id="experiences" className="text-2xl font-medium tracking-[-.04em]">Expériences</h2><span className="font-mono text-[10px] uppercase tracking-[.12em] text-[#7b817e]">2018 - aujourd’hui</span></div>
                <ol className="mt-7 space-y-8 border-l border-[#b8b6ae] pl-5 sm:pl-7">
                  {experiences.map((experience) => <li key={experience.id} className="relative"><span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-[#f4f1ea] bg-[#54816c] sm:-left-[33px]" aria-hidden /><p className="font-mono text-[10px] uppercase tracking-[.1em] text-[#68706e]">{experience.period} · {experience.contract ?? 'Indépendant'}</p><h3 className="mt-2 text-lg font-medium">{experience.company}</h3><p className="mt-0.5 text-sm text-[#68706e]">{experience.title} · {experience.place}</p><p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#343b3d]">{experience.summary}</p><details className="mt-3 group"><summary className="cursor-pointer list-none text-xs font-medium text-[#315e4c] underline decoration-[#a6cbb6] underline-offset-4">Contributions principales <span className="ml-1 inline-block transition-transform group-open:rotate-90">→</span></summary><ul className="mt-3 grid gap-x-6 gap-y-1 text-xs leading-relaxed text-[#555d5c] sm:grid-cols-2">{experience.highlights.slice(0, 6).map((highlight) => <li key={highlight}>- {highlight}</li>)}</ul></details></li>)}
                </ol>
              </section>

              <section className="mt-12" aria-labelledby="realisations-cv"><h2 id="realisations-cv" className="text-2xl font-medium tracking-[-.04em]">Projets sélectionnés</h2><div className="mt-6 grid gap-3 sm:grid-cols-2">{projects.map((project) => <article key={project.slug} className="border border-[#cbc8c0] p-4"><p className="font-mono text-[10px] text-[#54816c]">{project.index} · {project.role}</p><h3 className="mt-3 text-base font-medium">{project.name}</h3><p className="mt-2 text-xs leading-relaxed text-[#555d5c]">{project.tagline}</p><a href={project.url} target={project.slug==='suivi'?undefined:'_blank'} rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-xs text-[#315e4c] underline underline-offset-4">{project.urlLabel} <ArrowUpRight className="h-3 w-3" aria-hidden /></a></article>)}</div></section>
            </div>

            <aside className="border-t border-[#c8c4bb] bg-[#e9e6de] px-6 py-8 sm:px-10 lg:border-l lg:border-t-0 lg:px-7 lg:py-12">
              <section aria-labelledby="competences"><h2 id="competences" className="font-mono text-[10px] font-medium uppercase tracking-[.16em] text-[#54816c]">Compétences principales</h2><div className="mt-6 space-y-6">{skillDomains.slice(0, 4).map((domain) => <div key={domain.id}><h3 className="text-sm font-medium">{domain.title}</h3><p className="mt-2 text-xs leading-[1.7] text-[#555d5c]">{domain.skills.filter((skill) => skill.level !== 'intermediaire').slice(0, 6).map((skill) => skill.name).join(' · ')}</p></div>)}</div></section>
              <section className="mt-10 border-t border-[#cbc8c0] pt-7" aria-labelledby="coordonnees"><h2 id="coordonnees" className="font-mono text-[10px] font-medium uppercase tracking-[.16em] text-[#54816c]">Repères</h2><dl className="mt-5 space-y-5 text-sm"><div><dt className="flex items-center gap-2 text-[#68706e]"><MapPin className="h-3.5 w-3.5" aria-hidden /> Mobilité</dt><dd className="mt-1">{contact.address}<br />Genève · Suisse romande<br />Région lyonnaise</dd></div><div><dt className="flex items-center gap-2 text-[#68706e]"><Languages className="h-3.5 w-3.5" aria-hidden /> Langues</dt><dd className="mt-1">Français · langue maternelle<br />Anglais · opérationnel</dd></div><div><dt className="flex items-center gap-2 text-[#68706e]"><GraduationCap className="h-3.5 w-3.5" aria-hidden /> Formation</dt>{education.map((item) => <dd key={item.title} className="mt-1">{item.title}<span className="block text-xs text-[#68706e]">{item.school}, {item.place} · {item.period}</span></dd>)}</div><div><dt className="flex items-center gap-2 text-[#68706e]"><BadgeCheck className="h-3.5 w-3.5" aria-hidden /> Certification</dt>{certifications.map((item) => <dd key={item.title} className="mt-1">{item.title}<span className="block text-xs text-[#68706e]">{item.note}</span></dd>)}</div></dl></section>
              <p className="mt-10 border-t border-[#cbc8c0] pt-5 text-[10px] leading-relaxed text-[#68706e]">Téléchargez la version PDF pour conserver mon parcours et mes coordonnées professionnelles.</p>
            </aside>
          </div>
        </article>
      </div>
    </div>
  );
}
