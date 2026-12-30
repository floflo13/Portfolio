# Portfolio de Florian Guillot · Projet cinématique

**Audit du 9 décembre 2026 — version locale issue de Bolt.** Le frontend compile et ses sept pages publiques s’affichent dans Chrome. La refonte peut s’appuyer sur l’accueil actuel, à condition de préserver ses liens, de fiabiliser le retour vers ses ancres et de plafonner la mémoire utilisée par les images décodées. Les masters cinématographiques définitifs constituent le point de départ de l’intégration visuelle.

## 1. Architecture existante

| Zone | Implémentation et rôle |
|---|---|
| Entrée et routage | `index.html` → `src/main.tsx` → `App.tsx`. React sous `StrictMode`, `BrowserRouter`, accueil importé immédiatement. Les études de cas, les deux labs, le CV et la page introuvable sont chargés à la demande. |
| Cadre partagé | `components/layout/Layout.tsx` monte `Header`, puis le contenu de route dans `AnimatePresence mode="wait"` et `Suspense`, puis `Footer` et le retour en haut. Le changement de chemin anime et remonte le contenu principal. Un changement de fragment sur la même route conserve ce contenu. |
| Navigation | `Header.tsx` utilise un `IntersectionObserver` pour la section active. Il gère le menu mobile, le verrouillage du défilement, Échap et le lien d’évitement vers `#main`. `Layout` gère les fragments et remonte en haut en l’absence de fragment. Le footer propose des liens directs vers les projets, les labs, le CV et le contact. |
| Présentation | Tailwind et PostCSS, thème dans `tailwind.config.js`, puis règles globales, responsive, impression et mouvement réduit dans `src/index.css` (69 057 octets source). Plusieurs générations de sélecteurs `.fg-*` coexistent. Framer Motion gère les changements de page et certaines révélations. La carte orbitale combine SVG, animations SVG et CSS. |
| Données | `data/profile.ts` porte l’identité et les expériences, `projects.ts` les trois produits et leurs thèmes, `skills.ts` les compétences. `knowledge.ts` alimente l’assistant local et `jobLexicon.ts` l’analyse d’offres. Certains textes éditoriaux du parcours restent dans `Home.tsx`. |
| Services client | `lib/biData.ts` produit le jeu BI déterministe et ses agrégats. `jobMatch.ts`, `assistant.ts`, `contact.ts`, `supabase.ts`, `pdf.ts` et `text.ts` séparent analyse, requêtes, génération PDF et formatage. État d’interface principalement local aux composants. |
| Build et publication | Alias `@/` vers `src/`. Vite sépare les bundles React et Motion. `usePageMeta.ts` met à jour titre et, lorsqu’elle est fournie, description. `index.html` porte Open Graph, Twitter, JSON-LD et le contenu sans JavaScript. Le plugin Vite produit `robots.txt` et, si `VITE_SITE_URL` est définie, `sitemap.xml`. `public/_redirects` renvoie les routes SPA vers `index.html`. |
| Backend | Deux Edge Functions Deno, `contact` et `ask-florian`, avec vérification JWT configurée. La migration SQL définit `contact_messages`, `request_rate_limits`, leurs droits, RLS et la fonction `hit_rate_limit`. Le fichier local de suivi de déploiement et `PROGRESS.md` sont des traces historiques. |
| Fichiers d’accompagnement | `.bolt/` contient le gabarit Vite/React, les consignes, la mémoire et la configuration de connexion. `reference/` contient deux maquettes HTML et une référence mobile PNG. `dist/` est un build déjà livré. Ces trois ensembles ont des rôles distincts des sources applicatives. |

