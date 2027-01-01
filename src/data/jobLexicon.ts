export type MatchStatus = 'match' | 'transfer' | 'gap';

export type Concept = {
  id: string;
  label: string;
  patterns: string[];
  status: MatchStatus;
  evidence: string;
  refs?: { label: string; to: string }[];
};

const AP = { label: 'Audemars Piguet', to: '/#parcours' };
const EVO = { label: 'Evoteo', to: '/#parcours' };
const BI_LAB = { label: 'BI Lab', to: '/lab/bi' };
const BR = { label: 'BrandRocket', to: '/projets/brandrocket' };
const PM = { label: 'PulseMind', to: '/projets/pulsemind' };
const SP = { label: 'Spoters', to: '/projets/spoters' };

// Patterns are regex sources matched on lowercase, accent-free text, bounded by non-alphanumerics.
export const businessConcepts: Concept[] = [
  { id: 'powerbi', label: 'Power BI', patterns: ['power bi', 'powerbi'], status: 'match', evidence: 'Usage avancé depuis 2017, rapports en production chez Evoteo et Audemars Piguet.', refs: [AP, BI_LAB] },
  { id: 'dax', label: 'DAX', patterns: ['dax'], status: 'match', evidence: 'Mesures et KPI sur modèles Tabular (Audemars Piguet).', refs: [AP, BI_LAB] },
  { id: 'ssas', label: 'SSAS Tabular', patterns: ['ssas', 'tabular', 'analysis services'], status: 'match', evidence: 'Création et maintenance de modèles SSAS Tabular.', refs: [AP, EVO] },
  { id: 'ssrs', label: 'SSRS', patterns: ['ssrs', 'reporting services', 'rapports pagines'], status: 'match', evidence: 'Rapports SSRS chez Evoteo.', refs: [EVO] },
  { id: 'pq', label: 'Power Query', patterns: ['power query', 'm language'], status: 'match', evidence: 'Préparation et transformation des données.', refs: [BI_LAB] },
  { id: 'model', label: 'Modélisation décisionnelle', patterns: ['modelisation', 'modele de donnees', 'modeles de donnees', 'data model','data models','data modelling','data modeling', 'star schema', 'schema en etoile', 'etoile', 'kimball', 'datamart', 'data mart'], status: 'match', evidence: 'Schémas en étoile conçus chez Evoteo et Audemars Piguet.', refs: [BI_LAB] },
  { id: 'kpi', label: 'KPI & tableaux de bord', patterns: ['kpi', 'kpis','indicateurs', 'tableaux? de bord', 'dashboard', 'dashboards', 'reporting', 'data visualisation', 'dataviz', 'visualisation de donnees'], status: 'match', evidence: 'Conception de KPI et dashboards pour cinq départements métiers.', refs: [AP, BI_LAB] },
  { id: 'bi', label: 'Business Intelligence', patterns: ['business intelligence', 'decisionnel', 'bi analyst', 'analyste bi', 'consultant bi', 'developpeur bi'], status: 'match', evidence: 'Près de six ans en poste BI / Data.', refs: [AP, EVO] },
  { id: 'sql', label: 'SQL', patterns: ['sql', 't-sql', 'tsql', 'sql server'], status: 'match', evidence: 'Niveau intermédiaire - à préciser selon la profondeur attendue.', refs: [] },
  { id: 'needs', label: 'Analyse des besoins', patterns: ['recueil des besoins', 'analyse des besoins', 'besoins metiers', 'besoins metier', 'expression de besoin', 'business analysis', 'business analyst', 'requirements', 'ateliers'], status: 'match', evidence: 'Recueil et formalisation des besoins au cœur des postes Evoteo et AP.', refs: [EVO, AP] },
  { id: 'specs', label: 'Spécifications fonctionnelles', patterns: ['specifications', 'specs fonctionnelles', 'cahier des charges', 'user stories', 'user story', 'redaction fonctionnelle'], status: 'match', evidence: 'Rédaction de spécifications fonctionnelles (Evoteo).', refs: [EVO] },
  { id: 'agile', label: 'Agile / Scrum', patterns: ['agile', 'scrum', 'sprint', 'kanban'], status: 'match', evidence: 'Projets en Agile/Scrum chez Evoteo.', refs: [EVO] },
  { id: 'jira', label: 'Jira', patterns: ['jira', 'confluence'], status: 'match', evidence: 'Jira utilisé chez Evoteo.', refs: [EVO] },
  { id: 'devops', label: 'Azure DevOps', patterns: ['azure devops', 'ado'], status: 'match', evidence: 'Gestion de projets avec Azure DevOps (AP).', refs: [AP] },
  { id: 'training', label: 'Formation des utilisateurs', patterns: ['user training','training users','train users','formation des utilisateurs', 'former les utilisateurs', 'formations', 'accompagnement des utilisateurs', 'accompagnement utilisateurs', 'pedagogie', 'onboarding'], status: 'match', evidence: 'Formations Power BI conçues et animées ; formation des métiers chez AP.', refs: [EVO, AP] },
  { id: 'support', label: 'Support de production', patterns: ['support', 'run', 'maintenance', 'mise en production', 'environnement de production'], status: 'match', evidence: 'Support et opérations en production (AP).', refs: [AP] },
  { id: 'itil', label: 'ITIL', patterns: ['itil', 'itsm', 'gestion des incidents'], status: 'match', evidence: 'Certification ITIL.', refs: [] },
  { id: 'pmgmt', label: 'Gestion de projet', patterns: ['gestion de projet', 'chef de projet', 'pilotage de projet', 'project management', 'coordination'], status: 'match', evidence: 'Projets BI (Jira, Azure DevOps) et cycle de vie de trois produits.', refs: [AP, BR] },
  { id: 'llm', label: 'IA générative / LLM', patterns: ['ia generative', 'intelligence artificielle', 'llm', 'gpt', 'openai', 'chatgpt', 'claude', 'genai', 'generative ai', 'ia'], status: 'match', evidence: 'Intégration de modèles IA dans BrandRocket et PulseMind.', refs: [BR, PM] },
  { id: 'prompt', label: 'Prompt engineering', patterns: ['prompt', 'prompts', 'prompt engineering'], status: 'match', evidence: 'Conception de prompts pour génération de texte, d’images et d’audio.', refs: [BR, PM] },
  { id: 'automation', label: 'Automatisation', patterns: ['automatisation', 'automation', 'workflows?', 'no-code', 'low-code', 'zapier', 'n8n'], status: 'match', evidence: 'Chaînes automatisées commande → génération → livraison.', refs: [BR, PM] },
  { id: 'tts', label: 'Synthèse vocale', patterns: ['tts', 'text-to-speech', 'synthese vocale', 'voix'], status: 'match', evidence: 'Audios personnalisés générés par TTS (PulseMind).', refs: [PM] },
  { id: 'api', label: 'API & intégrations', patterns: ['apis?', 'api rest', "integration d'api", 'integrations? de services', 'webhooks?'], status: 'match', evidence: 'Intégrations Stripe, WhatsApp, cartographie, modèles IA.', refs: [BR, PM, SP] },
  { id: 'react', label: 'React', patterns: ['react', 'reactjs', 'frontend', 'front-end'], status: 'match', evidence: 'Interfaces des trois produits (niveau opérationnel).', refs: [BR, SP] },
  { id: 'tailwind', label: 'Tailwind CSS', patterns: ['tailwind'], status: 'match', evidence: 'Utilisé sur ses produits.', refs: [BR] },
  { id: 'supabase', label: 'Supabase / Postgres', patterns: ['supabase', 'postgres', 'postgresql'], status: 'match', evidence: 'Backend de ses produits.', refs: [BR, PM] },
  { id: 'stripe', label: 'Stripe / paiement', patterns: ['stripe', 'paiement', 'payment'], status: 'match', evidence: 'Paiements et abonnements (BrandRocket, PulseMind).', refs: [BR, PM] },
  { id: 'mvp', label: 'MVP & prototypage', patterns: ['mvp', 'prototype', 'prototypage', 'poc', 'proof of concept'], status: 'match', evidence: 'Trois MVP conçus et mis en production.', refs: [BR, PM, SP] },
  { id: 'product', label: 'Gestion de produit', patterns: ['product management', 'cycle de vie', 'roadmap', 'gestion de produit', 'produit digital', 'produit numerique', 'product'], status: 'match', evidence: 'Cycle de vie complet de trois produits en tant que fondateur.', refs: [BR, PM, SP] },
  { id: 'transfo', label: 'Transformation digitale', patterns: ['transformation digitale', 'transformation numerique', 'digitalisation'], status: 'match', evidence: 'BI et IA mises au service des métiers.', refs: [AP] },
  { id: 'marketing', label: 'Marketing & innovation', patterns: ['marketing', 'innovation', 'go-to-market'], status: 'match', evidence: 'Master 2 Marketing Management and Innovation ; lancement d’offres.', refs: [BR] },

  { id: 'po', label: 'Product Owner', patterns: ['product owner', 'backlog', 'priorisation', 'proxy po'], status: 'transfer', evidence: 'Pas de poste intitulé PO, mais spécifications, Scrum et pilotage de trois produits.', refs: [EVO, BR] },
  { id: 'otherbi', label: 'Autres outils BI', patterns: ['tableau(?! de bord| croise)', 'tableau software', 'qlik', 'qlikview', 'qlik sense', 'looker', 'microstrategy', 'superset', 'metabase'], status: 'transfer', evidence: 'Concepts identiques à Power BI ; outil spécifique non pratiqué.', refs: [BI_LAB] },
  { id: 'fabric', label: 'Microsoft Fabric / Azure', patterns: ['fabric', 'microsoft fabric', 'azure', 'synapse'], status: 'transfer', evidence: 'Écosystème Microsoft BI maîtrisé ; Fabric/Synapse non documentés.', refs: [AP] },
  { id: 'change', label: 'Conduite du changement', patterns: ['conduite du changement', 'change management', 'adoption'], status: 'transfer', evidence: 'Formation et accompagnement des utilisateurs métiers.', refs: [AP] },
  { id: 'ux', label: 'UX / UI', patterns: ['ux', 'ui', 'figma', 'experience utilisateur', 'parcours utilisateur', 'design produit'], status: 'transfer', evidence: 'Conception des parcours de ses produits ; pas de poste de designer.', refs: [BR, PM] },
  { id: 'governance', label: 'Gouvernance & qualité des données', patterns: ['gouvernance', 'qualite des donnees', 'data quality', 'data governance', 'mdm', 'referentiel'], status: 'transfer', evidence: 'Maintenance de modèles en production ; gouvernance non formalisée comme fonction.', refs: [BI_LAB] },
  { id: 'etl', label: 'ETL', patterns: ['etl', 'elt', 'ssis', 'talend', 'informatica'], status: 'transfer', evidence: 'Préparation de données via Power Query et modèles Tabular ; outils ETL dédiés non documentés.', refs: [] },
  { id: 'excel', label: 'Excel avancé', patterns: ['excel', 'vba', 'tableaux croises'], status: 'transfer', evidence: 'Proche de l’écosystème Power BI ; non détaillé dans le CV.', refs: [] },
  { id: 'erp', label: 'ERP / CRM', patterns: ['sap', 'salesforce', 'dynamics', 'erp', 'crm'], status: 'transfer', evidence: 'Données Retail, SAV, Supply Chain, Finance exploitées en BI ; outil source non précisé.', refs: [AP] },

  { id: 'python', label: 'Python', patterns: ['python', 'pandas', 'numpy', 'jupyter'], status: 'gap', evidence: 'Non revendiqué dans le profil.' },
  { id: 'ml', label: 'Machine Learning', patterns: ['machine learning', 'apprentissage automatique', 'scikit', 'tensorflow', 'pytorch', 'deep learning', 'modeles predictifs', 'mlops'], status: 'gap', evidence: 'Non revendiqué : Florian intègre des modèles existants, il ne les entraîne pas.' },
  { id: 'ds', label: 'Data Science / statistiques', patterns: ['data science', 'data scientist', 'statistiques', 'econometrie', 'langage r'], status: 'gap', evidence: 'Non revendiqué dans le profil.' },
  { id: 'de', label: 'Data Engineering', patterns: ['data engineer', 'data engineering', 'spark', 'databricks', 'snowflake', 'dbt', 'airflow', 'kafka', 'data factory', 'bigquery', 'redshift'], status: 'gap', evidence: 'Non revendiqué dans le profil.' },
  { id: 'cloud', label: 'Cloud AWS / GCP', patterns: ['aws', 'gcp', 'google cloud', 'kubernetes', 'docker', 'terraform'], status: 'gap', evidence: 'Non documenté.' },
  { id: 'backend', label: 'Langages backend', patterns: ['java', 'c#', '\\.net', 'php', 'golang', 'node\\.?js'], status: 'gap', evidence: 'Non documenté hors fonctions serveur de ses produits.' },
  { id: 'manager', label: "Management d'équipe", patterns: ['management d\'equipe', 'manager une equipe', 'encadrement', 'team lead', 'lead d\'equipe', 'head of'], status: 'gap', evidence: 'Pas d’encadrement hiérarchique documenté.' },
];

