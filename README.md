# kdo

Application web d'éducation populaire : comprendre l'économie capitaliste, déconstruire les idées reçues
et découvrir des alternatives qui fonctionnent déjà (coopératives, communs, Sécurité sociale, AMAP,
monnaies locales, budget participatif, logement hors marché…).

## Rubriques

L'appli est organisée en 4 rubriques, chacune avec ses onglets :

- **Apprendre** : *Idées reçues* (7 fiches « idée reçue / ce que disent les faits ») et *Grands courants*
  (9 fiches sur les mouvements de gauche et du mouvement ouvrier, avec leurs conquêtes et leurs pages sombres, plus une frise).
- **Alternatives** : *Les fiches* (12 organisations qui fonctionnent autrement, avec leurs limites) et *La carte*
  (40 lieux, zoom, liste des lieux, pistes près de chez soi).
- **Quiz** : 36 questions tirées au hasard, en partie rapide ou complète.
- **Agir** : *Passer à l'action*, *Animer un atelier* (séance de 45 minutes en plein écran avec minuteur)
  et *Pour aller plus loin* (bibliographie).

Sur chaque fiche, l'essentiel est visible tout de suite ; les sources, figures et questions de débat
sont rangées dans des blocs repliables.

## Lancer l'application

Aucune installation : ouvrez `index.html` dans un navigateur, ou servez le dossier :

```sh
python3 -m http.server 8000
```

## Contribuer au contenu

Tout le contenu est dans `js/data.js` (`NOTIONS`, `ALTERNATIVES`, `COURANTS`, `TIMELINE`, `QUIZ`, `PLACES`, `ACTIONS`, `READINGS`).
Pour ajouter une fiche, copiez un objet existant. Chaque fiche doit citer au moins une source vérifiable.

## Une application installable

Kdo est une application web installable (PWA) : une fois en ligne, on peut l'ajouter à l'écran d'accueil
d'un téléphone ou d'un ordinateur. Elle s'ouvre alors en plein écran et fonctionne hors connexion
(`manifest.webmanifest`, `sw.js`, `icons/`).

Après une mise à jour du contenu, changez `VERSION` dans `sw.js` pour que les appareils rafraîchissent leur copie.

### Mettre en ligne

L'appli doit être servie en HTTPS pour être installable. Deux options gratuites :

- **GitHub Pages** : le workflow `.github/workflows/pages.yml` publie l'appli à chaque modification de `main`.
  Il faut l'activer une fois dans *Settings → Pages → Source : GitHub Actions*. Pages n'est gratuit que pour
  les dépôts publics (ou avec un abonnement GitHub payant pour un dépôt privé).
- **Netlify Drop** (https://app.netlify.com/drop) : glissez-déposez le dossier du projet, vous obtenez une adresse en HTTPS.
