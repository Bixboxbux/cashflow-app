# Comment écrire une scène

Pas besoin de savoir coder. Une scène = un fichier JSON dans
`src/content/nightmares/<cauchemar>/`, plus une ligne dans le `index.ts`
du même dossier.

Après chaque ajout, lance :

```bash
npm run validate:content
```

Le script refuse les erreurs classiques (lien cassé, scène sans issue,
choix trop peu nombreux, impasse causée par une Flaw).

---

## Le gabarit

```jsonc
{
  "id": "n1_ma_scene",              // unique dans tout le jeu
  "nightmare": "Le Rivage Oublié",  // nom du chapitre, affiché en haut
  "title": "Titre court",
  "body": "120 à 250 mots de prose. Pas de pavé de lore : on montre, on ne
           récite pas. Le monde est indifférent au héros.",
  "choices": [ /* 3 à 5 choix, voir ci-dessous */ ]
}
```

Une scène avec `"choices": []` est **terminale** : le jeu affiche le bilan
de fin de Cauchemar à la place.

## Un choix simple (sans jet de dé)

```jsonc
{
  "id": "fouiller_la_greve",
  "label": "Fouiller la grève pour une arme",   // texte du bouton, court
  "outcome": {
    "text": "Entre deux rochers, une tige de fer rouillée.",
    "effects": { "setFlag": { "has_improvised_weapon": true } },
    "goto": "n1_choice_hub"                      // scène suivante
  }
}
```

## Un choix avec test chiffré

Le moteur lance un d20 et ajoute la stat : `roll + stat >= difficulty`
→ réussite ; au-dessus de `difficulty - partialMargin` → réussite
partielle ; sinon échec. **Un échec ne bloque jamais** : il envoie
l'histoire ailleurs.

```jsonc
{
  "id": "escalader",
  "label": "Escalader la falaise",
  "test": { "stat": "finesse", "difficulty": 13, "partialMargin": 4 },
  "success": { "text": "…", "effects": { "stat": { "finesse": 1 } }, "goto": "n1_cliff_top" },
  "partial": { "text": "…", "effects": { "stat": { "vigor": -1 } },  "goto": "n1_cliff_top" },
  "failure": { "text": "…", "effects": { "stat": { "vigor": -1 } },  "goto": "n1_flee_or_fight" }
}
```

Stats disponibles : `vigor` (corps), `finesse` (agilité), `wits` (ruse),
`resolve` (volonté).

## Effets possibles

| Effet | Exemple | Ce que ça fait |
| --- | --- | --- |
| `stat` | `{ "wits": 1 }` | modifie une stat (gain une seule fois par partie) |
| `setFlag` | `{ "a_vu_la_tour": true }` | mémorise un fait, réutilisable partout |
| `killCreature` | `{ "rank": "Awakened", "fragments": 40 }` | Fragments **seulement** si le rang de la créature ≥ rang d'âme du joueur |
| `aspectMastery` | `10` | fait progresser la maîtrise de l'Aspect (0-100) |
| `addMemory` | voir `engine/loot.ts` | donne un objet Memory |
| `awaken` | `true` | déclenche l'Éveil (Aspect + Flaw) |

⚠️ Les **gains** (stats positives, maîtrise) ne sont accordés qu'une fois
par choix et par partie : impossible de « farmer » en bouclant. Les
**pertes** s'appliquent à chaque passage.

## Conditionner un choix

- `showConditions` : si ce n'est pas rempli, le choix **n'apparaît pas**.
- `enableConditions` : le choix apparaît **grisé** (le joueur voit ce qui
  lui manque — utile pour faire sentir une Flaw).

```jsonc
"showConditions":   [{ "kind": "flawForbids", "op": "!=", "value": "kill" }],
"enableConditions": [{ "kind": "flag", "key": "has_improvised_weapon", "op": "==", "value": true }]
```

### Types de conditions

| `kind` | Exemple | Sens |
| --- | --- | --- |
| `stat` | `key: "wits", op: ">=", value: 4` | seuil de statistique |
| `flag` | `key: "a_vu_la_tour", op: "==", value: true` | fait mémorisé |
| `flawForbids` | `op: "!=", value: "kill"` | la Flaw **n'interdit pas** de tuer |
| `aspect` | `key: "id", op: "==", value: "shadow"` | un Aspect précis |
| `aspectCategory` | `op: "==", value: "furtivite"` | une **famille** d'Aspects |
| `mastery` | `op: ">=", value: 30` | maîtrise de l'Aspect |
| `fragments` | `op: ">=", value: 500` | saturation du noyau |
| `hasMemory` | `value: "mirror_shard_ring"` | possède cet objet |

### Les interdits de Flaw (le plus important)

Gate toujours sur l'**interdit**, jamais sur l'identité d'une Flaw :
ainsi une nouvelle Flaw fonctionne partout, immédiatement.

`kill` (tuer) · `lie` (mentir) · `flee` (fuir) · `ignore` (passer son
chemin) · `rest` (se reposer) · `refuse` (décliner) · `take` (prendre) ·
`see` (se fier à ses yeux) · `touch` (toucher la matière du Cauchemar)

Règle de sécurité vérifiée par le validateur : chaque scène doit garder
**au moins 2 choix** quel que soit l'interdit du joueur.

## Donner un moment à chaque Aspect

Une seule entrée suffit pour que **tous** les Aspects du jeu aient un
texte propre :

```jsonc
{
  "id": "expression_aspect",
  "label": "Laisser ton Aspect agir",   // remplacé automatiquement
  "aspectExpression": "night",           // "night" ou "awakening"
  "outcome": { "text": "", "effects": { "aspectMastery": 15 }, "goto": "n1_end_demo" }
}
```

Le libellé et le texte viennent de `src/content/aspects.ts`
(champs `nightUse` et `awakeningAnswer` de chaque Aspect).

## Les six règles d'or

1. **3 à 5 choix**, psychologiquement distincts : prudence, audace, ruse,
   conviction, repli. Jamais deux fois « oui / non ».
2. **Chaque choix change au moins le texte.** Deux choix qui mènent à la
   même scène doivent raconter deux choses différentes.
3. **L'échec fait avancer l'histoire**, il ne bloque pas.
4. **Révélations lentes.** Les mystères restent des mystères.
5. **La Flaw doit se sentir** — au moins un choix fermé ou forcé par scène
   importante.
6. **Hub et retours** : préfère varier le texte selon les flags plutôt que
   dupliquer des scènes entières.

## Ajouter un Aspect ou une Flaw

- Aspects : `src/content/aspects.ts` — copie une entrée existante
  (`descriptor`, `category`, `abilities` par palier de rang,
  `awakeningAnswer`, `nightUse`, `weight` = fréquence du tirage).
- Flaws : `src/content/flaws.ts` — le champ `forbids` est ce qui la rend
  réelle ; `severity` (1-3) augmente le potentiel de l'Aspect associé.
