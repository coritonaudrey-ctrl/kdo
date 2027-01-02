# Mi-chemin

L'application des couples à distance : un espace privé pour deux, sur téléphone et ordinateur, sans compte ni publicité.

## Ce qu'elle fait

- **Accueil** : l'heure, la météo et l'humeur de chacun, le compte à rebours des retrouvailles, la distance, « Je pense à toi », la blague, la question et le défi du jour, une fleur qui pousse à deux, et des bons à barrer.
- **Messages** : textes, photos, vocaux, réactions, accusés de lecture. Appels audio et vidéo.
- **Ensemble** : question du jour, ciné synchronisé, dessin à deux, puissance 4, « Tu préfères ? », « Qui de nous deux ? », action ou vérité.
- **Agenda** : rendez-vous convertis dans les deux fuseaux, créneaux libres en commun, export `.ics`.
- **Nous** : retrouvailles (trajet, valise, cagnotte, dépenses partagées), souvenirs, lettres « ouvre quand… », listes, humeurs, pages web épinglées.

## Essayer sur un ordinateur

```sh
node server/dev.mjs   # puis http://localhost:8080 (Node 20 ou plus)
npm test
```

Pour jouer les deux personnes, ouvrez une fenêtre normale et une fenêtre privée. Les données chiffrées vont dans `.donnees/`.

## Mettre en ligne

L'application a besoin de son serveur : GitHub Pages ou Netlify Drop ne suffisent pas.

- **Cloudflare Workers** (gratuit, limites par jour) : importez le dépôt, nommez le projet `mi-chemin` et choisissez
  `mi-chemin` comme *Root directory*. `wrangler.toml` règle le reste ; la base D1 se crée toute seule.
- **Netlify** : importez le dépôt et choisissez `mi-chemin` comme *Base directory*. Chaque mise en ligne consomme des crédits.

## Vie privée

- Tout est chiffré sur l'appareil (AES-GCM) avec une clé tirée du code du couple. Le serveur ne stocke que des paquets
  illisibles ; il connaît tout de même les horaires de connexion, le volume échangé et les abonnements aux notifications.
- Le code ouvre tout. S'il est perdu et que plus aucun appareil n'est connecté, personne ne peut récupérer l'espace.
- Le verrou des lettres et la liste de cadeaux sont masqués dans l'interface, pas chiffrés séparément.
- Les coordonnées des villes sont envoyées à Open-Meteo pour la météo ; la recherche de ville aussi.
- Les appels passent directement d'un appareil à l'autre, avec un serveur STUN de Google pour se trouver.

## Copie et import

Dans *Nous → Réglages*, « Télécharger une copie » exporte tout en JSON lisible. « Importer un fichier » ajoute à l'espace
ce qui manque dans un tel fichier, sans rien remplacer ; l'importer deux fois ne crée pas de doublon.

## Limites connues

- Sans serveur relais (TURN), un appel peut échouer sur certains réseaux d'entreprise ou mobiles.
- Un appel ne sonne que si l'application est ouverte ; sinon, l'autre reçoit une notification, s'il ou elle les a activées.
- Sur iPhone, les notifications demandent d'ajouter l'application à l'écran d'accueil.
