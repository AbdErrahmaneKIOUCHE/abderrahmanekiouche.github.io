# abderrahmanekiouche.github.io

Site académique d'Abd Errahmane Kiouche (recherche, publications, enseignement).

Site statique (HTML/CSS/JS, sans étape de build), bilingue FR/EN, thème clair/sombre.
Déployé automatiquement sur GitHub Pages à chaque push sur `main` (`.github/workflows/publish.yaml`).

- `index.html` : tout le contenu (chaque texte existe en `lang="fr"` et `lang="en"`)
- `assets/css/style.css` : styles
- `assets/js/main.js` : langue, thème, filtres des publications, fond animé
- `assets/img/` : photo et logos de projets
- `assets/cv-kiouche.pdf` : CV téléchargeable

Pour ajouter une publication, copier un bloc `<article class="pub">` dans la section Publications.
