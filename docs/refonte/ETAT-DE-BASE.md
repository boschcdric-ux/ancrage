# État de base — refonte d'Ancrage (27/11/2026, `main` = fe54409)

- Pile : JavaScript pur + Vite 5 (pas de React), PocketBase, PWA (vite-plugin-pwa).
- `npm run lint` : propre · `npm run test:smoke` : 20/20 modules, 4/4 shell · `npm run test:unit` : 22 tests · `npm run build` : OK.
- La métaphore de la mer n'est pas dans `main` (2 occurrences marines dans `src/`) : elle vit sur la branche `chantier/redesign`, gardée en archive.
- Thèmes de `main` : `src/style/themes.css` (4 thèmes qui ne changent que la couleur d'accent : default, ocean, forest, sunset) + `data-mode` clair/sombre. Variables `--color-*`.
- Thèmes du Design Vault : variables `--vault-*` et polices chargées depuis Google Fonts. À adapter (variables → `--color-*` ; polices auto-hébergées, Ancrage devant marcher hors ligne).
- Fichiers à découper : `budget/index.js` 1 333 l., puis `recipes`, `tasks`, `shopping`, `calendar` (28–41 Ko chacun).
