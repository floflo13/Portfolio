export type ProjectSlug = 'brandrocket' | 'pulsemind' | 'spoters' | 'eglise' | 'suivi';

export type Project = {
  slug: ProjectSlug;
  index: string;
  name: string;
  url: string;
  urlLabel: string;
  category: string;
  role: string;
  tagline: string;
  pitch: string;
  theme: {
    from: string;
    via: string;
    to: string;
    accent: string;
    accentSoft: string;
    surface: string;
    ink: string;
  };
  logo: { src: string; srcSmall: string; alt: string; width: number; height: number };
  cover?: { src: string; srcSmall: string; alt: string };
  tags: string[];
  facts: { label: string; value: string }[];
  problem: string;
  solution: string;
  audience: string | null;
  journey: { step: string; text: string }[];
  features: { title: string; text: string }[];
  roleDetails: string[];
  approach: string[];
  stack: { group: string; items: string[] }[];
  architecture: { id: string; label: string; detail: string; kind: 'client' | 'server' | 'ai' | 'service' | 'data' }[];
  flow: [string, string][];
  learnings: string[];
};

export const projects: Project[] = [
  {
    slug: 'brandrocket',
    index: '01',
    name: 'BrandRocket',
    url: 'https://www.brandrocket.org/',
    urlLabel: 'brandrocket.org',
    category: 'SaaS · IA générative · Branding',
    role: 'Cofondateur & développeur',
    tagline: "L'identité de marque d'une startup, générée en quelques heures.",
    pitch:
      "BrandRocket génère par IA des logos 2D et 3D, une palette, une typographie et un brandbook, jusqu'à un site MVP - à partir d'un brief guidé.",
    theme: {
      from: '#2A0F3D',
      via: '#7A1E8C',
      to: '#E2468F',
      accent: '#F27DC2',
      accentSoft: '#F7B8DD',
      surface: '#160A20',
      ink: '#FCE8F5',
    },
    logo: {
      src: '/images/brandrocket-logo.webp',
      srcSmall: '/images/brandrocket-logo-sm.webp',
      alt: 'Logo officiel BrandRocket : fusée 3D violette et rose',
      width: 900,
      height: 900,
    },
    tags: ['IA générative', 'Logos 2D & 3D', 'Brandbook', 'Stripe', 'Supabase'],
    facts: [
      { label: 'Logo livré', value: '< 30 min' },
      { label: '3 concepts + 1 révision', value: '< 1 h' },
      { label: 'Identité complète', value: '< 24 h' },
      { label: 'Offres', value: 'dès 10 €' },
    ],
    problem:
      "Pour une startup, créer une identité visuelle est souvent lent et coûteux : plusieurs allers-retours avec une agence, un brief difficile à formuler, et des livrables dispersés.",
    solution:
      "Un parcours de création guidé qui transforme un brief structuré en livrables de marque générés par IA - logo, palette, typographie, guidelines - avec régénération, révision et livraison automatisées.",
    audience: 'Startups et porteurs de projet qui lancent une marque.',
    journey: [
      { step: 'Brief', text: 'Description du projet, couleurs HEX, polices, mots-clés de personnalité.' },
      { step: 'Slogan IA', text: 'Proposition de slogan générée à partir du brief.' },
      { step: 'Paiement', text: 'Choix de l’offre et paiement sécurisé.' },
      { step: 'Génération', text: 'Création des concepts de logo et des assets.' },
      { step: 'Révision', text: 'Régénération ou révision ciblée d’un concept.' },
      { step: 'Livraison', text: 'Téléchargement des guidelines et des fichiers.' },
    ],
    features: [
      { title: 'Brief multi-étapes', text: 'Un formulaire progressif qui aide à formuler ce qui est souvent flou : activité, couleurs, typographies, personnalité.' },
      { title: 'Logos 2D et 3D', text: 'Génération de concepts visuels en deux dimensions et en rendu 3D, comme la fusée de BrandRocket elle-même.' },
      { title: 'Régénération & révision', text: 'Possibilité de relancer une génération ou de demander une révision sur un concept retenu.' },
      { title: 'Brandbook téléchargeable', text: 'Palette, typographie et règles d’usage rassemblées dans des guidelines prêtes à partager.' },
      { title: 'Sites MVP', text: 'Une offre qui prolonge l’identité jusqu’à un premier site web.' },
      { title: 'Suivi de commande', text: 'Statut du brief et des livrables, e-mail de confirmation automatique.' },
    ],
    roleDetails: [
      'Cofondation du projet et définition de l’offre',
      'Conception du parcours de création et de l’expérience utilisateur',
      'Développement frontend (React, Tailwind CSS) et backend (Supabase, fonctions serveur)',
      'Intégration des modèles IA de génération et des API',
      'Intégration de Stripe et automatisation commande → génération → livraison',
    ],
    approach: [
      'Réduire la friction du brief : guider plutôt que demander une page blanche.',
      'Annoncer des délais précis et construire la chaîne automatisée pour les tenir.',
      'Garder l’humain dans la boucle grâce à la révision et à la régénération.',
    ],
    stack: [
      { group: 'Interface', items: ['React', 'Tailwind CSS'] },
      { group: 'Backend', items: ['Supabase', 'Edge Functions', 'E-mails transactionnels'] },
      { group: 'IA', items: ['Génération d’images', 'Génération de texte (slogan)'] },
      { group: 'Paiement', items: ['Stripe Checkout'] },
    ],
    architecture: [
      { id: 'ui', label: 'Brief guidé', detail: 'Interface React multi-étapes', kind: 'client' },
      { id: 'pay', label: 'Stripe Checkout', detail: 'Paiement de l’offre', kind: 'service' },
      { id: 'fn', label: 'Fonctions serveur', detail: 'get-brief · get-status · process-assets', kind: 'server' },
      { id: 'ai', label: 'Modèles IA', detail: 'Logos, rendus 3D, slogan', kind: 'ai' },
      { id: 'db', label: 'Base Supabase', detail: 'Briefs, statuts, assets', kind: 'data' },
      { id: 'mail', label: 'Livraison', detail: 'E-mail de confirmation, téléchargement', kind: 'service' },
    ],
    flow: [
      ['ui', 'pay'],
      ['pay', 'fn'],
      ['fn', 'ai'],
      ['ai', 'db'],
      ['db', 'mail'],
    ],
    learnings: [
      'Un délai annoncé est une contrainte d’architecture : il impose une chaîne sans intervention manuelle.',
      'La qualité d’une génération dépend d’abord de la qualité du brief - le design du formulaire est un travail de fond.',
      'La révision ciblée rassure davantage qu’une génération illimitée.',
    ],
  },
  {
    slug: 'pulsemind',
    index: '02',
    name: 'PulseMind',
    url: 'https://www.pulsemind.fr/',
    urlLabel: 'pulsemind.fr',
    category: 'IA générative · Audio personnalisé · Abonnement',
    role: 'Cofondateur & développeur',
    tagline: 'Un audio quotidien, personnalisé, livré au bon moment.',
    pitch:
      "PulseMind génère chaque jour un audio personnalisé par IA, envoyé par WhatsApp et e-mail, selon les thèmes, le ton, la voix et le rythme choisis par l'utilisateur.",
    theme: {
      from: '#1E140D',
      via: '#523A29',
      to: '#B07A4A',
      accent: '#E3B98A',
      accentSoft: '#F3DCC0',
      surface: '#1A120C',
      ink: '#FBF1E6',
    },
    logo: {
      src: '/images/pulsemind-cover.webp',
      srcSmall: '/images/pulsemind-cover-sm.webp',
      alt: 'Visuel officiel PulseMind : cœur crème sur un médaillon doré',
      width: 1200,
      height: 630,
    },
    tags: ['LLM', 'Synthèse vocale', 'WhatsApp', 'Abonnement Stripe', 'Personnalisation'],
    facts: [
      { label: 'Canaux', value: 'WhatsApp + e-mail' },
      { label: 'Langues', value: 'FR · EN · ES' },
      { label: 'Validité d’un message', value: '12 h' },
      { label: 'Personnalisation', value: 'feedback 👍 / 👎' },
    ],
    problem:
      "Les contenus audio génériques ne tiennent compte ni des objectifs, ni du ton, ni du moment de la journée de la personne qui les écoute - et finissent souvent abandonnés.",
    solution:
      "Un service qui génère un audio différent chaque jour à partir des préférences de l'utilisateur, le livre au moment choisi et s'ajuste grâce à ses retours.",
    audience: 'Particuliers souhaitant un rituel audio quotidien et personnalisé.',
    journey: [
      { step: 'Préférences', text: 'Thèmes, objectifs, ton, voix, durée, fréquence, heure, langue.' },
      { step: 'Abonnement', text: 'Souscription et gestion via Stripe.' },
      { step: 'Génération', text: 'Texte personnalisé par LLM puis synthèse vocale.' },
      { step: 'Livraison', text: 'Envoi programmé par WhatsApp et e-mail.' },
      { step: 'Feedback', text: 'Un 👍 / 👎 qui oriente les prochains audios.' },
      { step: 'Cycles', text: 'Une progression par cycles successifs.' },
    ],
    features: [
      { title: 'Personnalisation fine', text: 'Thèmes, objectifs, ton, style et genre de voix, durée, fréquence et heure de réception.' },
      { title: 'Génération de contenu', text: 'Un texte unique produit chaque jour par un modèle de langage à partir du profil.' },
      { title: 'Synthèse vocale', text: 'Le texte devient un audio grâce au TTS, dans la voix et la langue choisies (FR, EN, ES).' },
      { title: 'Livraison WhatsApp & e-mail', text: 'Le message arrive là où l’utilisateur est déjà, au moment qu’il a choisi.' },
      { title: 'Boucle de feedback', text: 'Les retours 👍 / 👎 affinent la personnalisation au fil des cycles.' },
      { title: 'Tableau de bord', text: 'Préférences, historique des audios et abonnement, au même endroit.' },
    ],
    roleDetails: [
      'Cofondation du projet',
      'Conception du parcours de personnalisation et du tableau de bord',
      'Développement frontend et backend (React, Supabase)',
      'Chaîne d’automatisation LLM → synthèse vocale → envoi programmé',
      'Intégration Stripe (abonnements) et WhatsApp',
    ],
    approach: [
      'Faire de la personnalisation un parcours simple, réglable à tout moment.',
      'Livrer dans un canal existant (WhatsApp) plutôt qu’imposer une nouvelle application.',
      'Rester clair sur la nature du service : PulseMind n’est pas un dispositif médical.',
    ],
    stack: [
      { group: 'Interface', items: ['React', 'Tailwind CSS'] },
      { group: 'Backend', items: ['Supabase', 'Tâches programmées'] },
      { group: 'IA', items: ['LLM (génération de texte)', 'TTS (synthèse vocale)'] },
      { group: 'Services', items: ['Stripe', 'WhatsApp (Meta)', 'E-mail'] },
    ],
    architecture: [
      { id: 'ui', label: 'Préférences', detail: 'Tableau de bord utilisateur', kind: 'client' },
      { id: 'db', label: 'Profil & historique', detail: 'Supabase', kind: 'data' },
      { id: 'cron', label: 'Planification', detail: 'Heure et fréquence choisies', kind: 'server' },
      { id: 'llm', label: 'LLM', detail: 'Texte du jour personnalisé', kind: 'ai' },
      { id: 'tts', label: 'Synthèse vocale', detail: 'Voix, langue, durée', kind: 'ai' },
      { id: 'send', label: 'WhatsApp · e-mail', detail: 'Livraison + feedback', kind: 'service' },
    ],
    flow: [
      ['ui', 'db'],
      ['db', 'cron'],
      ['cron', 'llm'],
      ['llm', 'tts'],
      ['tts', 'send'],
      ['send', 'db'],
    ],
    learnings: [
      'Chaque paramètre de personnalisation ajoute de la valeur… et de la complexité : il faut choisir ceux qui comptent.',
      'Un canal familier comme WhatsApp abaisse fortement la barrière d’usage, mais impose ses propres règles.',
      'Sur un sujet sensible, la précision du discours fait partie du produit.',
    ],
  },
  {
    slug: 'spoters',
    index: '03',
    name: 'Spoters',
    url: 'https://spoters.netlify.app/',
    urlLabel: 'spoters.netlify.app',
    category: 'Web app · Cartographie · Géolocalisation',
    role: 'Créateur - conception & développement',
    tagline: 'Le point de rendez-vous le plus juste pour tout le groupe.',
    pitch:
      "Spoters calcule le point médian entre jusqu'à 10 adresses, propose des lieux à proximité et permet de partager le rendez-vous en un clic.",
    theme: {
      from: '#04161C',
      via: '#0B4A5A',
      to: '#06B6D4',
      accent: '#5EE3F5',
      accentSoft: '#B5F2FA',
      surface: '#061218',
      ink: '#E6FBFF',
    },
    logo: {
      src: '/images/spoters-logo.webp',
      srcSmall: '/images/spoters-logo.webp',
      alt: 'Logo officiel Spoters : épingle de localisation 3D',
      width: 302,
      height: 400,
    },
    tags: ['Mapbox GL', 'OpenStreetMap', 'Géocodage', 'Supabase', 'FR / EN'],
    facts: [
      { label: 'Adresses', value: "jusqu'à 10" },
      { label: 'Étapes', value: '3' },
      { label: 'Ajustement ville', value: 'rayon 40 km' },
      { label: 'Cookies de suivi', value: 'aucun' },
    ],
    problem:
      "Quand plusieurs personnes veulent se retrouver, choisir un lieu équitable pour tout le monde est fastidieux - et le milieu géométrique tombe parfois au milieu d'un lac ou d'un champ.",
    solution:
      "Une carte qui calcule le point médian du groupe, détecte s'il tombe sur l'eau, peut l'ajuster vers une grande ville proche, puis propose des lieux où se retrouver.",
    audience: 'Groupes d’amis, familles ou collègues qui organisent une rencontre.',
    journey: [
      { step: 'Adresses', text: "Ajout de jusqu'à 10 adresses de départ." },
      { step: 'Point médian', text: 'Calcul du centre, détection terre / eau.' },
      { step: 'Ajustement', text: 'Option de rapprochement vers une grande ville dans un rayon de 40 km.' },
      { step: 'Activités', text: 'Restaurants, cafés, musées, parcs, clubs, filtrés par note.' },
      { step: 'Partage', text: 'WhatsApp, Telegram ou lien direct.' },
      { step: 'Itinéraire', text: 'Ouverture de l’itinéraire dans Google Maps.' },
    ],
    features: [
      { title: 'Point médian multi-adresses', text: "Jusqu'à 10 adresses pour trouver le centre du groupe." },
      { title: 'Détection terre / eau', text: 'Le point est vérifié : s’il tombe sur l’eau, il est repositionné.' },
      { title: 'Ajustement vers une ville', text: 'Une option, activable ou non, rapproche le point d’une grande ville à moins de 40 km.' },
      { title: 'Lieux à proximité', text: 'Restaurants, cafés, musées, parcs, clubs - avec filtre par note.' },
      { title: 'Partage instantané', text: 'Envoi du rendez-vous par WhatsApp, Telegram ou lien.' },
      { title: 'Bilingue & thèmes', text: 'Interface FR / EN, mode sombre et clair, sans cookie de suivi.' },
    ],
    roleDetails: [
      'Création et édition du projet',
      'Conception du parcours en trois étapes',
      'Développement de l’interface cartographique',
      'Intégration des services de géocodage et de lieux',
      'Fonctions serveur Supabase',
    ],
    approach: [
      'Trois étapes, pas une de plus : adresses, activités, partage.',
      'Gérer les cas limites géographiques plutôt que d’afficher un résultat absurde.',
      'Respect de la vie privée par défaut : aucun cookie de suivi.',
    ],
    stack: [
      { group: 'Interface', items: ['React', 'Mapbox GL'] },
      { group: 'Données géo', items: ['OpenStreetMap / Overpass', 'Géocodage inverse'] },
      { group: 'Backend', items: ['Supabase Edge Functions'] },
      { group: 'Partage', items: ['WhatsApp', 'Telegram', 'Google Maps'] },
    ],
    architecture: [
      { id: 'ui', label: 'Carte interactive', detail: 'Mapbox GL', kind: 'client' },
      { id: 'geo', label: 'Géocodage', detail: 'Adresses ↔ coordonnées', kind: 'service' },
      { id: 'mid', label: 'Calcul du médian', detail: 'Centre + détection eau', kind: 'server' },
      { id: 'city', label: 'Ajustement ville', detail: 'Rayon 40 km', kind: 'server' },
      { id: 'osm', label: 'Lieux OSM', detail: 'Overpass API', kind: 'data' },
      { id: 'share', label: 'Partage', detail: 'WhatsApp · Telegram · lien', kind: 'service' },
    ],
    flow: [
      ['ui', 'geo'],
      ['geo', 'mid'],
      ['mid', 'city'],
      ['city', 'osm'],
      ['osm', 'share'],
    ],
    learnings: [
      'Le calcul « juste » mathématiquement n’est pas toujours le bon résultat pour l’utilisateur.',
      'Les données ouvertes (OSM) permettent un produit utile sans coût de licence élevé.',
      'Un partage en un clic est ce qui transforme un calcul en rendez-vous.',
    ],
  },
  {
    slug:'eglise',index:'04',name:'ADD Lons',url:'https://addlonslesaunier.netlify.app/',urlLabel:'addlonslesaunier.netlify.app',
    category:'Site web · Vie locale',role:'Conception et développement web',
    tagline:'De la première visite à l’étude d’un verset.',
    pitch:'Le site de l’église de Lons-le-Saunier réunit la vie locale et une Bible interactive. Le lecteur peut explorer le sens d’un mot puis retrouver ses autres occurrences.',
    theme:{from:'#123f55',via:'#236680',to:'#f1c97a',accent:'#ffd38c',accentSoft:'#ffebc6',surface:'#071c29',ink:'#f7fbff'},
    logo:{src:'/images/add-lons.png',srcSmall:'/images/add-lons.png',alt:'Église de Lons-le-Saunier',width:512,height:512},
    tags:['Web','Accessibilité','Mobile'],facts:[{label:'Public',value:'Visiteurs et membres'},{label:'Usage',value:'Préparer une visite'},{label:'Accès',value:'Web mobile'}],
    problem:'Une personne qui découvre l’église cherche d’abord où se rendre et quand venir. Un habitué veut accéder aux prochaines rencontres.',
    solution:'Distinguer les informations de première visite et la vie de la communauté, avec un agenda accessible depuis le site.',
    audience:'Nouveaux visiteurs et communauté locale.',
    journey:[{step:'Découvrir',text:'Identifier le lieu et la communauté dès l’accueil.'},{step:'Choisir',text:'Repérer la prochaine rencontre dans l’agenda.'},{step:'Étudier',text:'Ouvrir la Bible, choisir un chapitre et consulter le lexique Strong pour approfondir un terme du passage.'}],
    features:[{title:'Agenda',text:'Une vue des prochains rendez-vous.'},{title:'Vie de l’église',text:'Des pages dédiées aux activités et à la communauté.'},{title:'Bible interactive',text:'Le lexique Strong relie les termes grecs ou hébreux à leurs définitions. La concordance permet de retrouver leurs occurrences.'}],
    roleDetails:['Organisation des contenus et conception des parcours.','Développement du site responsive.'],
    approach:['Partir des questions posées avant une première visite.','Donner un accès direct aux informations récurrentes.'],
    stack:[{group:'Interface',items:['HTML','CSS','JavaScript']},{group:'Diffusion',items:['Netlify','SEO']}],
    architecture:[{id:'home',label:'Accueil',detail:'Découverte du lieu.',kind:'client'},{id:'events',label:'Agenda',detail:'Dates et activités.',kind:'data'},{id:'visit',label:'Visite',detail:'Préparation du trajet.',kind:'client'}],
    flow:[['home','events'],['events','visit']],learnings:['Les visiteurs et les habitués ne cherchent pas la même information.','Une date et une adresse lisibles sur mobile sont essentielles.']
  },
  {
    slug:'suivi',index:'05',name:'Suivi Église',url:'/suivi/',urlLabel:'Ouvrir le tableau de bord',
    category:'Data · BI · Application web',role:'Modélisation BI et développement',
    tagline:'Du pointage individuel aux tendances de fréquentation.',
    pitch:'Une application de suivi pour explorer les présences, comparer les périodes et détecter les données manquantes. La démo utilise uniquement des données fictives.',
    theme:{from:'#163b62',via:'#297992',to:'#69d1e8',accent:'#9eebfa',accentSoft:'#b3ddec',surface:'#06182b',ink:'#f5fcff'},
    logo:{src:'/images/suivi.jpg',srcSmall:'/images/suivi.jpg',alt:'Tableau de bord de suivi avec données fictives',width:1340,height:820},
    tags:['Power BI','DAX','JavaScript'],facts:[{label:'Profils fictifs',value:'180'},{label:'Historique simulé',value:'2 ans'},{label:'Vues interactives',value:'6'}],
    problem:'Une baisse de fréquentation peut venir d’une séance mal renseignée. Les totaux seuls ne permettent pas de le savoir.',
    solution:'Relier les indicateurs aux réunions, aux pointages et aux contrôles de complétude pour expliquer chaque variation.',
    audience:'Responsables de l’église et équipes chargées du suivi.',
    journey:[{step:'Comparer',text:'Sélectionner un mois et un jour de réunion pour comparer les moyennes.'},{step:'Comprendre',text:'Explorer les présences par réunion et les parcours individuels.'},{step:'Contrôler',text:'Vérifier dans Qualité si certains pointages restent inconnus.'}],
    features:[{title:'Synthèse',text:'Les indicateurs se recalculent selon les filtres de période.'},{title:'Assiduité',text:'Une carte distingue présences, absences et pointages inconnus.'},{title:'Parcours',text:'Un calendrier relie les inscriptions, les séances et les baptêmes.'}],
    roleDetails:['Modèle de données, définition des mesures et des contrôles.','Conception et développement de l’interface de suivi.'],
    approach:['Définir les règles de comptage avec précision.','Séparer les données de démonstration de la source privée.'],
    stack:[{group:'Décisionnel',items:['Power BI','DAX','Excel']},{group:'Application',items:['JavaScript','HTML','CSS']}],
    architecture:[{id:'base',label:'Réunions',detail:'Dates et pointages fictifs.',kind:'data'},{id:'measures',label:'Mesures',detail:'Calculs par période et catégorie.',kind:'client'},{id:'view',label:'Rapport',detail:'Graphiques et contrôles.',kind:'client'}],
    flow:[['base','measures'],['measures','view']],learnings:['Un pointage inconnu doit rester distinct d’une absence.','Chaque indicateur doit pouvoir être vérifié à partir des réunions.']
  },
];

export const getProject = (slug: string | undefined) => projects.find((p) => p.slug === slug);
