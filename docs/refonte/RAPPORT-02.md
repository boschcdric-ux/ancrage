# RAPPORT-02 — Tâche 02 : emojis → iconeDepuisEmoji

Branche `strata/icones` · 2026-11-27 · exécuté par Strata (qwen3.8-flash-next-iq3_s) piloté par Hermes.

## Fichiers convertis (3)
- `src/modules/dashboard/view.js`
- `src/modules/dashboard/index.js`
- `src/modules/tasks/view.js`
- `now/index.js` : rétabli (chaînes en guillemets simples, non HTML — hors périmètre)
- `recipes/view.js` + `recipes/index.js` : intacts (décision Cédric : garder les emojis repas)

## Non traités (18)
weather, shopping, habits×2, planning-boulot, memo×2, mood, journal, medications, breathing, calendar, focus, capture, module-help, budget, main → à reprendre par script Claude.

## Cause des 8 h perdues
1. Le pilote ne re-vérifiait pas `verifie-icones.mjs` **après** le commit → diff cumulé resté rouge.
2. `tasks/view.js` : 2 chaînes single-quote converties en backticks par le modèle (le script rejette tout changement de guillemets) → 13 fichiers suivants ont fait 3 rounds de correction inutiles puis ont été annulés.
3. Rythme : ~13 min/fichier (Qwen 3.8 sur 4080, ~55 jetons/s, sérial, 5 garde-fous/fichier).
Corrigé : 2 lignes restaurées (commit `0abe08a`) + vérif post-commit ajoutée au pilote.

## Leçon
Pour un remplacement purement mécanique, un script de transformation écrit par Claude est préférable à Strata : déterministe, ~20× plus rapide, zéro drift de markup. Strata est réservé aux tâches de jugement.
