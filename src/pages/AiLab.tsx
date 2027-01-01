import { tr } from '@/i18n';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Disclaimer } from '@/components/ui/Disclaimer';
import { Reveal } from '@/components/ui/Reveal';
import { JobMatchAnalyzer } from '@/components/ai/JobMatchAnalyzer';

type Step = { label: string; detail: string; out: string };

const NEED_SCENARIOS: { title: string; input: string; steps: Step[] }[] = [
  {
    title: 'Suivi des ventes retail',
    input: "Nos directeurs de boutique veulent suivre les ventes chaque matin, comparer au mois dernier, et savoir quels produits dé stocker.",
    steps: [
      { label: 'Objectif', detail: 'Pilotage quotidien des ventes boutique', out: 'Un tableau de bord consulté chaque matin avant ouverture.' },
      { label: 'Exigences', detail: 'Vue jour / MTD, comparaison M-1, alerte sur rupture', out: '3 écrans : synthèse, produits, évolution.' },
      { label: 'Contraintes', detail: 'Données ERP nocturnes, droits par pays', out: 'Actualisation 6h, sécurité au niveau des lignes.' },
      { label: 'Données', detail: 'Ventes, stock, catalogue, calendrier', out: '1 table de faits + 4 dimensions (étoile).' },
      { label: 'KPI', detail: 'CA, marge, panier moyen, atteinte objectif', out: '4 KPI avec comparaison période précédente.' },
    ],
  },
  {
    title: 'Automatisation des réclamations',
    input: "Le service après-vente reçoit 200 réclamations par semaine par e-mail. Il faut les trier, les classer et prioriser sans perdre de temps.",
    steps: [
      { label: 'Objectif', detail: 'Réduire le temps de tri manuel', out: 'Tri automatique en 3 files : critique, standard, info.' },
      { label: 'Exigences', detail: 'Classification par thème, extraction du produit concerné, résumé', out: 'Chaque réclamation arrive pré-qualifiée.' },
      { label: 'Contraintes', detail: 'Données clients sensibles, RGPD', out: 'Traitement dans l’UE, pas de stockage du texte source.' },
      { label: 'Données', detail: 'E-mails, CRM produits, grille de priorité', out: 'Pipeline : e-mail → LLM → CRM.' },
      { label: 'KPI', detail: 'Délai de première réponse, taux de classification correcte', out: 'Suivi hebdomadaire des deux indicateurs.' },
    ],
  },
];

const WORKFLOW_STEPS = [
  { label: 'Entrée utilisateur', io: 'Formulaire : brief, couleurs, mots-clés', out: 'Un objet structuré validé côté client.' },
  { label: 'Validation', io: 'Contraintes métier (longueurs, formats, budget)', out: 'Brief accepté ou messages d’erreur ciblés.' },
  { label: 'Appel LLM', io: 'Prompt système + brief structuré', out: 'Slogan, description et paramètres visuels.' },
  { label: 'Traitement', io: 'Génération d’images (2D / 3D) via API', out: '3 concepts de logo + variantes.' },
  { label: 'Contrôle', io: 'Règles de qualité et choix utilisateur', out: 'Concept retenu ou régénération demandée.' },
  { label: 'Livraison', io: 'Paiement Stripe confirmé', out: 'Brandbook + fichiers téléchargeables, e-mail envoyé.' },
];

