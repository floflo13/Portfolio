# FG Studio — Florian Guillot

Refonte du dernier projet Bolt (archive n°4), sans changement de stack de production. Le site reste React + TypeScript + Vite + Tailwind + Framer Motion + Supabase.

## Démarrer le vrai projet

1. Décompresser le ZIP dans un nouveau dossier (conserver l'ancien projet en sauvegarde).
2. Exécuter `npm ci`, puis `npm run dev`. Pour un contrôle de production : `npm run typecheck`, `npm run lint`, `npm run build`.
3. Restaurer les valeurs **publiques** VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY de l'ancien projet, si souhaité. Copier `.env.example` vers `.env` localement, jamais vers un dépôt public. L'archive ne contient pas le .env d'origine.
4. Ne déployer les migrations/fonctions Supabase que si nécessaire, sur le projet du portfolio (jamais Offres Flo). Les clés IA restent dans les secrets serveur. Elles ne sont pas nécessaires pour le mode local. Sans Supabase, le formulaire annonce son indisponibilité et invite à utiliser LinkedIn.
5. Configurer VITE_SITE_URL pour sitemap et balises de partage lors de la publication.

## Ce qui a changé

- Accueil réécrit : hero et animation FG System Map, réalisations asymétriques, mini BI Lab calculé et mini workflow IA, parcours, expertise interactive, assistant et contact.
- Design de produit basé sur les vrais visuels fournis, avec illustrations conceptuelles indiquées. Aucune capture d'interface authentique n'était disponible dans le ZIP.
- Études de cas : mise en scène éditoriale et parcours fonctionnel réel issu du référentiel ; remplacement du faux navigateur.
- En-tête et pied de page ajustés, transitions discrètes et respect du mouvement réduit.
- CV : ordre antéchronologique, meilleure typographie, liens PDF et impression ; aucune donnée personnelle ajoutée.
- BI : cible budgétaire synthétique recalculée par période/dimensions au lieu d'être multipliée par chaque ligne de fait ; comparaison 2026 à la même période 2025 ; DAX aligné sur le grain agrégé du jeu de données. Le budget de démonstration est construit sur une hypothèse explicite de 103 % de la recette attendue.
- Les moteurs IA, analyse d'offres, données professionnelles, routes, backend et migrations sont conservés.

## Validation effectuée

Dans l'environnement de travail, le registre npm est inaccessible. Il n'a donc pas été possible de lancer un build Vite complet, ni un typecheck/lint complet avec les dépendances installées. Les 37 modules ont été transpilés sans diagnostic syntaxique TypeScript. Un aperçu autonome a été assemblé à partir du code modifié, des bibliothèques React et Motion du build Bolt fourni, et d'adaptateurs locaux de prévisualisation (routage en mémoire, polices système, Supabase désactivé). Il n'est pas le build de production et n'est pas destiné au déploiement.

Tests Chromium sur cet aperçu : accueil 360, 390, 768, 1024, 1440, 1920 px (largeur document = viewport) ; animation visible, rotation CSS et préférence de réduction du mouvement ; menu mobile ; filtres BI mini et complet ; mini-workflow IA ; onglets expertise ; 3 études de cas ; 2 labs ; analyse d'une offre fictive ; réponse de l'assistant local ; CV et téléchargement d'un PDF A4 de 2 pages, texte extractible ; aucune exception JS détectée lors de ces parcours. Les services distants, la publication, la sécurité du backend et les liens externes n'ont pas été retestés.

## Aperçu HTML autonome (fourni séparément)

Ouvrir `FG-Studio-apercu.html` dans un navigateur. Aucun serveur ni installation n'est requis. La navigation interne fonctionne en mémoire ; un rechargement revient à l'accueil. Les liens externes nécessitent Internet. L'assistant utilise son référentiel local, le formulaire ne transmet aucune donnée. Les polices de production sont importées normalement par npm dans le projet source ; l'aperçu utilise des polices système. Utiliser le ZIP source, et non ce fichier HTML, pour publier le site.

## V2 — Raffinement ciblé

- Hero : composition sans cadre, carte orbitale agrandie, repères cliquables vers les laboratoires et les réalisations. Orbites originales conservées et légèrement renforcées.
- Parcours : chronologie 2018 → 2020 → 2024, illustrations conceptuelles, contributions détaillées dépliables et accès aux preuves.
- Expertise : niveaux catégoriels explicites (1/2/3 segments, pas un score), filtres par niveau, contexte conservé, liens vers les expériences et démonstrations. Aucun niveau n'a été changé.
- Études de cas : haut de page conservé ; corps compact avec navigation, comparaison problème/solution, parcours interactif, fonctionnalités, rôle, stack, architecture et enseignements. La boucle de feedback de PulseMind est visible dans le diagramme. Aucun nouveau résultat métier ni capture fictive.
- Réalisations sur l'accueil, CV, moteurs BI/IA, contact et backend inchangés.

Validation V2 : 37 modules transpilés sans diagnostic syntaxique. Aperçu autonome testé dans Chromium : 6 largeurs d'accueil (360 à 1920), 3 études de cas à 390 et 1440, navigation des étapes et des sections, architecture (6 nœuds par projet, boucle PulseMind), filtres de compétences, détails du parcours, mini-labs, routes des deux labs, exemple d'offre et téléchargement CV. Aucune exception JS détectée. Mouvements réduits : rotation désactivée. Le build Vite/typecheck/lint officiels et le backend connecté restent à vérifier avec les dépendances et la configuration de production. Utiliser FG-Studio-V2-apercu.html pour découvrir la V2 sans installation.
