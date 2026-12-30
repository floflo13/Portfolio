export const chapters = [
  { id: 'ouverture', label: 'Ouverture', title: 'De la donnée\nà l’intelligence.', description: 'Florian Guillot. Business Intelligence, IA appliquée et produits numériques.', to: '/cv', action: 'Consulter le CV', color: '#d8ead6' },
  { id: 'decision', label: 'BI & Data', title: 'Rendre la donnée lisible.', description: 'De Power BI aux modèles décisionnels, d’Evoteo à Audemars Piguet.', to: '/lab/bi', action: 'Explorer le BI Lab', color: '#a3cfb2' },
  { id: 'identite', label: 'BrandRocket', title: 'Façonner une identité.', description: 'Un produit pour construire une identité de marque avec l’IA.', to: '/projets/brandrocket', action: 'Découvrir BrandRocket', color: '#e5a5cc' },
  { id: 'audio', label: 'PulseMind', title: 'Donner une voix.', description: 'Un audio personnalisé, chaque jour.', to: '/projets/pulsemind', action: 'Découvrir PulseMind', color: '#dcb6ff' },
  { id: 'lieu', label: 'Spoters', title: 'Trouver un point commun.', description: 'Un point de rendez-vous pensé pour plusieurs, à partir de positions différentes.', to: '/projets/spoters', action: 'Découvrir Spoters', color: '#91d9d4' },
  { id: 'arrivee', label: 'Parcours', title: 'Du besoin à l’usage.', description: 'Du décisionnel en entreprise à la conception de produits, avec le même souci du résultat.', to: '/#parcours', action: 'Voir le parcours', color: '#e6c6a9' },
] as const;

export const chapterStarts = [0, 0.13, 0.33, 0.59, 0.76, 0.94] as const;
export const cityPoster = '/cinematic/ville.webp';
