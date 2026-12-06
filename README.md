# Portfolio Armand Ayebie

Site statique publié avec GitHub Pages : https://payebie.github.io

HTML, CSS et JavaScript sans framework ni dépendance. Aucune étape de build : chaque fichier est servi tel quel.

## Structure

```
index.html            Accueil : hero, schéma de lignage, projets, IA appliquée, expérience, compétences, formation, contact
projets/*.html        Une étude de cas par projet (contexte, objectif, architecture, méthode, technologies, résultats, limites, démonstration)
style.css             Feuille de style unique, organisée en sections numérotées (variables en tête de fichier)
app.js                Thème, menu mobile, filtres et recherche, schéma de lignage, sommaire, visionneuse, lien CV
fonts/                IBM Plex Sans et Mono (licence OFL, voir fonts/OFL.txt), hébergées localement
img/                  Captures, schémas et image de partage (og-armand-ayebie.png)
rapports/, code/      Rapports et notebooks liés depuis les études de cas
cv/                   CV au format PDF (voir ci-dessous)
404.html, sitemap.xml, robots.txt, favicon.svg
```

## Mettre à jour le CV

Déposer le fichier sous le nom exact `cv/CV-Armand-Ayebie.pdf`. Tant que ce fichier est absent, les boutons « Télécharger le CV » se transforment automatiquement en lien « Demander le CV » (e-mail).

## Ajouter un projet

1. Copier une page de `projets/` et adapter son contenu (les sections gardent les mêmes identifiants : `contexte`, `objectif`, `architecture`, `demarche`, `technologies`, `resultats`, `images`, `retenu`, `ressources`).
2. Ajouter une carte dans la liste `#grid` de `index.html`. L'attribut `data-cats` accepte : `bi`, `de`, `dq`, `ml`, `ia`, `auto` ; `data-keywords` enrichit la recherche.
3. Mettre à jour les liens « précédent / suivant » des pages voisines et `sitemap.xml`.

Règle éditoriale : chaque chiffre affiché indique sa source (notebook, rapport, dépôt, ou mention « donnée interne » / « estimation »).

## Prévisualiser en local

```
python3 -m http.server 8000
```
puis ouvrir http://localhost:8000.
