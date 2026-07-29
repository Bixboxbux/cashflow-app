# Shadow Slave: Nightmare Awakening (titre de travail)

Jeu narratif à choix, mobile-first, dans l'univers des Cauchemars de
**Shadow Slave**.

> **Jeu de fan non officiel, gratuit et non commercial, sans lien avec
> l'auteur ou l'éditeur. Shadow Slave © Guiltythree. Aucune affiliation.**
> Œuvre transformative à but non lucratif ; tout contenu sera retiré à la
> demande de l'ayant droit.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Zustand (persist localStorage) pour l'état de partie
- Déploiement : Vercel (gratuit)

## Lancer en local

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000 (idéalement en mode mobile dans les
outils développeur du navigateur, ou depuis un téléphone sur le même
réseau).

## Contenu du jeu

- **24 Aspects** (`src/content/aspects.ts`) répartis en 7 familles, chacun
  avec ses abilities de palier et ses expressions propres.
- **18 Flaws** (`src/content/flaws.ts`) portant 9 interdits mécaniques
  (`kill`, `lie`, `flee`, `ignore`, `rest`, `refuse`, `take`, `see`,
  `touch`) que les scènes consultent — une Flaw ferme donc réellement des
  choix, partout.
- **16 scènes** pour le Premier Cauchemar, en hub-and-spoke.

Pour écrire du contenu sans coder : voir **[docs/ecrire-une-scene.md](docs/ecrire-une-scene.md)**.

```bash
npm run validate:content   # vérifie liens, choix, longueurs, impasses
```

## Structure (au fil des phases)

- `src/app/` — pages (accueil, jeu)
- `src/types/` — modèle de données du jeu (Phase 1)
- `src/engine/` — moteur : conditions, tests, effets, progression (Phases 1-4)
- `src/content/` — scènes des Cauchemars en JSON, Aspects, Flaws (Phases 3-5)

## Phases de développement

| Phase | Contenu | Statut |
| --- | --- | --- |
| 0 | Init projet, accueil sombre mobile-first | ✅ |
| 1 | Moteur + une scène jouable | ✅ |
| 2 | Tests chiffrés (d20) + conditions | ✅ |
| 3 | Création de perso + Éveil (Aspect/Flaw) | ✅ |
| 4 | Progression canon (Fragments, rangs, Memories) | ✅ |
| 5 | Premier Cauchemar complet (16 scènes), bilan, export/import | ✅ |
| 6 | Déploiement Vercel | ⏳ |
