# TÂCHE 02 — Remplacer les emojis d'interface par des icônes (phase 2)

Branche : `strata/icones` (depuis `refonte/socle`). Règles générales : `REGLES-STRATA.md`.

## But
Les emojis décoratifs de l'interface passent par `iconeDepuisEmoji(...)` (`src/core/icons.js`) : l'emoji devient une icône SVG sobre si elle existe dans la table, sinon l'emoji reste tel quel (aucun risque de trou). Zéro autre changement.

## Faire, un fichier à la fois (ordre ci-dessous), un commit par fichier
1. Ouvre le fichier. Pour chaque emoji **littéral ou variable d'emoji inséré dans du HTML** (chaîne en backticks affectée à `innerHTML`, ou renvoyée par une fonction de vue qui produit du HTML) :
   - littéral : `<span>🎯</span>` → `<span>${iconeDepuisEmoji('🎯')}</span>`
   - variable/champ : `${m.emoji}` → `${iconeDepuisEmoji(m.emoji)}`
2. Ajoute en haut du fichier, une fois : `import { iconeDepuisEmoji } from '<chemin relatif>/core/icons.js';` (s'il n'y est pas déjà).
3. Lance `npm run lint && npm run test:smoke && npm run test:unit && npm run build`, puis `node scripts/verifie-icones.mjs refonte/socle`. Les deux doivent être verts avant le commit.

## NE PAS toucher (laisser l'emoji)
- toute valeur écrite avec `textContent`, `placeholder`, `title`, `aria-label`, `alert`, `Notification`, `console` ;
- toute donnée stockée ou saisie par la personne (emoji de humeur choisi, emoji de catégorie personnalisée, `save(...)`) : on n'altère pas les données, seulement leur affichage dans le HTML ;
- les glyphes typographiques `✓ ✕ ✎ → ← ● ○` ;
- `src/core/icons.js`, `src/modules/settings/view.js`, `src/shell/navigation.js` (déjà faits), tous les `*.test.js`, `src/modules/budget/donnees.js` (données).
- Si un emoji est dans un `.textContent = ...` ou dans une chaîne qui n'est pas du HTML : ne rien faire, le noter dans le rapport.

## Fichiers (dans cet ordre, un commit chacun)
dashboard/view.js · dashboard/index.js (reste) · now/index.js · tasks/view.js · weather/index.js · shopping/view.js · recipes/view.js · recipes/index.js · habits/view.js · habits/index.js · planning-boulot/view.js · memo/view.js · memo/index.js · mood/index.js · journal/view.js · medications/index.js · breathing/index.js · calendar/view.js · focus/index.js · capture/view.js · core/module-help.js · budget/index.js · main.js

## Vérification
`node scripts/verifie-icones.mjs refonte/socle` doit répondre `OK` (il refuse toute ligne changée autrement que par emoji → `iconeDepuisEmoji`). Si tu dois changer autre chose pour qu'un fichier fonctionne : arrête-toi sur ce fichier, annule-le (`git checkout -- <fichier>`), note-le dans le rapport.

Rapport : `docs/refonte/RAPPORT-02.md` (25 lignes max) : fichiers faits, fichiers sautés + raison, sortie des garde-fous et du script collée telle quelle.
