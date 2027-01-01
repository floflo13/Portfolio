# Portfolio de Florian Guillot - V21



Extraire le ZIP puis ouvrir dans VS Code le dossier contenant package.json. Avec Node.js 22.23 et npm 11, lancer dans le terminal



```sh

npm ci

npm run dev

```



Ouvrir l'adresse locale affichée. Pour vérifier et préparer la publication, lancer `npm run typecheck` puis `npm run build`. Publier uniquement le contenu de dist.



## Direction visuelle



Les couleurs graphite, blanc froid et vermillon sont dans src/folio/scene.css. L'ouverture avec badge et titre est dans src/folio/Folio.tsx et src/pages/Home.tsx. Les traits lumineux utilisent public/images/satin.webp. Le retour en haut via FG est géré dans src/components/layout/Header.tsx et Layout.tsx. Les changements de plan au scroll sont dans src/folio/SceneDepth.tsx. Les particules de chaque projet, du parcours et du remerciement sont dans src/folio/Flow.tsx. Tester le retour en arrière et le réglage de réduction des animations après chaque modification.



Sur ordinateur et mobile, le titre Questions et le passage au projet suivant sont animés dans SceneDepth.tsx et src/pages/ProjectPage.tsx.  Les traits de maîtrise sont définis dans Story.tsx et reprennent la couleur du thème dans scene.css. La lumière du pied de page réutilise satin.webp en miroir.



Sur ordinateur et mobile, les particules du parcours traversent le fond du titre et forment le point orange dans Flow.tsx. Le point du i de Questions sert de centre au masque qui dévoile le contenu fixe. Les particules du Merci suivent les dimensions du formulaire, y compris pendant la saisie.



## Modifier le portfolio



- Accueil et projets dans src/pages/Home.tsx, src/folio/Folio.tsx et src/data/projects.ts

- Profil et CV dans src/data/profile.ts et src/pages/CvPage.tsx

- Compétences, parcours et énergie dans src/folio/Story.tsx, powerField.ts, animatePose.ts et pose.json. Les 110 images sont regroupées dans public/images/pose.

- Particules dans src/folio/Flow.tsx. Bouton de thème dans src/folio/Theme.tsx et eclipse.css.

- Tableau de bord fictif autonome dans public/suivi/index.html. Modifier directement son HTML, ses styles et son JavaScript. La Bible reste hébergée sur le site externe de l'église.



## Services



Sans fichier .env l’assistant utilise ses réponses locales. Pour rétablir les fonctions distantes, copier .env.example en .env.local et renseigner les variables publiques Supabase du compte. Les secrets des fonctions doivent rester côté serveur. Les migrations et fonctions sont dans supabase/. Le formulaire de contact dépend de Netlify Forms et des notifications du compte hébergeur.



## Archives de travail facultatives



atelier/ conserve les deux prises originales, des scripts de détourage (pngjs 7, images extraites avec FFmpeg), les images de référence et les QR vectoriels. Le script historique build-demo.py nécessite en argument le dossier externe Dashboard-web, son modèle et l'archive du site de l'église. Aucun de ces outils n'est nécessaire pour modifier ou compiler le site. CINEMATIC_PROJECT.md décrit l'audit initial.



Ne pas publier ce dossier source en entier. Il contient les coordonnées publiques du CV et les rushes.



V21 - Le sélecteur FR/EN conserve la langue sur cet appareil. Textes anglais dans src/i18n/en.json. Match Studio suit les branches du réseau au clic. Vue globale ou Échap permet de revenir. Le pourcentage indique la couverture globale. Les documents importés et les sites intégrés gardent leur langue source.
