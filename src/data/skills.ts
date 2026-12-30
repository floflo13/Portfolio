export type SkillLevel = 'avance' | 'operationnel' | 'intermediaire';

export const levelMeta: Record<SkillLevel, { label: string; description: string; ring: number }> = {
  avance: { label: 'Avancé', description: 'Pratiqué en production, sur plusieurs années', ring: 0 },
  operationnel: { label: 'Opérationnel', description: 'Utilisé concrètement sur des projets livrés', ring: 1 },
  intermediaire: { label: 'Intermédiaire', description: 'Bases solides, usage ponctuel', ring: 2 },
};

export type Skill = { name: string; level: SkillLevel; context: string };

export type SkillDomain = {
  id: string;
  code: string;
  title: string;
  short: string;
  intent: string;
  accent: 'mint' | 'lavender' | 'champagne' | 'ink';
  skills: Skill[];
};

export const skillDomains: SkillDomain[] = [
  {
    id: 'bi',
    code: '01 / DATA',
    title: 'Business Intelligence & Data',
    short: 'Data / BI',
    intent: 'Transformer des données en décisions lisibles pour les métiers.',
    accent: 'lavender',
    skills: [
      { name: 'Power BI', level: 'avance', context: 'Depuis 2017 - Evoteo, Audemars Piguet' },
      { name: 'DAX', level: 'avance', context: 'Mesures et KPI sur modèles Tabular' },
      { name: 'SSAS Tabular', level: 'avance', context: 'Création et maintenance de modèles' },
      { name: 'Modélisation en étoile', level: 'avance', context: 'Conception de modèles décisionnels' },
      { name: 'KPI & dashboards', level: 'avance', context: 'Retail, SAV, Supply Chain, Finance, RH' },
      { name: 'Power Query', level: 'operationnel', context: 'Préparation et transformation de données' },
      { name: 'SSRS', level: 'operationnel', context: 'Rapports paginés chez Evoteo' },
      { name: 'Reporting', level: 'avance', context: 'Production et maintenance de rapports' },
      { name: 'Analyse métier', level: 'avance', context: 'Recueil et formalisation des besoins' },
      { name: 'SQL', level: 'intermediaire', context: 'Requêtes et exploration de données' },
    ],
  },
  {
    id: 'ai',
    code: '02 / AI',
    title: 'Intelligence artificielle appliquée',
    short: 'Applied AI',
    intent: "Intégrer les modèles génératifs dans des produits et des workflows utiles.",
    accent: 'mint',
    skills: [
      { name: "Intégration d'API IA", level: 'operationnel', context: 'BrandRocket, PulseMind' },
      { name: 'LLM (GPT, Claude)', level: 'operationnel', context: 'Génération de contenu et d’assistance' },
      { name: 'Génération de contenu', level: 'operationnel', context: 'Textes, slogans, scripts audio' },
      { name: 'Synthèse vocale (TTS)', level: 'operationnel', context: 'Audios personnalisés PulseMind' },
      { name: 'Génération d’images', level: 'operationnel', context: 'Logos 2D et 3D BrandRocket' },
      { name: 'Automatisation', level: 'operationnel', context: 'Chaînes IA → contenu → livraison' },
      { name: 'Conception de fonctionnalités IA', level: 'operationnel', context: 'Du besoin au parcours utilisateur' },
      { name: 'Prototypage', level: 'operationnel', context: 'MVP rapides, itérations' },
      { name: 'Développement assisté par IA', level: 'operationnel', context: 'Bolt AI et assistants de code' },
    ],
  },
  {
    id: 'dev',
    code: '03 / BUILD',
    title: 'Développement numérique',
    short: 'Build',
    intent: 'Livrer des MVP fonctionnels, de l’interface à la base de données.',
    accent: 'champagne',
    skills: [
      { name: 'React', level: 'operationnel', context: 'Interfaces des trois produits' },
      { name: 'Tailwind CSS', level: 'operationnel', context: 'Design d’interfaces' },
      { name: 'Supabase', level: 'operationnel', context: 'Base de données, fonctions serveur' },
      { name: 'Stripe', level: 'operationnel', context: 'Paiements et abonnements' },
      { name: 'API & intégrations', level: 'operationnel', context: 'WhatsApp, cartographie, e-mail' },
      { name: 'Bases de données', level: 'operationnel', context: 'Modélisation relationnelle' },
    ],
  },
  {
    id: 'product',
    code: '04 / PRODUCT',
    title: 'Product & Business',
    short: 'Product',
    intent: 'Relier le besoin, la priorité et la livraison.',
    accent: 'champagne',
    skills: [
      { name: 'Analyse des besoins', level: 'avance', context: 'Fil rouge de tout le parcours' },
      { name: 'Spécifications fonctionnelles', level: 'avance', context: 'Evoteo, Audemars Piguet' },
      { name: 'Cycle de vie produit', level: 'operationnel', context: 'Trois produits en production' },
      { name: 'MVP & tests', level: 'operationnel', context: 'Itérations successives' },
      { name: 'Agile / Scrum', level: 'operationnel', context: 'Jira, Azure DevOps' },
      { name: 'Gestion de projet', level: 'operationnel', context: 'Projets BI et produits' },
      { name: 'Marketing & innovation', level: 'operationnel', context: 'Master 2, offres produits' },
      { name: 'Transformation digitale', level: 'operationnel', context: 'BI et IA au service des métiers' },
    ],
  },
  {
    id: 'people',
    code: '05 / PEOPLE',
    title: 'Accompagnement & communication',
    short: 'People',
    intent: 'Rendre la technique compréhensible et utilisée.',
    accent: 'ink',
    skills: [
      { name: 'Formation des utilisateurs', level: 'avance', context: 'Formations Power BI conçues et animées' },
      { name: 'Vulgarisation technique', level: 'avance', context: 'Métiers ↔ IT' },
      { name: 'Communication métier', level: 'avance', context: 'Cinq départements accompagnés chez AP' },
      { name: 'Support de production', level: 'avance', context: 'Opérations BI en production' },
      { name: 'Autonomie & rigueur', level: 'avance', context: 'Produits menés de bout en bout' },
      { name: 'Adaptabilité', level: 'avance', context: 'Industrie, conseil, entrepreneuriat' },
    ],
  },
];

export const notClaimed = ['Python avancé', 'Machine Learning', 'Data Science', 'Data Engineering'];