**Dépendances verrouillées.** React et React DOM 18.3.1, React Router DOM 6.30.6, Framer Motion 14.14.0, Lucide React 0.446.0, Supabase JS 2.57.4 et Fontsource 5.3.0. Inter Tight Variable et JetBrains Mono Variable sont chargées localement. Instrument Serif reste déclarée dans le manifeste. La chaîne de développement comprend Vite 7.3.7, son plugin React, TypeScript 5.6.3, Tailwind 3, PostCSS, Autoprefixer et ESLint 9 avec les plugins TypeScript, React Hooks et React Refresh. GSAP est une dépendance future. La version Node devra satisfaire le champ `engines` de Vite.

### Pages, composants et comportements à préserver

| Entrée | Comportement observable ou contrat du code |
|---|---|
| `/` | Huit sections dans l’ordre réel du DOM : `#top`, `#realisations`, `#lab`, `#parcours`, `#expertise`, `#apropos`, `#assistant`, `#contact`. Le hero donne accès aux projets et au CV. Les trois nœuds de `SystemMap` ouvrent le BI Lab, l’AI Lab et les réalisations. Survol ou focus affiche la fiche, Échap la referme. |
| Réalisations, labs et parcours de l’accueil | Trois `ProductArt` avec liens vers l’étude et le site officiel. Aperçu BI filtrable par région, workflow IA à étapes cliquables. Parcours chronologique Evoteo → Audemars Piguet → entrepreneuriat, avec contributions dépliables. Expertise filtrable par domaine et niveau. Portrait, CV et LinkedIn dans À propos. |
| `/projets/brandrocket`, `/projets/pulsemind`, `/projets/spoters` | `ProjectPage` sélectionne le projet par slug. Hero thématique, faits, problème et solution, parcours interactif, fonctionnalités, contribution, architecture et enseignements. `ArchitectureDiagram` représente les briques propres au projet. Navigation circulaire vers le projet suivant. |
| `/lab/bi` | Cinq filtres, KPI comparés, objectifs, graphiques propriétaires dans `components/charts/Charts.tsx`, explications du modèle en étoile et mesures DAX. Données fictives de janvier 2025 à novembre 2026. L’aperçu d’accueil réutilise le moteur du dashboard. |
| `/lab/ia` | Cinq simulations locales : besoin vers spécifications, workflow, extraction, analyse documentaire et génération de contenu. `#compatibilite` ouvre `JobMatchAnalyzer` avec exemples fictifs, preuves et couverture expliquée. Le texte de l’offre est traité en mémoire dans le navigateur. |
| `/cv` | CV HTML imprimable et génération à la demande du PDF public par `lib/pdf.ts`, avec liens et pagination. Feuille d’impression dédiée. |
| Assistant et contact | `AssistantChat` gère suggestions, historique de session, états d’attente, erreurs et remise à zéro. `ask-florian` permet le mode démo local ou un modèle côté serveur. Un échec réseau peut produire une erreur visible. `ContactForm` valide les champs et le consentement, puis `contact.ts` envoie à la fonction Edge. La confirmation dépend de sa réponse. |
| URL ou slug inconnu | `NotFound` affiche les liens de retour. La réécriture SPA peut servir cette vue avec un statut HTTP 200. |

**Points de réutilisation.** Les composants UI actifs incluent `Button`/`ButtonLink`, `Reveal` et `Disclaimer`. `Reveal` utilise une apparition unique dans le viewport. `BrowserMockup.tsx`, `ShowcasePlate.tsx` et `SectionHeading.tsx` existent mais ne sont pas atteints par le graphe d’imports de l’application actuelle. Le point d’intégration des trois vitrines est `ProductArt.tsx`.

### Ressources graphiques disponibles

