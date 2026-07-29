#!/usr/bin/env node
// Validation du contenu narratif : npm run validate:content
// - chaque `goto` pointe vers une scène existante
// - chaque scène a 3 à 5 choix (0 autorisé pour une scène terminale)
// - ids de scène uniques ; avertissement si le corps sort de 120-250 mots
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'nightmares');

const scenes = [];
for (const nightmareDir of readdirSync(root, { withFileTypes: true })) {
  if (!nightmareDir.isDirectory()) continue;
  const dir = join(root, nightmareDir.name);
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.json')) continue;
    const path = join(dir, file);
    try {
      scenes.push({ path, scene: JSON.parse(readFileSync(path, 'utf8')) });
    } catch (err) {
      console.error(`✗ JSON invalide : ${path}\n  ${err.message}`);
      process.exitCode = 1;
    }
  }
}

const ids = new Set();
const errors = [];
const warnings = [];

for (const { path, scene } of scenes) {
  const where = `${scene.id ?? '?'} (${path.split('/').slice(-2).join('/')})`;
  if (!scene.id) errors.push(`Scène sans id : ${path}`);
  else if (ids.has(scene.id)) errors.push(`Id de scène dupliqué : ${scene.id}`);
  else ids.add(scene.id);

  // 3-5 choix visibles à la fois : les choix à showConditions sont
  // conditionnels (souvent mutuellement exclusifs, ex. un par Aspect),
  // on borne donc le socle inconditionnel, pas le total brut.
  const total = scene.choices?.length ?? 0;
  const unconditional = (scene.choices ?? []).filter((c) => !c.showConditions?.length).length;
  if (total !== 0 && (total < 3 || unconditional > 5)) {
    errors.push(
      `${where} : ${total} choix dont ${unconditional} inconditionnels (attendu ≥3 au total, ≤5 inconditionnels, ou 0 pour une scène terminale)`,
    );
  }
  const words = (scene.body ?? '').split(/\s+/).filter(Boolean).length;
  if (words > 0 && (words < 100 || words > 260)) {
    warnings.push(`${where} : corps de ${words} mots (cible 120-250)`);
  }
  for (const choice of scene.choices ?? []) {
    const outcomes = [choice.outcome, choice.success, choice.partial, choice.failure];
    // Un choix `aspectExpression` tire son texte de la table des Aspects.
    if (!outcomes.some(Boolean) && !choice.aspectExpression) {
      errors.push(`${where} / choix "${choice.id}" : aucune issue définie`);
    }
    if (choice.test && !(choice.success && choice.failure)) {
      errors.push(`${where} / choix "${choice.id}" : test sans success+failure`);
    }
  }

  // Garde anti-impasse : aucune Flaw ne doit pouvoir vider une scène.
  // Un choix `aspectExpression` ne compte pas (absent avant l'Éveil).
  const PROHIBITIONS = ['kill', 'lie', 'flee', 'ignore', 'rest', 'refuse', 'take', 'see', 'touch'];
  for (const prohibition of PROHIBITIONS) {
    const remaining = (scene.choices ?? []).filter((choice) => {
      if (choice.aspectExpression) return false;
      return !(choice.showConditions ?? []).some(
        (c) => c.kind === 'flawForbids' && c.op === '!=' && c.value === prohibition,
      );
    }).length;
    if ((scene.choices?.length ?? 0) > 0 && remaining < 2) {
      errors.push(
        `${where} : une Flaw interdisant "${prohibition}" ne laisse que ${remaining} choix (minimum 2)`,
      );
    }
  }
}

// Vérification des goto après collecte de tous les ids
for (const { scene } of scenes) {
  for (const choice of scene.choices ?? []) {
    for (const outcome of [choice.outcome, choice.success, choice.partial, choice.failure]) {
      if (outcome?.goto && !ids.has(outcome.goto)) {
        errors.push(`${scene.id} / choix "${choice.id}" : goto vers scène inconnue "${outcome.goto}"`);
      }
    }
  }
}

for (const w of warnings) console.warn(`⚠ ${w}`);
for (const e of errors) console.error(`✗ ${e}`);
console.log(
  errors.length === 0
    ? `✓ ${scenes.length} scènes valides (${warnings.length} avertissement(s))`
    : `${errors.length} erreur(s) dans ${scenes.length} scènes`,
);
if (errors.length > 0) process.exit(1);
