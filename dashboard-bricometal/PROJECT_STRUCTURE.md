# Structure et Fonctionnalités du Dashboard Bricometal

Ce document décrit l'architecture technique et les fonctionnalités de l'application de dashboard statistique pour Bricometal.

## 1. Description du Projet

L'application est un **dashboard analytique centralisé** conçu pour visualiser et analyser les données marketing provenant de plusieurs sources (Google Ads, Google Analytics 4, Search Console, et données de commandes web). Elle permet de naviguer facilement à travers les différents rapports CSV exportés et de visualiser les indicateurs clés de performance (KPIs) sous forme de tableaux et de graphiques interactifs.

## 2. Fonctionnalités Principales

- **Navigation par Source de Données** :
  - **Google Ads** : Suivi des campagnes, mots-clés, performances géographiques et démographiques.
  - **Analytics** : Analyse de l'acquisition, de l'engagement, et de la rétention des utilisateurs (GA4).
  - **SEO (Search Console)** : Suivi du référencement naturel, des requêtes, des pages performantes et du positionnement (Rank Tracker).
  - **Site Web** : Historique des commandes et analyse des ventes.

- **Visualisation des Données** :
  - **Tableaux de Données (DataTable)** : Affichage brut des fichiers CSV avec pagination et tri.
  - **Graphiques Interactifs (QuickChart)** : Génération automatique de graphiques (courbes, barres) pour visualiser les tendances temporelles et les répartitions (ex: clics par jour, sexe/âge, etc.).

- **Architecture Modulaire** :
  - L'ajout de nouveaux rapports se fait simplement via la configuration d'un catalogue centralisé.

## 3. Architecture Technique

### Stack Technologique
- **Framework** : [React](https://react.dev/) (v19)
- **Outil de Build** : [Vite](https://vitejs.dev/)
- **Visualisation** : [Recharts](https://recharts.org/) pour les graphiques.
- **Traitement de Données** : [PapaParse](https://www.papaparse.com/) pour le parsing des fichiers CSV côté client.
- **Langage** : JavaScript (ES Modules).

### Structure des Dossiers (`src/`)

```
src/
├── components/          # Composants UI réutilisables
│   ├── DataTable.jsx    # Affiche les données CSV sous forme de tableau
│   ├── FileViewer.jsx   # Composant principal d'affichage (orchestre tableau + graphique)
│   ├── QuickChart.jsx   # Génère les graphiques via Recharts
│   └── Sidebar.jsx      # Barre de navigation latérale (générée depuis le catalogue)
├── data/
│   └── catalog.js       # Configuration centrale des sources de données et fichiers
├── utils/               # Fonctions utilitaires (formatage, calculs)
├── App.jsx              # Composant racine : Gestion de l'état global (section/fichier actif)
├── main.jsx             # Point d'entrée de l'application
└── index.css            # Styles globaux
```

### Flux de Données

1.  **Configuration** : Le fichier `src/data/catalog.js` définit la structure de l'application. Chaque entrée contient le chemin vers le fichier CSV (`path`), un identifiant (`id`), un libellé (`label`) et une description.
2.  **Navigation** : Le composant `Sidebar` lit `catalog.js` pour générer le menu.
3.  **Chargement** : Lorsqu'un utilisateur sélectionne un rapport, `App.jsx` passe le chemin du fichier au `FileViewer`.
4.  **Parsing & Affichage** : `FileViewer` utilise `PapaParse` pour lire le CSV, puis passe les données structurées à `DataTable` (pour le tableau) et `QuickChart` (pour la visualisation).
5.  **Visualisation** : `QuickChart` détecte automatiquement les colonnes pertinentes (dates, nombres) pour proposer une visualisation adaptée.

## 4. Extension du Projet

Pour ajouter un nouveau rapport :
1.  Ajouter le fichier CSV dans le dossier `public/data/[catégorie]/`.
2.  Ajouter une entrée dans l'objet correspondant dans `src/data/catalog.js` avec le chemin et les métadonnées.
L'application affichera automatiquement le nouveau rapport dans le menu et traitera les données.