| Ressource | État dans le projet |
|---|---|
| BrandRocket | Logo officiel WebP 900 × 900 et variante 480 × 480. Composition typographique et palette dans `ProductArt`. |
| PulseMind | Couverture officielle WebP 1200 × 630 et variante 640 × 336. Onde illustrative rendue dans le composant. |
| Spoters | Logo WebP 302 × 400 et carte conceptuelle SVG construite dans le composant. |
| Florian et identité | Portrait WebP 478 × 493 réutilisé par la carte, le CV et À propos. Favicon SVG/PNG, icône Apple, manifeste et image de partage `og-image.jpg`. |
| Autres fichiers | Trois PNG dans `public/images/` (`cover.png`, `image.png` et fichier UUID), environ 3,36 Mo au total, sans référence directe trouvée dans `src/`. Vite les copie au build. Leur présence sur disque ne représente pas un transfert au premier affichage. |
| Captures et films | Les trois dossiers `public/images/projects/<slug>/` contiennent les consignes pour les futures captures desktop/mobile. Aucun master vidéo, poster cinématique ou jeu d’images séquentielles livré. |

## 2. Vérifications locales

Windows, Node 22.23.5, npm 11.3.0. Installation des 344 paquets du verrou avec `npm ci`. Le registre configuré sur le poste a d’abord échoué sur la chaîne TLS. La tentative avec le registre du verrou et les certificats système Windows a abouti, avec contrôle TLS actif.

| Vérification du 9 décembre | Résultat |
|---|---|
| TypeScript et ESLint | `npm run typecheck` réussi pour `src/`. `npm run lint` réussi avec zéro erreur et un avertissement React Refresh sur l’export `NAV` de `Header.tsx:7`. Les fonctions Deno ont leur propre environnement. |
| Développement et production | Démarrage Vite sur loopback réussi. Build de production dans un dossier temporaire, 2 096 modules transformés. Les noms hachés des bundles JS et CSS correspondent à ceux du `dist/` fourni. En configuration locale, `robots.txt` est produit, sans sitemap. |
| Rendu de production | Dans Chrome 158 sans fenêtre, aperçu Vite du `dist/` fourni à 1440 × 900. Chargement direct des sept pages, contrôle du titre principal rendu, puis vérification des vues de secours pour URL et slug inconnus. Aucun échec HTTP ni exception JavaScript non interceptée relevés sur ce parcours. |
| Interactions | Changer la région modifie les KPI de l’accueil et les résultats du BI Lab. Le changement de domaine d’expertise répond. L’exemple « Business Intelligence Analyst » produit un rapport avec 96 % de couverture. Le bouton PDF génère un Blob PDF 1.4 de 9 467 octets. L’inspection visuelle de l’impression reste à faire. |
| Accueil mobile | Émulation 390 × 844 avec mouvement réduit. Largeur de document mesurée à 390 px, carte orbitale en pause, menu ouvrable avec verrouillage du scroll et fermeture par Échap. Cette mesure porte sur Chrome émulé. |
| Services interactifs | Refus du formulaire vide et extension des suggestions de quatre à huit. Avec les réponses Edge simulées avant le montage de React, l’assistant affiche une réponse locale en mode démo. Le contact affiche l’erreur sur HTTP 429 puis la confirmation sur HTTP 200 avec `ok: true`. La persistance Supabase et le mode LLM distant restent à vérifier en préproduction. |
| Anomalie de navigation | Depuis le footer de `/cv`, « Parcours » change bien l’URL en `/#parcours`. Avec les animations actives, la section est restée hors écran dans deux essais, dont un en partant du footer défilé à l’écran. Avec mouvement réduit, elle s’est placée à 88 px du haut. Les accès directs à `/#parcours` et `/#contact` ont également atteint leur cible à 88 px. |