const EXTRACTION_SCENARIOS: { title: string; text: string; extract: (t: string) => { label: string; value: string }[] }[] = [
  {
    title: 'E-mail de réclamation',
    text: 'Bonjour, j’ai acheté un casque Aura X2 le 12 mars dans votre boutique de Genève. Après trois semaines d’utilisation, l’oreillette gauche ne fonctionne plus. Je demande un échange sous garantie. Merci de me répondre avant le 30 avril. Cordialement, M. Durand.',
    extract: () => [
      { label: 'Produit', value: 'Casque Aura X2' },
      { label: 'Date d’achat', value: '12 mars' },
      { label: 'Magasin', value: 'Genève' },
      { label: 'Problème', value: 'Oreillette gauche hors service' },
      { label: 'Demande', value: 'Échange sous garantie' },
      { label: 'Échéance', value: '30 avril' },
      { label: 'Priorité suggérée', value: 'Standard' },
    ],
  },
  {
    title: 'Note de réunion',
    text: 'Réunion supply chain du 3 mai : les délais du fournisseur principal passent de 6 à 9 semaines. Impact estimé sur la collection hiver. Décision : constituer un stock tampon de 20 % sur les références critiques et revoir le point mensuel en bihebdomadaire jusqu’en septembre.',
    extract: () => [
      { label: 'Thème', value: 'Approvisionnement' },
      { label: 'Fait clé', value: 'Délais 6 → 9 semaines' },
      { label: 'Impact', value: 'Collection hiver' },
      { label: 'Décision 1', value: 'Stock tampon +20 % (réfs critiques)' },
      { label: 'Décision 2', value: 'Point bihebdomadaire' },
      { label: 'Horizon', value: 'Jusqu’en septembre' },
    ],
  },
  {
    title: 'Avis client produit',
    text: 'Excellente qualité sonore, je l’utilise tous les jours pour le télétravail. Le logiciel d’appairage est en revanche compliqué, j’ai mis une heure à connecter mes deux appareils. Livraison rapide en revanche.',
    extract: () => [
      { label: 'Sentiment', value: 'Positif avec réserve' },
      { label: 'Point fort', value: 'Qualité sonore' },
      { label: 'Point faible', value: 'Appairage compliqué' },
      { label: 'Logistique', value: 'Livraison rapide' },
      { label: 'Usage', value: 'Télétravail quotidien' },
    ],
  },
];

const DOC_SCENARIOS = [
  {
    title: 'Contrat de prestation (extrait)',
    summary: 'Prestation de conseil BI de 6 mois, facturation mensuelle, reconduction tacite, préavis de 2 mois.',
    points: ['Durée : 6 mois, reconduction tacite', 'Préavis : 2 mois', 'Paiement : 30 jours, facturation mensuelle', 'Périmètre : conseil et développement Power BI'],
  },
  {
    title: 'Rapport d’incident',
    summary: 'Indisponibilité du rapport commercial pendant 4 heures un samedi, cause : maintenance serveur non planifiée dans le calendrier.',
    points: ['Durée : 4 h (samedi)', 'Cause : maintenance non planifiée', 'Impact : rapports commerciaux indisponibles', 'Action : calendrier de maintenance partagé'],
  },
  {
    title: 'Fiche produit interne',
    summary: 'Enceinte Nomad Go : autonomie 14 h, Bluetooth 5.3, garantie 2 ans, prix conseillé 149 €.',
    points: ['Autonomie : 14 h', 'Connectivité : Bluetooth 5.3', 'Garantie : 2 ans', 'Prix conseillé : 149 €'],
  },
];

const CONTENT_SCENARIOS = [
  {
    title: 'Annonce de lancement',
    input: 'Lancer une application de méditation pour débutants, ton bienveillant, public francophone.',
    out: {
      title: 'Trouvez le calme, cinq minutes à la fois.',
      body: 'Une méditation guidée pensée pour les vrais débutants : pas de jargon, pas de pression. Cinq minutes par jour, une voix apaisante, et une progression qui s’adapte à votre rythme.',
      tags: ['bienveillant', 'débutant', '5 min'],
    },
  },
  {
    title: 'Message de relance panier',
    input: 'Relancer des clients qui ont abandonné un panier d’accessoires audio, ton direct et utile, sans remise agressive.',
    out: {
      title: 'Votre sélection vous attend (et elle est toujours disponible).',
      body: 'Vous aviez repéré des accessoires pour votre casque. Ils sont restés dans votre panier - stock limité sur certains coloris. Vous pouvez finaliser votre commande en un clic, sans code à saisir.',
      tags: ['direct', 'utile', 'sans pression'],
    },
  },
];

function SectionFrame({ id, index, title, children }: { id: string; index: string; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="panel mt-6 scroll-mt-24 p-6 md:p-8">
      <Reveal>
        <p className="meta flex items-center gap-3">
          <span className="text-mint-200">{tr(index)}</span>
          <span className="h-px w-8 bg-ink-500" />{tr(" Démonstration")}</p>
        <h2 className="display mt-3 text-2xl text-ink-50 md:text-3xl">{tr(title)}</h2>
      </Reveal>
      <div className="mt-6">{tr(children)}</div>
    </section>
  );
}

