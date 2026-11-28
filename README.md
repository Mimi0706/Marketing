# Ehpadvisor

> La recherche d'EHPAD simple, claire et gratuite.

Site d'aide au choix d'un EHPAD (établissement d'hébergement pour personnes âgées dépendantes) pour un proche, couvrant la France métropolitaine et l'outre-mer.

- Page d'accueil : filtres en deux étapes, la ville et son périmètre (en km), puis les revenus du futur résident (pour afficher le reste à charge), avec le nombre de résultats en direct
- Carte détaillée (Leaflet, fond OpenStreetMap France : villes, villages, rivières, rues), zoom jusqu'au niveau de la rue ; clic sur un département pour zoomer et filtrer ; raccourcis vers l'outre-mer
- Étiquettes « prix + note HAS » sur la carte, à la manière d'Airbnb ; quand elles se chevaucheraient, les EHPAD proches sont regroupés dans une bulle qui donne leur nombre (clic sur la bulle = zoom, jusqu'à voir le prix de chacun)
- Barre de filtres au-dessus de la carte : localisation, budget, note HAS, et « Plus de filtres » (statut, besoins du proche : unité Alzheimer, infirmier de nuit, hébergement temporaire, accueil de jour, aide sociale)
- Tri par distance, prix, note HAS, capacité ou nom
- Fiche détaillée : prix, évaluation HAS, statut et capacité en premier ; téléphone, itinéraire, avis Google, « Voir le quartier » (Google Street View) ; puis des sections dépliables (qualité, prix détaillés, unités spécifiques et soins, personnel, places et admission, niveau d'autonomie des résidents) ; explications du vocabulaire (GIR, HAS, ETP…)
- « Ma sélection » : autant d'EHPAD que l'on veut, comparés côte à côte (sélection gardée dans le navigateur)
- Adapté au téléphone, au clavier et au mode sombre

> Niveau de qualité HAS : A = démarche qualité avancée, B = structurée, C = partielle, D = insuffisante. Les EHPAD sont évalués tous les 5 ans par un organisme indépendant ; tous n'ont pas encore d'évaluation publiée.

> Reste à charge : si l'on indique les revenus du futur résident (accueil, version B, ou filtre « Budget » de la carte), la carte, la liste, les fiches et la comparaison affichent prix mensuel − 90 % des revenus (CASF, art. L132-3 : le résident garde au moins 10 % de ses ressources), au minimum 0 €. Un bandeau sur la carte et une note dans la liste rappellent quel montant est affiché.

> Le prix mensuel affiché est une estimation : (prix de la chambre seule + tarif dépendance GIR 5-6) × 30 jours, d'après les prix déclarés à la CNSA, avant les aides (APA, APL, aide sociale).

> La capacité affichée est le nombre total de places installées, pas le nombre de places libres : aucune donnée publique ne donne les disponibilités en temps réel.

## Test A/B de la page d'accueil

Chaque visiteur est tiré au sort (50/50) à sa première visite, et garde ensuite la même version :

- **Version B** : filtres guidés sur une même page (localisation, puis revenus du futur résident pour calculer le reste à charge)
- **Version C** : une question par écran, avec de gros boutons et une barre de progression : pour qui (mère, père, parents, autre proche), où (ville + 10/20/50 km), revenus (par tranches ; le milieu de la tranche sert au reste à charge), besoins particuliers (Alzheimer, infirmier la nuit, séjour temporaire). Les questions et la carte s'adaptent (« pour votre mère »).

L'ancienne version A (trois filtres côte à côte) ne fait plus partie du test.

Mesure : taux de conversion = clics sur « Voir les EHPAD » ÷ visites de l'accueil, pour chaque version. Événements envoyés : `accueil-B-vue`, `accueil-B-clic`, `accueil-C-vue`, `accueil-C-etape2`, `accueil-C-etape3`, `accueil-C-etape4`, `accueil-C-clic` (les étapes de C montrent à quelle question les visiteurs abandonnent). Au clic, la durée depuis l'arrivée sur la page est aussi envoyée par tranche : `accueil-B-temps-0-30s`, `-30s-1min`, `-1-2min`, `-2-5min`, `-plus-5min` (idem pour C).

- Comptage avec [GoatCounter](https://www.goatcounter.com/) (gratuit, sans cookie) : créer un compte, puis mettre son code dans `GOATCOUNTER_CODE` en haut du script de `index.html`. Sans code, rien n'est envoyé.
- Forcer une version pour une démo : `index.html?ab=B` ou `index.html?ab=C`.
- Analyse : test du Khi² d'indépendance sur le tableau 2×2 (version × a cliqué / n'a pas cliqué), seuil 5 %.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page d'accueil : proposition de valeur et recherche (ville + périmètre en km, puis budget maximum) |
| `recherche.html` | Carte (Leaflet + fond OSM France) et résultats ; reçoit les filtres de l'accueil dans l'adresse (`?ville=…&rayon=…&pmin=…&pmax=…&has=AB`) |
| `logo.svg` | Logo Ehpadvisor (une loupe dont le verre abrite une maison), aussi utilisé comme icône d'onglet |
| `accueil.jpg` | Photo de la page d'accueil (deux soignantes et deux résidentes en EHPAD) |
| `stats.html` | « Ce que disent les chiffres » : 7 questions de familles en langage simple, avec graphiques, conseils et une pastille quand l'écart est confirmé par un test |
| `methode.html` | Méthode statistique complète (projet universitaire) : sources, préparation, description, jointure départementale, 12 tests d'hypothèses, régression, limites (calculs refaits à l'ouverture) ; reliée en bas de `stats.html` |
| `confidentialite.html` | Confidentialité et données personnelles (RGPD) : pas de compte ni de cookie, mesure d'audience anonyme GoatCounter, services tiers, droits ; bouton pour effacer les données du site dans le navigateur |
| `commune.js` | Recherche de commune (API geo.api.gouv.fr, avec repli sur les communes des EHPAD) et calcul de distance |
| `stats-lib.js` | Fonctions statistiques (Mann-Whitney, Kruskal-Wallis, Welch, Khi², Spearman, moindres carrés, logistique) |
| `deps.js` | Noms des départements, partagés par la carte et les statistiques |
| `departements.js` | Contours simplifiés des départements (clic sur la carte) ([france-geojson](https://github.com/gregoiredavid/france-geojson), d'après IGN Admin Express et INSEE) |
| `ehpad.js` | Les données des EHPAD, générées par `build-data.ps1` |
| `build-data.ps1` | Script de mise à jour des données |
| `collect-indicateurs.ps1` | Collecte les indicateurs de l'annuaire officiel (personnel, médecin, chambres) dans `indicateurs.json` |
| `indicateurs.json` | Indicateurs collectés (cache, lu par `build-data.ps1`) |

## Mettre à jour les données

Le script télécharge les dernières versions des sources ci-dessous, garde les EHPAD (catégorie FINESS 500), convertit les coordonnées en GPS et régénère `ehpad.js` (compter environ 5 minutes) :

```powershell
powershell -ExecutionPolicy Bypass -File build-data.ps1
```

Les indicateurs de personnel et de soins (taux d'encadrement, turnover, absentéisme, médecin coordonnateur, infirmier de nuit, chambres, unités Alzheimer/PASA, équipements) viennent de l'annuaire officiel [pour-les-personnes-agees.gouv.fr](https://www.pour-les-personnes-agees.gouv.fr/annuaire-ehpad-et-maisons-de-retraite) (CNSA, Licence Ouverte Etalab 2.0), interrogé EHPAD par EHPAD. Les collecter avant `build-data.ps1` (environ 1 heure pour toute la France, reprise possible) :

```powershell
# tous les EHPAD pas encore collectés
powershell -ExecutionPolicy Bypass -File collect-indicateurs.ps1
# un seul département
powershell -ExecutionPolicy Bypass -File collect-indicateurs.ps1 -Dep 69
```

## Sources des données

- [FINESS – Extraction du fichier des établissements](https://www.data.gouv.fr/fr/datasets/finess-extraction-du-fichier-des-etablissements/) (adresses et coordonnées)
- [FINESS – Extraction des équipements sociaux et médico-sociaux](https://www.data.gouv.fr/fr/datasets/finess-extraction-des-equipements-sociaux-et-medico-sociaux/) (capacités)
- [FINESS – Extraction des entités juridiques](https://www.data.gouv.fr/fr/datasets/finess-extraction-des-entites-juridiques/) (gestionnaires et statuts)
- [Prix hébergement et tarifs dépendance des EHPAD – données brutes](https://www.data.gouv.fr/fr/datasets/prix-hebergement-et-tarifs-dependance-des-ehpad-donnees-brutes/) (prix, CNSA)
- [Résultats d'évaluation des ESSMS](https://www.data.gouv.fr/datasets/resultats-devaluation-des-etablissements-et-services-sociaux-et-medico-sociaux-essms) (qualité, HAS)
- [Valeurs moyennes du GIR moyen pondéré par département](https://www.data.gouv.fr/datasets/valeurs-moyennes-du-gir-moyen-pondere-par-departement) (niveau d'autonomie moyen des résidents, CNSA ; non publié par EHPAD)
- Estimations localisées de population, INSEE, API Melodi (population de 75 ans et plus par département)
- [Annuaire des communes (geo.api.gouv.fr)](https://geo.api.gouv.fr/) (recherche de ville, Etalab)

Ministère de la Santé, CNSA, HAS, INSEE : Licence Ouverte / Etalab.
Fond de carte : © les contributeurs d'[OpenStreetMap](https://www.openstreetmap.org/copyright), tuiles [OSM France](https://www.openstreetmap.fr/).
