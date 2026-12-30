export const LINKEDIN_URL = 'https://www.linkedin.com/in/florian-guillot-56471066/';

// Public contact details: only add values Florian has validated for publication.
export const contact = {
  phone: '+33 6 42 06 94 63',
  address: 'Route de Collex, 1293 Bellevue',
  linkedin: LINKEDIN_URL,
  email: (import.meta.env.VITE_PUBLIC_CONTACT_EMAIL as string | undefined) || null,
  locations: ['Genève', 'Suisse romande', 'Région lyonnaise'],
};

export const identity = {
  firstName: 'Florian',
  lastName: 'Guillot',
  fullName: 'Florian Guillot',
  positioning: 'Business Intelligence · Applied AI · Digital Product',
  headline: { lead: 'De la donnée', em: "à l'intelligence." },
  intro:
    "Je relie les besoins métiers, la Business Intelligence et l'intelligence artificielle pour concevoir des solutions numériques utiles, compréhensibles et opérationnelles.",
  availability: 'Ouvert aux opportunités - Genève, Suisse romande & région lyonnaise',
  roles: ['Business Intelligence Analyst', 'Data Analyst', 'Business Analyst', 'Créateur de produits IA', 'Product'],
};

export const milestones = [
  { value: '2017', label: 'Power BI au quotidien depuis', note: 'premiers projets' },
  { value: '3 ans 9 mois', label: 'BI chez Audemars Piguet', note: 'Le Brassus, juin 2020-mars 2024' },
  { value: '03', label: 'Produits numériques présentés', note: 'BrandRocket · PulseMind · Spoters' },
  { value: 'M2', label: 'Marketing Management & Innovation', note: 'ESCEM, 2012-2015' },
  { value: 'BI × IA', label: 'Expertise hybride', note: 'décisionnel + IA appliquée' },
];

export type Experience = {
  id: string;
  period: string;
  start: string;
  end: string;
  title: string;
  company: string;
  place: string;
  contract?: string;
  summary: string;
  highlights: string[];
  tools: string[];
  links?: { label: string; to: string }[];
  accent: 'mint' | 'lavender' | 'champagne';
};

export const experiences: Experience[] = [
  {
    id: 'entrepreneur',
    period: 'Mars 2024 - Aujourd’hui',
    start: '2024-03',
    end: 'now',
    title: 'Entrepreneur - Produits numériques & IA',
    company: 'Cofondateur & développeur de BrandRocket et PulseMind',
    place: 'Indépendant',
    summary:
      "Conception et développement de bout en bout de produits SaaS intégrant l'IA : du besoin utilisateur à la mise en production, avec l'assistance d'outils IA.",
    highlights: [
      "Conception de produits SaaS intégrant l'intelligence artificielle",
      'Développement frontend et backend de MVP - React, Tailwind CSS, Supabase',
      'Conception et intégration de fonctionnalités utilisant plusieurs modèles IA',
      "Intégration d'API et de services tiers, notamment Stripe",
      'Automatisation associant IA, génération de contenu et synthèse vocale',
      'Automatisation des paiements, commandes et livraisons de produits numériques',
      'Analyse des besoins utilisateurs, tests, itérations et mise en production',
      'Gestion du cycle de vie des produits numériques',
    ],
    tools: ['React', 'Tailwind CSS', 'Supabase', 'Stripe', 'API LLM', 'TTS', 'Bolt AI'],
    links: [
      { label: 'BrandRocket', to: '/projets/brandrocket' },
      { label: 'PulseMind', to: '/projets/pulsemind' },
      { label: 'Spoters', to: '/projets/spoters' },
    ],
    accent: 'mint',
  },
  {
    id: 'audemars-piguet',
    period: 'Juin 2020 - Mars 2024',
    start: '2020-06',
    end: '2024-03',
    title: 'Business Intelligence Analyst',
    company: 'Audemars Piguet',
    place: 'Le Brassus, Suisse',
    contract: 'CDI',
    summary:
      "Solutions décisionnelles pour une manufacture horlogère haut de gamme, dans un environnement exigeant et international.",
    highlights: [
      'Création et maintenance de modèles de données SSAS Tabular',
      'Modélisation en étoile',
      'Création de mesures et indicateurs clés de performance (DAX)',
      'Développement et maintenance de rapports Power BI',
      'Accompagnement des départements Retail, SAV, Supply Chain, Finance et RH',
      'Gestion de projets avec Azure DevOps',
      'Formation des utilisateurs métiers',
      'Support et opérations en environnement de production',
    ],
    tools: ['Power BI', 'DAX', 'SSAS Tabular', 'Power Query', 'Azure DevOps'],
    accent: 'lavender',
  },
  {
    id: 'evoteo',
    period: 'Juin 2018 - Juin 2020',
    start: '2018-06',
    end: '2020-06',
    title: 'Data Analyst',
    company: 'Evoteo',
    place: 'Lyon, France',
    contract: 'CDI',
    summary: 'Du recueil du besoin au tableau de bord : spécifications, modélisation, reporting et formation.',
    highlights: [
      'Recueil et formalisation des besoins métiers',
      'Rédaction des spécifications fonctionnelles',
      'Conception de modèles de données - schémas en étoile, SSAS Tabular',
      'Création de tableaux de bord Power BI et SSRS',
      'Gestion de projet Agile/Scrum avec Jira',
      'Conception et animation de formations Power BI',
    ],
    tools: ['Power BI', 'SSRS', 'SSAS Tabular', 'Jira', 'Scrum'],
    accent: 'champagne',
  },
];

export const education = [
  {
    title: 'Master 2 - Marketing Management and Innovation',
    school: 'ESCEM Business School',
    place: 'Tours',
    period: '2012 - 2015',
  },
];

export const certifications = [{ title: 'ITIL Certification', note: 'Gestion des services informatiques' }];

export const languages = [
  { name: 'Français', level: 'Langue maternelle' },
  { name: 'Anglais', level: 'Opérationnel' },
];

export const about = {
  title: { lead: 'Comprendre avant', em: 'de construire.' },
  paragraphs: [
    "J'ai commencé par la donnée : recueillir un besoin, le traduire en modèle, le rendre lisible dans un tableau de bord. Chez Evoteo puis chez Audemars Piguet, j'ai appris qu'un bon indicateur vaut surtout par la décision qu'il permet - et qu'il faut souvent former et accompagner les équipes pour qu'il soit réellement utilisé.",
    "En 2024, j'ai voulu aller plus loin que le reporting. J'ai conçu et développé mes propres produits - BrandRocket, PulseMind et Spoters - en m'appuyant sur l'IA pour développer, générer et automatiser. Parcours utilisateur, paiement, livraison, mise en production : chaque brique a été apprise en la construisant.",
    "Ce qui me motive aujourd'hui, c'est ce point de jonction : partir d'un problème métier concret, structurer l'information et livrer une solution que les gens utilisent vraiment.",
  ],
  traits: [
    { label: 'Curiosité', text: "J'apprends en construisant : chaque produit a été l'occasion d'une nouvelle brique technique." },
    { label: 'Autonomie', text: "Des MVP conçus, développés et mis en ligne de bout en bout, sans équipe technique dédiée." },
    { label: 'Sens métier', text: 'Retail, SAV, Supply Chain, Finance, RH : des besoins différents, une même exigence de clarté.' },
    { label: 'Transmission', text: 'Formations Power BI conçues et animées pour des utilisateurs métiers.' },
  ],
};
