# PROGRESS.md — Suivi d'avancement du portfolio Florian Guillot

Dernière mise à jour : session en cours (reprise après compactage).

## Fonctionnalités terminées

### Fondations (sessions précédentes)
- Design system Tailwind complet (couleurs ink/mint/lavender/champagne, typographies Inter Tight Variable / Instrument Serif / JetBrains Mono).
- `index.html` : SEO, Open Graph/Twitter, Schema.org Person, favicon FG, manifest.
- `vite.config.ts` : remplacement %SITE_URL%, génération robots.txt + sitemap.xml, manualChunks.
- FG System Map (`src/components/SystemMap.tsx`) : animation orbitale V1 conservée (orbites 32s/48s, pulse 3.8s, viewBox 500) + parallaxe pointeur, tooltips, focus clavier, reduced-motion, pause hors écran.
- Header (nav active, menu mobile plein écran), Footer, Layout (transitions de page, back-to-top, scroll hash).
- Données : `profile.ts`, `projects.ts`, `skills.ts`, `knowledge.ts`, `jobLexicon.ts`.
- Moteurs : `assistant.ts` (local + LLM), `jobMatch.ts` (analyse d'offre 100 % client), `supabase.ts`, `text.ts`.
- Supabase : migration `portfolio_contact_and_rate_limits` (contact_messages + request_rate_limits + hit_rate_limit), RLS vérifiée, fonctions edge `contact` et `ask-florian` déployées et testées (demo mode, validation, rate limits).
- Ressources : images optimisées webp, og-image, favicon, _redirects.

### Cette session
- `src/main.tsx` : imports de polices + BrowserRouter (via App).
- `src/App.tsx` : routes complètes (/ , /projets/:slug, /lab/bi, /lab/ia, /cv, * 404), lazy-loading.
- `src/pages/Home.tsx` : Hero signature avec SystemMap visible, identité et positionnement en 45/55, CTA et lien assistant ; sélection produits en grille Bento asymétrique ; timeline en trois étapes ; cartographie d’expertise en trois axes avec preuves ; labs, À propos, assistant et contact conservés.
- `src/pages/ProjectPage.tsx` : étude de cas complète par projet, thème dérivé de projects.ts, blocs problème/solution/parcours/rôle+approche/stack/architecture/enseignements, diagramme d'architecture animé, lien "Visiter le site" (nouvel onglet), navigation projet suivant, avertissement sur les illustrations.
- `src/pages/BiLab.tsx` : dashboard interactif complet — 5 filtres qui recalculent tout (période/région/pays/catégorie/canal), 4 KPI avec variation vs période précédente, jauge d'objectif, courbe CA/marge avec tooltip, barres par région/catégorie, parts par canal/pays, modèle en étoile, 6 mesures DAX expliquées, réinitialisation, mentions données fictives.
- `src/pages/AiLab.tsx` : 5 démonstrations (besoin → spécifications, workflow cliquable entrée/sortie, extraction d'infos, analyse documentaire, génération de contenu) + ancre #compatibilite, toutes à scénarios prédéfinis et étiquetées comme simulations.
- `src/components/ai/JobMatchAnalyzer.tsx` : analyse d'offre premium — 5 exemples fictifs (BI Analyst, Applied AI, BA, PO, Data Scientist), textarea avec compteur de mots, couverture expliquée (méthode + limites), synthèse, concepts avec preuve et extrait, exigences annexes, liens vers le portfolio. Aucun envoi réseau.
- `src/pages/CvPage.tsx` : CV public éditorial sur papier ivoire (résumé professionnel, expériences, réalisations entrepreneuriales, compétences, repères, liens) + impression et téléchargement PDF expurgé.
- `src/pages/NotFound.tsx` : page 404 avec liens de repère.
- `src/components/contact/ContactForm.tsx` + `src/lib/contact.ts` : formulaire complet (validation, honeypot, consentement, états envoi/ok/erreur), appel réel de la fonction edge `contact`, confirmation uniquement si enregistrement.
- `src/components/assistant/AssistantChat.tsx` : chat premium (suggestions, réponses structurées avec points et liens, animation d'écriture, étiquette de mode démo/LLM, erreurs, longueur max, recommencer, scroll auto).
- `src/lib/biData.ts` : dataset synthétique déterministe (~4 000 lignes sur 23 mois), filtres, KPI avec comparaison et objectifs saisonnalisés, DAX centralisé.
- `src/lib/pdf.ts` : générateur PDF maison sans dépendance avec pagination, Helvetica, encodage WinAnsi français et annotations de liens cliquables.
- `.env.example` : documentation de toutes les variables (publiques vs secrets backend, procédure d'activation/désactivation du mode IA).

### Session correction technique + redirection artistique V3
- **SystemMap** (`src/components/SystemMap.tsx`) : hauteur native responsive et `min-height` de sécurité (300/420/520/580px), gradients SVG uniques par instance, SVG non masqué aux technologies d’assistance ; viewBox 500, noyau, nœuds, orbites 32/48s, pulsations et reduced-motion conservés.
- **Hero** (`src/pages/Home.tsx`) : composition 45/55 sans phrase artificielle, identité et positionnement visibles, SystemMap immédiatement visible à droite, CTA et lien assistant ; titre et bandeau de repères conservés.
- **Réalisations** (`src/components/cases/ShowcasePlate.tsx`, `src/pages/Home.tsx`) : grille Bento asymétrique — BrandRocket en carte principale, PulseMind et Spoters en cartes complémentaires. Les fausses fenêtres navigateur sont supprimées ; les visuels utilisent les ressources officielles disponibles et signalent les futures captures à intégrer. Emplacements préparés dans `public/images/projects/{brandrocket,pulsemind,spoters}/desktop.webp` et `mobile.webp`, avec README de format et de confidentialité.
- **Parcours / Expertise** : timeline en trois étapes avec Audemars Piguet mis en avant et départements cités ; trois axes de compétences reliés à des preuves concrètes, sans jauges inventées.
- **CV / PDF** (`src/pages/CvPage.tsx`, `src/lib/pdf.ts`) : document ivoire de lecture recruteur, résumé professionnel, dates, expériences, projets, compétences et repères ; PDF expurgé avec accents français et liens cliquables. Durée Audemars Piguet précisée à 3 ans 9 mois dans les repères.

### Session refonte V4 « Minimal Tech Studio »
Direction artistique alignée sur `reference/FG-direction-artistique-V4.html` : moins de bordures et de dégradés, angles 8px, navigation plate, typographie plus contrastée.
- **Design system** (`tailwind.config.js`, `src/index.css`) : échelle ink alignée sur les tokens V4 (ink-600 = #252932, ink-200 = #A2A9B5, ink-50 = #F4F5F6), largeur de contenu 1240 → 1320px, micro-labels 10px/0.16em, `.panel` en rounded-lg avec bordure et fond plus discrets, `.link-underline` simplifié (translation de teinte, plus de dégradé), suppression de `.noise` et `.serif-em`.
- **Typographie** : Instrument Serif retirée (imports et classe serif-em supprimés) — accents en mint sans italique, chiffres clés en Inter Tight. JetBrains Mono conservée pour les labels techniques et le code.
- **Header** (`src/components/layout/Header.tsx`) : navigation plate 80px avec soulignement hairline (plus de pilule animée), logo texte simplifié, boutons en angles doux, hover lift -2px ; scroll-spy, menu mobile (scroll-lock, Escape, aria) et routes conservés à l'identique.
- **Boutons et composants** (`Button.tsx`, `ContactForm.tsx`, `JobMatchAnalyzer.tsx`, `AssistantChat.tsx`, `ShowcasePlate.tsx`, labs, pages) : tous les angles pilule deviennent rounded-lg, les glows mint sont remplacés par des hovers plats (lift ou changement de teinte).
- **Accueil** (`src/pages/Home.tsx`) : hero plus compact (clamp 5rem, tracking -0.075em), fonds de section unifiés (ink-850 / voiles ink-950), cartes Lab sans dégradés, accents hex en dur migrés vers les tokens, bandeau de repères en chiffres non-serif.
- **Pages** (`CvPage`, `BiLab`, `AiLab`, `ProjectPage`, `NotFound`, `Footer`, `Layout`) : même langage — angles doux, plus de serif, boutons sobres ; le CV papier ivoire garde sa mise en page propre, l'animation FG SYSTEM MAP et le système de révélations sont intacts.
- **index.html** : couleur noscript synchronisée avec le nouveau texte ink-50.

## Vérifications effectuées
- `npm run typecheck` : OK (0 erreur).
- `npm run lint` : OK (0 erreur ; 1 warning react-refresh/only-export-components sur Header.tsx, non bloquant).
- `npm run build` : OK après V3 (production, chunks lazy par page).
- `npm run typecheck` / `lint` / `build` : OK après V4 (typecheck 0 erreur, lint 0 erreur / 1 warning non bloquant, build 15,4s).
- Backend : testé en session précédente (contact insert OK, RLS anon bloquée OK, ask-florian mode démo OK).

## Reste à faire
0. Audit visuel V4 dans la preview (aucun navigateur disponible ici) : parcours des 7 routes, lisibilité du nouveau contraste, SystemMap à toutes les tailles, menu mobile.
1. Audit manuel navigateur indispensable : rendu à 390/768/1024/1440/1920, hauteur calculée de SystemMap, console, liens, focus clavier et reduced-motion (aucun navigateur/capture disponible dans l'environnement).
2. Vérifier visuellement le PDF téléchargé : ouverture, pagination, caractères accentués et clic des liens.
3. Test rapide du formulaire et de l'assistant dans la preview.
4. Décisions en attente de Florian (ne bloque pas le développement) :
   - Clé API IA (Anthropic ou OpenAI) pour activer le vrai mode LLM — coût, à sa demande.
   - Adresse e-mail publique.
   - Portrait pour remplacer le monogramme.
   - Nom de domaine définitif (VITE_SITE_URL) puis déploiement.

## Prochaine action précise
Audit visuel dans la preview : parcours des 7 routes, filtres du BI Lab, scénarios de l'AI Lab, analyse d'offre avec un exemple fictif, téléchargement du PDF, envoi d'un message de contact.

## FG Studio — refonte externe (2026-12-04)
Accueil, vitrines de projets, aperçus interactifs des labs, parcours, expertise, cas détaillés et CV retravaillés. Correction de la cible BI et des périodes comparables. Supabase et moteurs conservés, aucune clé ajoutée. Voir README-FG-STUDIO.md pour les tests Chromium de l'aperçu autonome et les limites du build hors ligne. Prochaine action : réinstaller les dépendances, lancer les vérifications Vite/TypeScript/lint en environnement connecté, puis vérifier les services externes avant publication. Les véritables captures produit restent à ajouter.

## FG Studio V2 — Refonte ciblée après retour utilisateur

Terminés : hero borderless et repères cliquables, parcours chronologique illustré, expertise avec échelle catégorielle + filtres, corps des études de cas + parcours interactif + architecture responsive. Section Réalisations et haut des études de cas préservés ; aucune modification des moteurs et du backend. Niveaux de maîtrise inchangés. Tests de l'aperçu autonome documentés dans README-FG-STUDIO.md. Reste à exécuter npm ci, typecheck, lint et build officiel dans l'environnement de déploiement, vérifier les services distants et intégrer les captures authentiques des produits lorsqu'elles seront fournies.


## V3.1 — À propos uniquement
- Composition éditoriale, portrait plus compact, texte condensé, boutons CV/LinkedIn, trois principes sans cartes répétitives. Les autres sections et la logique métier restent inchangées.


## V3.2 — Ask Florian et mobilité
- Composition centrée, interface conversationnelle réécrite, suggestions progressives, états de conversation, envoi et réinitialisation conservés. Mobilité explicitée : Genève, Suisse romande et région lyonnaise. Les autres compositions restent inchangées.

## V3.4
Refonte ciblée de Contact : composition éditoriale, formulaire aligné, champs et validation conservés. Les autres sections restent inchangées.


### V3.7
- System Map : suppression du bouton Pause/Reprendre et de la pause hors écran. Respect de prefers-reduced-motion conservé.

## V3.8 — System Map
- Les trois nœuds sont des liens directs vers les domaines correspondants.
- La fiche reste affichée après survol ou focus, jusqu’au choix d’un autre domaine ou Échap.
- Animation et autres sections inchangées.
