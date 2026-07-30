# CENDRES — Phase 0

Roguelike à seed quotidienne, univers fantasy sombre, jouable au navigateur.
Une run par jour, la même pour tout le monde, sans compte ni serveur.

## Démarrer

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # test de déterminisme
npm run build
```

## Ce que la Phase 0 valide

1. **Le moteur est déterministe.** Même seed = même run, sur n'importe quel
   appareil.
2. **Une run tient en 12 à 15 minutes** et donne envie d'en refaire une.

Tout le reste — collection, comptes, classement en ligne, monétisation — viendra
après, et l'architecture est posée pour l'accueillir sans réécriture.

## Architecture

```
/src
  /engine        TypeScript pur. Zéro import de React, Next ou Zustand.
    rng.ts       mulberry32 + hachage de seed
    types.ts     types partagés
    souls.ts     les 12 âmes, données pures
    blessings.ts les 8 bénédictions
    equipe.ts    stats effectives, construction des combattants, placement
    combat.ts    simulerCombat(état, rng) → JournalCombat
    run.ts       genererRun(seed) + machine à états de la run
    index.ts
  /store         Zustand. Orchestre le moteur, n'applique aucune règle.
  /lib           seed du jour, accès localStorage
  /app           App Router. Interface uniquement.
  /components
```

### Règles non négociables

- `/engine` n'importe **jamais** rien de `/app`, `/components` ou `/store`.
- Aucune règle de jeu dans un composant React. Un calcul de dégâts dans un
  composant est un bug d'architecture.
- Toutes les fonctions de `/engine` sont **pures** : mêmes entrées → mêmes
  sorties. Le PRNG est passé en paramètre, jamais importé comme singleton.
- Aucun `Math.random()`, aucun `Date.now()` ni `new Date()` dans `/engine`. La
  date est calculée dans `/lib/jour.ts` et passée en argument.
- Aucun `localeCompare` : son résultat dépend de la locale de l'appareil.

Ces cinq règles sont vérifiées automatiquement par le test — pas seulement
écrites ici.

### Pourquoi cette contrainte

En Phase 2, le serveur devra rejouer une partie à partir de la seed et de la
liste des actions du joueur, pour valider un score avant de le publier au
classement. `rejouerRun(seed, actions)` fait déjà exactement cela, et le store
ne persiste rien d'autre que ces actions : un rechargement de page rejoue la
run depuis le début. Si le moteur était mélangé à l'interface, cette validation
serait impossible.

## Le test de déterminisme

`src/engine/determinisme.test.ts` est le garde-fou du projet. Il :

1. génère une run avec la seed `2026-01-01`, joue une liste d'actions codée en
   dur qui traverse tous les mécanismes (draft, combats, élites, autel,
   marchand, échange, recrutement, boss) et produit les 7 journaux ;
2. recommence à l'identique ;
3. vérifie que les deux traces sont **strictement égales** ;
4. vérifie que la structure de run ne dépend que de la seed ;
5. vérifie les interdits d'architecture ci-dessus, en scannant le code source.

S'il casse, plus rien n'est fiable.

## Choix de conception non dictés par le brief

Le brief laissait quelques zones ouvertes. Les décisions prises :

- **Une âme tombée n'est pas perdue.** Après un combat gagné, elle repart à
  1 PV — consigné dans le journal. Sans cela, l'attrition vidait l'équipe et la
  run s'arrêtait par épuisement plutôt que par défaite.
- **Égalités de ciblage.** Le brief impose le PRNG pour l'ordre du tour
  uniquement. Le ciblage départage par des règles explicites et stables
  (colonne, ligne, puis uid), jamais par l'ordre du tableau.
- **L'Aiguilleur** ignore le Porte-Deuil et la Sourde. La Peau de suie, qui est
  une réserve d'absorption et non une réduction, s'applique quand même.
- **Les ennemis sont des échos affaiblis** (`ECHO_PV`, `ECHO_ATK` dans
  `run.ts`). À effectifs et statistiques égaux, l'équipe perdait toujours :
  elle arrive entamée des paliers précédents, les échos sont neufs.
- **Noms d'ennemis distincts** (`Écho · Marcheur`). Ils sont tirés des mêmes 12
  âmes ; sans préfixe, le journal affichait « Le Marcheur Gris frappe Le
  Marcheur Gris ».
- **Offres dépendantes des choix.** Autels et recrutements tirent dans un ordre
  mélangé figé par la seed, puis retiennent les premières entrées encore
  disponibles. L'offre reste déterministe tout en tenant compte de ce que le
  joueur possède déjà.

## Équilibrage

Réglé au banc d'essai sur 120 seeds et quatre stratégies automatiques. Les
constantes vivent en haut de `src/engine/run.ts` (`ECHO_PV`, `ECHO_ATK`,
`CROISSANCE_PV`, `CROISSANCE_ATK`, `EFFECTIFS`).

État actuel : les paliers 1, 2 et 5 passent presque toujours, la première élite
(palier 6) est le premier vrai mur, et 10 à 33 % des runs atteignent le boss
selon la stratégie. Un joueur humain, qui place réellement ses âmes, fera mieux.

**Point de réglage connu** : le soin du marchand (40 % des PV max) domine
nettement les bénédictions de l'autel. À revoir avec des données de vraies
parties, pas au banc d'essai.

## Hors Phase 0

Comptes, base de données, routes API, Stripe, Mode Libre, classement en ligne,
son et écran de tutoriel ne sont pas construits — et rien ne les empêche.