export type OtherRequirement = {
  id: string;
  label: string;
  test: (text: string) => string | null;
  assess: (found: string) => { status: MatchStatus; note: string };
};

export const otherRequirements: OtherRequirement[] = [
  {
    id: 'years',
    label: "Années d'expérience",
    test: (t) => t.match(/(\d{1,2})\s*\+?\s*(?:(?:a|to|-)\s*\d{1,2}\s*)?(?:ans|annees|years)(?![a-z])/)?.[0] ?? null,
    assess: (found) => {
      const n = Number(found.match(/\d{1,2}/)?.[0] ?? 0);
      if (n <= 6) return { status: 'match', note: `Demandé : ${found.trim()}. Environ 6 ans en BI/Data (2018-2024), plus 2 ans d’entrepreneuriat produit.` };
      return { status: 'gap', note: `Demandé : ${found.trim()}. Environ 6 ans en BI/Data et 2 ans d’entrepreneuriat - à discuter.` };
    },
  },
  {
    id: 'english',
    label: 'Anglais',
    test: (t) => t.match(/anglais[^.,;\n]{0,30}|english[^.,;\n]{0,20}/)?.[0] ?? null,
    assess: (found) =>
      /courant|fluent|bilingue|native|c1|c2|excellent/.test(found)
        ? { status: 'gap', note: 'Niveau élevé demandé ; Florian déclare un anglais opérationnel, non bilingue.' }
        : { status: 'match', note: 'Anglais opérationnel.' },
  },
  {
    id: 'german',
    label: 'Allemand',
    test: (t) => t.match(/allemand|german|deutsch/)?.[0] ?? null,
    assess: () => ({ status: 'gap', note: 'Allemand non mentionné dans le profil.' }),
  },
  {
    id: 'degree',
    label: 'Diplôme',
    test: (t) => t.match(/bac\s*\+\s*\d|master|ecole de commerce|ecole d'ingenieur|ingenieur|diplome/)?.[0] ?? null,
    assess: (found) =>
      /ingenieur/.test(found)
        ? { status: 'transfer', note: 'Master 2 en école de commerce (ESCEM), pas de diplôme d’ingénieur.' }
        : { status: 'match', note: 'Master 2 Marketing Management and Innovation (Bac+5).' },
  },
  {
    id: 'location',
    label: 'Localisation',
    test: (t) =>
      t.match(/\b(?:geneva|geneve|lausanne|vaud|nyon|morges|yverdon|montreux|vevey|renens|gland|neuchatel|fribourg|valais|suisse romande|lyon|rhone|grenoble|annecy|paris|zurich|bale|berne|remote|teletravail|full remote)\b/)?.[0] ?? null,
    assess: (found) => {
      if (/^(?:geneva|geneve|lausanne|vaud|nyon|morges|yverdon|montreux|vevey|renens|gland)$/.test(found))
        return { status: 'match', note: `Lieu « ${found} » : dans les cantons ciblés (Genève et Vaud).` };
      if (/remote|teletravail/.test(found)) return { status: 'match', note: 'Télétravail mentionné - modalités à discuter.' };
      return { status: 'transfer', note: `Lieu « ${found} » : hors des zones prioritaires annoncées - à discuter.` };
    },
  },
];
