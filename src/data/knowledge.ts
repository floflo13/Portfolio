export type KnowledgeRef = { label: string; to: string };

export type KnowledgeEntry = {
  id: string;
  topic: string;
  keywords: string[];
  summary: string;
  points: string[];
  refs: KnowledgeRef[];
};

export const suggestedQuestions = [
  'Quelle est son expérience en Business Intelligence ?',
  'Quels projets IA a-t-il développés ?',
  'Quelle est son expertise Power BI ?',
  'Peut-il occuper un poste de Product Owner ?',
  'Quel était son rôle chez Audemars Piguet ?',
  'Comment utilise-t-il l’intelligence artificielle ?',
  'Quels outils et technologies maîtrise-t-il ?',
  'Quelle est son expérience en gestion de projet ?',
];

export const knowledge: KnowledgeEntry[] = [
  {
    id:'eglise',topic:'Suivi de l’église',
    keywords:['eglise','frequentation','suivi eglise','add lons','baptemes','pointages'],
    summary:'Florian a créé le site de l’église de Lons-le-Saunier et une application de suivi de fréquentation.',
    points:['Le tableau de bord relie réunions, présences et contrôles de qualité. Sa version publique utilise 180 profils fictifs.'],
    refs:[{label:'Suivi Église',to:'/projets/suivi'},{label:'ADD Lons',to:'/projets/eglise'}]
  },
  {
    id: 'bi',
    topic: 'Business Intelligence',
    keywords: ['business intelligence', 'bi', 'decisionnel', 'data analyst', 'reporting', 'tableau de bord', 'dashboard', 'kpi', 'indicateur', 'donnee', 'data'],
    summary:
      'Florian travaille en Business Intelligence depuis 2018 en poste (et avec Power BI depuis 2017) : près de six ans entre Evoteo et Audemars Piguet.',
    points: [
      'Evoteo, Lyon (2018-2020) - Data Analyst : recueil des besoins, spécifications, schémas en étoile, SSAS Tabular, rapports Power BI et SSRS.',
      'Audemars Piguet, Le Brassus (2020-2024) - BI Analyst : modèles SSAS Tabular, mesures DAX et KPI, rapports Power BI pour Retail, SAV, Supply Chain, Finance et RH.',
      'Formation des utilisateurs métiers et support en production.',
    ],
    refs: [
      { label: 'Parcours', to: '/#parcours' },
      { label: 'BI Lab', to: '/lab/bi' },
    ],
  },
  {
    id: 'powerbi',
    topic: 'Power BI',
    keywords: ['power bi', 'powerbi', 'dax', 'power query', 'ssas', 'tabular', 'ssrs', 'modele', 'etoile', 'star schema', 'mesure'],
    summary: 'Power BI est son outil principal depuis 2017, au niveau avancé.',
    points: [
      'Conception de modèles en étoile et de modèles SSAS Tabular.',
      'Écriture de mesures DAX (KPI, comparaisons de périodes, objectifs).',
      'Power Query pour la préparation des données ; SSRS pour les rapports paginés.',
      'Conception et animation de formations Power BI chez Evoteo.',
    ],
    refs: [
      { label: 'BI Lab - modèle et DAX', to: '/lab/bi' },
      { label: 'Compétences', to: '/#expertise' },
    ],
  },
  {
    id: 'ap',
    topic: 'Audemars Piguet',
    keywords: ['audemars', 'piguet', 'ap', 'horlog', 'brassus', 'suisse', 'luxe', 'montre'],
    summary: 'De juin 2020 à mars 2024, Florian était Business Intelligence Analyst (CDI) chez Audemars Piguet, au Brassus.',
    points: [
      'Création et maintenance de modèles de données SSAS Tabular, modélisation en étoile.',
      'Création de mesures et d’indicateurs clés de performance.',
      'Développement et maintenance de rapports Power BI.',
      'Accompagnement des départements Retail, SAV, Supply Chain, Finance et RH.',
      'Gestion de projets avec Azure DevOps, formation des utilisateurs, support de production.',
    ],
    refs: [{ label: 'Parcours', to: '/#parcours' }],
  },
  {
    id: 'evoteo',
    topic: 'Evoteo',
    keywords: ['evoteo', 'lyon', 'conseil', 'consultant'],
    summary: 'De juin 2018 à juin 2020, Florian était Data Analyst (CDI) chez Evoteo, à Lyon.',
    points: [
      'Recueil et formalisation des besoins métiers, rédaction de spécifications fonctionnelles.',
      'Conception de modèles en étoile et SSAS Tabular.',
      'Tableaux de bord Power BI et SSRS.',
      'Projets en Agile/Scrum avec Jira ; formations Power BI.',
    ],
    refs: [{ label: 'Parcours', to: '/#parcours' }],
  },
  {
    id: 'projects',
    topic: 'Projets IA',
    keywords: ['projet', 'ia', 'intelligence artificielle', 'saas', 'brandrocket', 'pulsemind', 'spoters', 'produit', 'realisation', 'startup', 'entrepreneur'],
    summary: 'Depuis mars 2024, Florian a créé ou cofondé trois produits numériques, dont deux intégrant l’IA générative.',
    points: [
      'BrandRocket (cofondateur & développeur) - génération par IA de logos 2D/3D, palettes, typographies et brandbooks pour startups.',
      'PulseMind (cofondateur & développeur) - audio quotidien personnalisé : LLM + synthèse vocale, livré par WhatsApp et e-mail.',
      'Spoters (créateur) - point de rendez-vous médian entre plusieurs adresses, lieux à proximité et partage.',
    ],
    refs: [
      { label: 'BrandRocket', to: '/projets/brandrocket' },
      { label: 'PulseMind', to: '/projets/pulsemind' },
      { label: 'Spoters', to: '/projets/spoters' },
    ],
  },
  {
    id: 'ai-usage',
    topic: "Usage de l'IA",
    keywords: ['utilise', 'llm', 'gpt', 'claude', 'openai', 'generatif', 'prompt', 'tts', 'synthese vocale', 'automatisation', 'bolt', 'comment'],
    summary: "Florian utilise l'IA à deux niveaux : comme brique fonctionnelle de ses produits, et comme outil de conception et de développement.",
    points: [
      'Dans les produits : génération d’images (logos), de texte (slogans, scripts) et synthèse vocale.',
      'Automatisation de chaînes complètes : commande → génération → livraison.',
      'Développement assisté par IA (Bolt AI, assistants LLM) pour livrer des MVP en autonomie.',
      'Ce portfolio, son BI Lab et cet assistant en sont eux-mêmes une démonstration.',
    ],
    refs: [
      { label: 'Applied AI Lab', to: '/lab/ia' },
      { label: 'PulseMind', to: '/projets/pulsemind' },
    ],
  },
  {
    id: 'po',
    topic: 'Product Owner',
    keywords: ['product owner', 'po', 'product manager', 'produit', 'backlog', 'roadmap', 'mvp', 'chef de produit'],
    summary:
      "Florian n'a pas occupé de poste intitulé « Product Owner ». Il dispose en revanche d'expériences directement transférables.",
    points: [
      'Recueil des besoins et spécifications fonctionnelles (Evoteo, Audemars Piguet).',
      'Travail en Agile/Scrum avec Jira et Azure DevOps.',
      'Conception, priorisation, tests et mise en production de trois produits en tant que fondateur.',
      'À vérifier en entretien : taille d’équipe, rituels attendus, domaine métier du poste.',
    ],
    refs: [
      { label: 'Analyser une offre', to: '/#compatibilite' },
      { label: 'Projets', to: '/#realisations' },
    ],
  },
  {
    id: 'pm',
    topic: 'Gestion de projet',
    keywords: ['gestion de projet', 'projet', 'agile', 'scrum', 'jira', 'azure devops', 'devops', 'planning', 'pilotage', 'chef de projet'],
    summary: 'Florian a géré des projets BI en Agile/Scrum, puis piloté seul le cycle de vie de ses produits.',
    points: [
      'Evoteo : participation à la gestion de projets Agile/Scrum avec Jira.',
      'Audemars Piguet : gestion de projets avec Azure DevOps.',
      'Entrepreneuriat : de l’analyse du besoin à la mise en production et aux itérations.',
      'Certification ITIL (gestion des services informatiques).',
    ],
    refs: [{ label: 'Parcours', to: '/#parcours' }],
  },
  {
    id: 'stack',
    topic: 'Outils & technologies',
    keywords: ['outil', 'technologie', 'stack', 'maitrise', 'logiciel', 'langage', 'react', 'tailwind', 'supabase', 'stripe', 'sql', 'competence'],
    summary: 'Ses outils couvrent la BI, l’IA appliquée et le développement de produits web.',
    points: [
      'BI (avancé) : Power BI, DAX, SSAS Tabular, modélisation en étoile ; Power Query et SSRS (opérationnel) ; SQL (intermédiaire).',
      'IA (avancé) : LLM (GPT, Claude), conception de fonctionnalités IA et développement assisté par IA.',
      'IA (opérationnel) : intégration d’API IA, génération d’images, TTS et automatisation.',
      'Bases de données (avancé) : modélisation relationnelle.',
      'Développement (opérationnel) : React, Tailwind CSS, Supabase, Stripe, intégrations d’API.',
      'Gestion : Jira, Azure DevOps, Agile/Scrum.',
    ],
    refs: [{ label: 'Cartographie des compétences', to: '/#expertise' }],
  },
  {
    id: 'education',
    topic: 'Formation',
    keywords: ['diplome', 'formation', 'master', 'ecole', 'etude', 'escem', 'certification', 'itil'],
    summary: 'Florian est titulaire d’un Master 2 Marketing Management and Innovation (ESCEM Business School, Tours, 2012-2015) et d’une certification ITIL.',
    points: [],
    refs: [{ label: 'CV', to: '/cv' }],
  },
  {
    id: 'languages',
    topic: 'Langues',
    keywords: ['langue', 'anglais', 'english', 'francais', 'bilingue', 'allemand'],
    summary: 'Français : langue maternelle. Anglais : niveau opérationnel.',
    points: ['Florian ne se présente pas comme bilingue en anglais.'],
    refs: [{ label: 'CV', to: '/cv' }],
  },
  {
    id: 'availability',
    topic: 'Disponibilité & mobilité',
    keywords: ['disponible', 'disponibilite', 'mobilite', 'localisation', 'ou', 'region', 'geneve', 'lausanne', 'vaud', 'remote', 'teletravail', 'poste recherche', 'recherche'],
    summary: 'Florian est ouvert aux opportunités dans les cantons de Genève et de Vaud.',
    points: [
      'Postes visés : BI / Data Analyst, Business Analyst, fonctions produit ou IA appliquée.',
      'Les modalités (date, télétravail, contrat) sont à discuter directement avec lui.',
    ],
    refs: [{ label: 'Contact', to: '/#contact' }],
  },
  {
    id: 'contact',
    topic: 'Contact',
    keywords: ['contact', 'joindre', 'email', 'mail', 'linkedin', 'telephone', 'appeler', 'rencontrer', 'entretien'],
    summary: 'Vous pouvez joindre Florian au +33 6 42 06 94 63, sur LinkedIn ou via le formulaire de contact.',
    points: [],
    refs: [
      { label: 'Formulaire de contact', to: '/#contact' },
      { label: 'LinkedIn', to: 'https://www.linkedin.com/in/florian-guillot-56471066/' },
    ],
  },
  {
    id: 'training',
    topic: 'Formation des utilisateurs',
    keywords: ['former', 'formation utilisateur', 'pedagogie', 'accompagnement', 'vulgarisation', 'support', 'utilisateurs'],
    summary: 'Accompagner les utilisateurs est un fil rouge de son parcours.',
    points: [
      'Conception et animation de formations Power BI (Evoteo).',
      'Formation des utilisateurs métiers et support de production (Audemars Piguet).',
    ],
    refs: [{ label: 'Parcours', to: '/#parcours' }],
  },
];

export const unknownAnswer: Pick<KnowledgeEntry, 'summary' | 'points' | 'refs'> = {
  summary:
    "Je ne dispose pas de cette information dans le référentiel validé par Florian. Je préfère ne pas l'inventer.",
  points: ['Essayez une question sur son parcours, ses projets, Power BI, l’IA ou la gestion de projet.', 'Ou posez-la directement à Florian.'],
  refs: [{ label: 'Contacter Florian', to: '/#contact' }],
};