function NeedsDemo() {
  const [sel, setSel] = useState(0);
  const [text, setText] = useState(NEED_SCENARIOS[0].input);
  const scenario = NEED_SCENARIOS[sel];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <p className="meta mb-2">{tr("Scénario")}</p>
        <div className="flex flex-wrap gap-2">
          {NEED_SCENARIOS.map((s, i) => (
            <button
              key={s.title}
              type="button"
              onClick={() => {
                setSel(i);
                setText(s.input);
              }}
              className={`rounded-lg border px-3.5 py-1.5 text-xs transition-colors ${i === sel ? 'border-mint-200 bg-mint-200 text-ink-900' : 'border-ink-500 text-ink-200 hover:border-ink-300'}`}
              aria-pressed={i === sel}
            >
              {tr(s.title)}
            </button>
          ))}
        </div>
        <p className="meta mb-2 mt-6">{tr("Besoin métier (modifiable)")}</p>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} className="w-full resize-none rounded-xl border border-ink-500 bg-ink-900/70 p-4 text-sm leading-relaxed text-ink-50 focus:border-mint-200/60 focus:outline-none" />
        <Disclaimer tone="champagne">{tr("Démonstration à scénarios prédéfinis - les étapes affichées illustrent la méthode (besoin → objectifs → exigences → KPI), pas une génération d’IA en direct.")}</Disclaimer>
      </div>
      <ol className="space-y-3">
        {scenario.steps.map((s, i) => (
          <li key={s.label} className="relative rounded-xl border border-ink-600 bg-ink-900/60 p-4 pl-12">
            <span className="absolute left-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-mint-200/15 font-mono text-[11px] text-mint-200">{i + 1}</span>
            <p className="text-sm font-medium text-ink-50">{tr(s.label)} - <span className="font-normal text-ink-300">{tr(s.detail)}</span></p>
            <p className="mt-1.5 text-sm leading-relaxed text-mint-200">→ {tr(s.out)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function WorkflowDemo() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <div>
      <ol className="flex flex-col gap-0 lg:flex-row lg:items-stretch">
        {WORKFLOW_STEPS.map((s, i) => (
          <li key={s.label} className="flex flex-1 flex-col lg:flex-row">
            <button
              type="button"
              onClick={() => setActive(active === i ? null : i)}
              className={`flex-1 rounded-xl border p-4 text-left transition-colors ${active === i ? 'border-mint-200/60 bg-mint-200/[0.07]' : 'border-ink-600 bg-ink-900/60 hover:border-ink-400'}`}
              aria-expanded={active === i}
            >
              <p className="font-mono text-[10px] text-ink-300">{tr(String(i + 1).padStart(2, '0'))}</p>
              <p className="mt-1 text-sm font-medium text-ink-50">{tr(s.label)}</p>
            </button>
            {i < WORKFLOW_STEPS.length - 1 && (
              <span className="flex items-center justify-center py-1 lg:px-1" aria-hidden>
                <ArrowRight className="h-4 w-4 text-ink-400" />
              </span>
            )}
          </li>
        ))}
      </ol>
      {active !== null && (
        <div className="mt-4 grid gap-4 rounded-xl border border-mint-200/30 bg-mint-900/20 p-5 sm:grid-cols-2">
          <div>
            <p className="meta mb-1.5">{tr("Entrée de l’étape")}</p>
            <p className="text-sm leading-relaxed text-ink-100">{tr(WORKFLOW_STEPS[active].io)}</p>
          </div>
          <div>
            <p className="meta mb-1.5">{tr("Sortie de l’étape")}</p>
            <p className="text-sm leading-relaxed text-mint-200">{tr(WORKFLOW_STEPS[active].out)}</p>
          </div>
        </div>
      )}
      <p className="meta mt-4 normal-case tracking-normal">{tr("Cliquez sur une étape pour voir les données qui entrent et sortent. Basé sur le workflow réel de BrandRocket.")}</p>
    </div>
  );
}

function ExtractionDemo() {
  const [sel, setSel] = useState(0);
  const sc = EXTRACTION_SCENARIOS[sel];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <div className="flex flex-wrap gap-2">
          {EXTRACTION_SCENARIOS.map((s, i) => (
            <button key={s.title} type="button" onClick={() => setSel(i)} aria-pressed={i === sel}
              className={`rounded-lg border px-3.5 py-1.5 text-xs transition-colors ${i === sel ? 'border-mint-200 bg-mint-200 text-ink-900' : 'border-ink-500 text-ink-200 hover:border-ink-300'}`}>
              {tr(s.title)}
            </button>
          ))}
        </div>
        <blockquote className="mt-6 rounded-xl border border-ink-600 bg-ink-900/70 p-5 text-sm italic leading-relaxed text-ink-200">« {tr(sc.text)} »</blockquote>
        <Disclaimer tone="champagne">{tr("Extraction par règles déterministes sur des textes de démonstration - pas un appel LLM.")}</Disclaimer>
      </div>
      <div>
        <p className="meta mb-3">{tr("Informations extraites")}</p>
        <ul className="space-y-2">
          {sc.extract(sc.text).map((x) => (
            <li key={x.label} className="flex items-center justify-between gap-4 rounded-lg border border-ink-600 bg-ink-900/60 px-4 py-2.5 text-sm">
              <span className="text-ink-300">{tr(x.label)}</span>
              <span className="text-right font-medium text-ink-50">{tr(x.value)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DocDemo() {
  const [sel, setSel] = useState(0);
  const d = DOC_SCENARIOS[sel];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <div className="flex flex-wrap gap-2">
          {DOC_SCENARIOS.map((s, i) => (
            <button key={s.title} type="button" onClick={() => setSel(i)} aria-pressed={i === sel}
              className={`rounded-lg border px-3.5 py-1.5 text-xs transition-colors ${i === sel ? 'border-mint-200 bg-mint-200 text-ink-900' : 'border-ink-500 text-ink-200 hover:border-ink-300'}`}>
              {tr(s.title)}
            </button>
          ))}
        </div>
        <div className="mt-6 rounded-xl border border-ink-600 bg-ink-900/70 p-5">
          <p className="text-sm font-medium text-ink-50">{tr(d.title)}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink-300">{d.points.map((p) => <li key={p}>{tr(p)}</li>)}</ul>
        </div>
      </div>
      <div>
        <p className="meta mb-3">{tr("Résumé & classification")}</p>
        <p className="rounded-xl border border-mint-200/30 bg-mint-900/20 p-5 text-sm leading-relaxed text-ink-100">{tr(d.summary)}</p>
        <p className="mt-3 flex flex-wrap gap-2">
          {['Résumé', 'Classification : document professionnel', 'Points clés : extraits'].map((t) => (
            <span key={t} className="rounded border border-ink-500 px-3 py-1 text-xs text-ink-200">{tr(t)}</span>
          ))}
        </p>
        <Disclaimer tone="champagne">{tr("Documents fictifs, résumés préparés à l’avance - démonstration du parcours, pas d’un modèle en production.")}</Disclaimer>
      </div>
    </div>
  );
}

function ContentDemo() {
  const [sel, setSel] = useState(0);
  const c = CONTENT_SCENARIOS[sel];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <div className="flex flex-wrap gap-2">
          {CONTENT_SCENARIOS.map((s, i) => (
            <button key={s.title} type="button" onClick={() => setSel(i)} aria-pressed={i === sel}
              className={`rounded-lg border px-3.5 py-1.5 text-xs transition-colors ${i === sel ? 'border-mint-200 bg-mint-200 text-ink-900' : 'border-ink-500 text-ink-200 hover:border-ink-300'}`}>
              {tr(s.title)}
            </button>
          ))}
        </div>
        <p className="mt-6 rounded-xl border border-ink-600 bg-ink-900/70 p-5 text-sm leading-relaxed text-ink-200">{tr(c.input)}</p>
      </div>
      <div>
        <p className="meta mb-3">{tr("Contenu produit")}</p>
        <article className="rounded-xl border border-ink-600 bg-ink-900/70 p-5">
          <h3 className="display text-xl text-ink-50">{tr(c.out.title)}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-200">{tr(c.out.body)}</p>
          <p className="mt-3 flex flex-wrap gap-2">
            {c.out.tags.map((t) => (
              <span key={t} className="rounded bg-mint-200/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-mint-200">{tr(t)}</span>
            ))}
          </p>
        </article>
        <Disclaimer tone="champagne">{tr("Exemples rédigés à l’avance. Dans la vraie vie, cette étape est un appel LLM avec un prompt système - voir PulseMind.")}</Disclaimer>
      </div>
    </div>
  );
}

export default function AiLab() {
  usePageMeta('Applied AI Lab - Démonstrations', 'Simulations interactives : structuration d’un besoin, workflow IA, extraction d’informations, analyse documentaire, génération de contenu et analyse d’offre d’emploi.');
  return (
    <div className="fg-lab-page fg-ai-page pb-24 pt-28 md:pt-36">
      <div className="shell">
        <Link to="/" className="meta inline-flex items-center gap-2 text-ink-300 transition-colors hover:text-ink-50">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />{tr(" Retour au portfolio")}</Link>
        <header className="mt-8">
          <p className="meta text-mint-200">{tr("Applied AI Lab - simulations interactives")}</p>
          <h1 className="display mt-4 text-[clamp(2.2rem,5.5vw,4.25rem)] leading-[1.02] text-ink-50">{tr("Le besoin métier d’abord, ")}<span className="text-mint-200">{tr("l’IA ensuite.")}</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-200">{tr("Cinq démonstrations du même réflexe : partir d’un problème opérationnel, le structurer, puis montrer où l’IA apporte réellement quelque chose. Sans clé API, tout tourne en local.")}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Disclaimer tone="champagne">{tr("Simulations locales à scénarios prédéfinis - aucune génération IA en direct, aucun texte envoyé à un serveur.")}</Disclaimer>
          </div>
          <nav aria-label={tr("Démonstrations")} className="mt-8 flex flex-wrap gap-2">
            {[
              ['#besoin', 'Besoin → spécifications'],
              ['#workflow', 'Workflow automatisé'],
              ['#extraction', 'Extraction d’infos'],
              ['#documents', 'Analyse documentaire'],
              ['#contenu', 'Génération de contenu'],
              ['#compatibilite', 'Analyse d’offre'],
            ].map(([to, label]) => (
              <a key={to} href={to} className="rounded-lg border border-ink-500 px-4 py-1.5 text-xs text-ink-100 transition-colors hover:border-mint-200/60 hover:text-ink-50">
                {tr(label)}
              </a>
            ))}
          </nav>
        </header>

        <SectionFrame id="besoin" index="01" title={tr(<>Structurer un besoin <span className="text-mint-200">en spécifications.</span></>)}>
          <NeedsDemo />
        </SectionFrame>

        <SectionFrame id="workflow" index="02" title={tr(<>Un workflow automatisé, <span className="text-mint-200">étape par étape.</span></>)}>
          <WorkflowDemo />
        </SectionFrame>

        <SectionFrame id="extraction" index="03" title={tr(<>Du texte libre <span className="text-mint-200">aux données exploitables.</span></>)}>
          <ExtractionDemo />
        </SectionFrame>

        <SectionFrame id="documents" index="04" title={tr(<>Analyser un document <span className="text-mint-200">en trois secondes.</span></>)}>
          <DocDemo />
        </SectionFrame>

        <SectionFrame id="contenu" index="05" title={tr(<>D’une demande floue <span className="text-mint-200">à un contenu prêt à publier.</span></>)}>
          <ContentDemo />
        </SectionFrame>

        <SectionFrame id="compatibilite" index="06" title={tr(<>Analyse de compatibilité <span className="text-mint-200">avec une offre d’emploi.</span></>)}>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-200">{tr("Les recruteurs peuvent coller une annonce : le moteur compare ses attentes au référentiel public de ce portfolio, avec la méthode et ses limites expliquées. Les textes saisis ne sont jamais envoyés ni conservés - tout est calculé dans votre navigateur.")}</p>
          <div className="mt-6">
            <JobMatchAnalyzer />
          </div>
        </SectionFrame>
      </div>
    </div>
  );
}
