# kdo

Application web d'éducation populaire : comprendre l'économie capitaliste, déconstruire les idées reçues
et découvrir des alternatives qui fonctionnent déjà (coopératives, communs, Sécurité sociale, AMAP,
monnaies locales, budget participatif, logement hors marché…).

## Rubriques

- **Comprendre** : 7 fiches « idée reçue / ce que disent les faits », avec une question de débat et des sources.
- **Alternatives** : 12 exemples concrets filtrables par thème, avec leurs points forts **et** leurs limites.
- **Courants** : 9 fiches (premiers socialismes, marxisme, anarchisme, syndicalisme, Commune de Paris, communisme, extrême gauche, social-démocratie, écologie politique) avec idées, figures, acquis, débats et pages sombres, plus une frise chronologique.
- **Carte** : exemples emblématiques et pistes pour trouver des alternatives près de chez soi.
- **Quiz** : 36 questions, tirées au hasard à chaque partie (rapide ou complète), avec un bilan des réponses à revoir.
- **Atelier** : animer une fiche en groupe pendant 45 minutes, en plein écran avec minuteur.
- **Agir** : des pistes d'action et un déroulé pour animer un atelier.
- **Sources** : une bibliographie pour aller plus loin.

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

## Aussi dans ce dépôt

[`mi-chemin/`](mi-chemin/README.md) : une application indépendante pour les couples à distance.