**Reproduire le contrôle.** Depuis la racine, exécuter `npm ci`, `npm run typecheck` et `npm run lint`. `npm run dev -- --host 127.0.0.1` sert les sources. Pour tester une nouvelle compilation tout en conservant le build livré, passer le même répertoire temporaire à `npm run build -- --outDir <dossier>` puis `npm run preview -- --host 127.0.0.1 --outDir <dossier>`. Les variables publiques disponibles ici sont `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Le domaine et l’adresse de contact publique facultative sont documentés dans `.env.example`.

## 3. Risques à traiter avant intégration

| Priorité | Risque concret | Vérification ou mesure prévue |
|---|---|---|
| Haute | `useHashScroll` cherche la cible pendant au plus 40 frames. `AnimatePresence mode="wait"` diffère le montage de la route entrante. Un pin ou un média qui change la hauteur peut encore déplacer la cible. | Synchroniser la mesure avec le montage de la route, la fin de sa transition et le calcul des hauteurs. Vérifier arrivée directe, retour depuis une fiche, précédent/suivant et scroll-spy sous le header fixe. |
| Haute | Les animations Framer de `motion.main` et les transformations GSAP d’un ancêtre commun peuvent déplacer un élément épinglé ou écraser une transformation. | Attribuer à chaque moteur ses propres éléments. Limiter l’épinglage au support visuel du hero. Garder menus, champs et footer dans le flux normal. |
| Haute | Une seule image 1920 × 1080 décodée en RGBA occupe environ 7,9 Mio. Cent vingt images dépasseraient 949 Mio avant le canvas, le navigateur et le GPU. | Charger une fenêtre autour de l’image demandée, la borner en octets, privilégier la direction du scroll et libérer les images évincées. Mesurer sur un téléphone réel. |
| Haute | Un canvas couvrant l’écran peut intercepter les liens de la carte, les filtres, la saisie ou la navigation clavier. Une longue scène imposée gêne aussi l’accès immédiat au CV. | Canvas décoratif, hors ordre de focus, `pointer-events: none`. Liens, titres, descriptions et contrôles restent en HTML/SVG accessible. Tester aussi le toucher, le clavier et le réglage de mouvement réduit. |
| Moyenne | La feuille globale superpose des règles par version. Le menu modifie `body.style.overflow`, le retour en haut mesure le compositeur du chat au scroll et les panneaux interactifs peuvent changer de hauteur. | Isoler les styles de scène, conserver le défilement natif et rafraîchir les bornes sur changement réel de géométrie. Tester ouverture du menu, champ focalisé et clavier virtuel. |
| Moyenne | Le hero charge déjà React, Motion, le code d’accueil, le SDK de l’assistant et le moteur BI. Ajouter les films au chargement initial pénaliserait la première lecture. | Base du build en gzip, hors images et polices : entrée 65,77 ko, React 53,11 ko, Motion 50,26 ko, CSS 24,87 ko. Comparer à cache froid avant/après, importer le moteur à la demande et différer les chapitres éloignés. |
| Moyenne | Les données de carrière et de produits sont réutilisées par le CV, les labs, les études et l’assistant. Une copie éditoriale supplémentaire risque de diverger. | Référencer les identifiants de `profile.ts` et les slugs de `projects.ts` dans le manifeste. Tester séparément les parcours client et les deux fonctions en préproduction. |

## 4. Architecture d’intégration proposée

**Le scroll natif pilotera une position de caméra préfilmée.** Le mouvement de perspective viendra des plans définitifs. ScrollTrigger convertira la position dans le document en progression de chapitre. Un Canvas 2D affichera l’image correspondante. À hauteur de scroll égale, l’image et l’état de transition seront les mêmes dans les deux sens.

| Élément futur | Responsabilité et emplacement |
|---|---|
| Manifeste de scènes | Dans un module dédié sous `src/`, associer à chaque chapitre son ancre, ses bornes, le slug ou l’expérience, les dimensions desktop/mobile, le cadrage, le nombre d’images, la cadence source, le poster et les URL versionnées. |
| Contrôleur de l’accueil | À monter uniquement quand `/` est active. Import dynamique de `gsap` et `ScrollTrigger`, enregistrement du plugin puis timelines locales avec `scrub: true` et progression linéaire. Les bornes proviennent des sections mesurées. Le footer partagé fournit la borne terminale via une référence du layout. |
| Surface de rendu | Un canvas réutilisé pendant le parcours, derrière le contenu. Dimension CSS séparée de la résolution interne, ratio de pixels plafonné selon la variante. Dessin en mode couverture avec point focal prévu au montage. Garder le poster du plan ou la dernière image valide pendant un décodage. |
| Chargeur et cache | Priorité au poster et à la première image visible, puis aux voisines. Limiter les requêtes simultanées, annuler les téléchargements devenus inutiles, ignorer les résultats périmés et évincer les bitmaps les plus éloignés du curseur. |
| Cycle de vie | Garder progression et image affichée dans des références. Coalescer les demandes de dessin, au plus une par rafraîchissement, uniquement si l’image ou la taille change. Au départ de la route, annuler les tâches, libérer les bitmaps, retirer observers et triggers locaux et restaurer le DOM. Vérifier le double montage de développement sous `StrictMode`. |

**Correspondance scroll/image.** Pour un plan de `N` images, calculer `p = clamp((scrollY − début) / (fin − début), 0, 1)`, puis `index = round(p × (N − 1))`. La remontée diminue naturellement l’index. Sur saut d’ancre, décoder immédiatement autour de la destination. Si le média manque ou si le contexte 2D échoue, rendre le contenu avec son visuel fixe et libérer l’espace réservé au pin. Les boutons de navigation restent utilisables dès le premier affichage. [Documentation ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)

### Découpage narratif sur l’accueil existant

| Passage | Intention de caméra et interaction conservée |
|---|---|
| Hero → réalisations | Entrée dans l’univers numérique depuis la carte orbitale. Texte, accès CV et trois liens de la carte restent atteignables dès le départ. Prévoir un point exact de raccord entre la fin du hero et le premier produit. |
| BrandRocket → PulseMind → Spoters | Trois temps reconnaissables : construction d’une identité de marque, passage à l’univers audio, puis localisation d’un point de rencontre. Chaque produit conserve sa fiche, son accent et son lien officiel. Sur mobile, aligner les temps sur les cartes empilées. |
| Labs → parcours | Stabiliser l’image pendant la manipulation des filtres et des étapes. Reprendre le déplacement vers les trois périodes documentées : décisionnel chez Evoteo, BI chez Audemars Piguet, puis produits numériques depuis mars 2024. |
| Expertise → À propos | Traverser les domaines de compétence et rejoindre le portrait. Les hauteurs des filtres et des contributions dépliées restent déterminées par leur contenu. |
| Ask Florian → contact → footer | Atténuer le mouvement à l’approche des zones de saisie. Raccorder le dernier plan à une image fixe à l’entrée du footer. En remontant, reprendre depuis la même image de raccord. Les liens du footer fonctionnent sur toutes les routes. |

**Livraison des masters Higgsfield.** Pour les exports issus de Seedance 2.5, Happy Wan Prime ou Kling, demander un identifiant par plan, la durée et la cadence réelles, un cadrage large et vertical ou des zones sûres validées, ainsi que les images exactes de début et de fin. Garder textes et CTA dans le DOM. À réception, vérifier les raccords dans les deux sens, extraire des séquences WebP ou AVIF selon les mesures de décodage, et dériver les posters des masters approuvés. Héberger les dérivés à URL immuable, garder les masters dans le stockage de production média. Le navigateur n’a besoin d’aucune connexion à Higgsfield.

**Mobile, accessibilité et performance.** Avec `gsap.matchMedia()`, définir un parcours mobile plus court et une variante à mouvement réduit qui affiche les posters et désactive le scrub et le pin. Si l’économie de données est signalée, privilégier aussi le parcours fixe. Suspendre les décodages quand l’onglet est masqué. Après changement d’orientation, chargement des polices ou dépliage d’un contenu, regrouper la mesure des dimensions et `ScrollTrigger.refresh()`. Libérer chaque `ImageBitmap` évincé par `close()`. [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/) · [MDN ImageBitmap.close](https://developer.mozilla.org/en-US/docs/Web/API/ImageBitmap/close)

**Critères de recette proposés.** Sur la version fixe puis cinématique, mesurer à cache froid et sur le même appareil. Viser LCP ≤ 2,5 s, CLS ≤ 0,1 et INP ≤ 200 ms en suivi terrain. En laboratoire, tracer les temps de frame pendant le scroll et la réponse au clavier, avec une cible de 16,7 ms par frame sur la machine de référence à 60 Hz. Sur téléphone, démarrer avec un plafond de 32 Mio pour le cache d’images décodées, distinct de la mémoire totale. Ajuster résolution et nombre d’images après mesure. Faire cinq cycles accueil → fiche → retour : le nombre de triggers et la mémoire doivent revenir à un plateau. Contrôler iOS Safari et Android Chrome réels, portrait/paysage, réseau lent, média manquant et saut direct au footer. Ces valeurs sont des objectifs futurs.

## 5. Sauvegarde, versionnement et retour arrière

1. **Identifier la référence.** Cette copie OneDrive et ses répertoires parents ne présentent pas de métadonnées `.git` détectées. Git n’est pas disponible dans le PATH de cette session. Vérifier d’abord si le projet Bolt est relié à un dépôt existant et récupérer l’historique correspondant. À défaut, initialiser ultérieurement un dépôt privé depuis l’export audité. Désigner une branche de référence commune à Bolt et au poste local pour éviter deux versions divergentes.
2. **Figer une base restaurable.** Avant le premier changement visuel, archiver l’export Bolt, les sources et configurations, `public/`, `reference/`, la migration, les fonctions et `package-lock.json`. Conserver séparément le `dist/` opérationnel, les versions Node/npm et un inventaire SHA-256. Stocker une copie hors du répertoire synchronisé. Vérifier les exclusions avant le premier commit, notamment les variantes de `.env`. Conserver la configuration réelle et les secrets dans un stockage à accès restreint. Le dépôt reçoit `.env.example`.
3. **Séparer les versions.** Poser le tag annoté proposé `baseline/pre-cinematic-2026-12-09` sur le commit qui correspond à l’export vérifié. Ouvrir `feature/cinematic-home` à partir de ce tag. Séparer les commits de navigation, chargeur, hero, raccords et adaptation mobile. Associer chaque version du manifeste à des médias identifiés par version et empreinte. Conserver les versions média encore référencées par les déploiements précédents.
4. **Couvrir le backend.** Les sources des fonctions et les migrations sont versionnables. Les lignes de contact, les paramètres d’hébergement et les secrets nécessitent leur propre sauvegarde protégée. Avant toute future évolution des données, vérifier la sauvegarde Supabase et tester une restauration sur un environnement distinct. La première intégration cinématique peut se limiter au frontend.
5. **Tester la restauration.** Dans un dossier distinct, repartir du tag, rétablir les variables de test, lancer `npm ci`, les contrôles et le build, puis parcourir les sept routes et les fragments. Vérifier aussi les réponses des fonctions avec un backend de préproduction. Pour revenir en arrière, redéployer l’artefact stable avec son manifeste et ses médias correspondants, ou reconstruire depuis le tag. Prévoir un réglage d’activation de la cinématique pour un repli rapide vers l’accueil existant.

## 6. Ordre des prochains travaux

| Étape | Condition de passage |
|---|---|
| Avant développement | Référence Git rapprochée de Bolt, sauvegarde restaurée à blanc, mesures de référence sur téléphones et recette des ancres. |
| Réception des ressources définitives | Masters, posters dérivés, points de raccord, cadrages et poids validés pour les trois produits et les transitions du parcours. |
| Première intégration en branche | Un seul plan définitif du hero, réversible, avec navigation directe, repli fixe et nettoyage de route vérifiés. |
| Extension jusqu’au footer | Vérifier les entrées/sorties des huit sections dans les deux sens, le menu, les formulaires, le scroll-spy, les liens produit, les labs, le CV et le PDF. |
| Préproduction | Rejouer la matrice locale, les tests des services réels en environnement dédié, les mesures mobiles et le retour arrière avant publication. |
