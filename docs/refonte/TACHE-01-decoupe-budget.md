# TÂCHE 01 — Découper `src/modules/budget/index.js` (1 333 lignes) sans changer son comportement

Lis d'abord `docs/refonte/REGLES-STRATA.md`. Branche à créer : `strata/decoupe-budget`, depuis `refonte/socle`.

## But
`src/modules/budget/index.js` est trop gros pour être relu ou amélioré. On le découpe en fichiers par responsabilité. **Le comportement doit rester strictement identique** : on déplace du code, on ne le réécrit pas.

## Plan de découpage (à suivre, dans cet ordre, un commit par étape)
Fichiers à créer dans `src/modules/budget/` :
1. `donnees.js` — constantes, valeurs par défaut (`defaultCategories`, `defaultFixedCharges`, `defaultSavings`…), fonctions `normalize*`, lecture/écriture du stockage (`readConfig`, `persistConfig`, `readExpenses`, `persistExpenses`, `readSavings`, `persistSavings`…), migrations et import des courses (`importShoppingToBudget`…). Environ lignes 1–360.
2. `calculs.js` — fonctions pures de calcul : `realBudgetAmount`, `fixedTotalActive`, `variableSpentSincePeriodStart`, `computeMonthSnapshot`, `monthsForSelect`, `categoryTotalsForMonth`, `nextSavingsProject`, et les petits utilitaires de format/date purs dont elles dépendent (`round2`, `parseDecimal`, `nowMonth`, `todayISO`, `monthLabelFr`…). Environ lignes 361–443 plus les utilitaires.
3. `affichage.js` — montage des modales dans `body` et fonctions `sync*` qui mettent l'écran à jour (`syncHero`, `syncSettings`, `syncFixed`, `syncHistory`, `syncAll`, `openModal`, `closeModal`…). Environ lignes 444–609.
4. `modales.js` — ouverture/enregistrement/suppression des modales (`openExpenseModal`, `saveExpenseFromModal`, `openFixedModal`, `saveFixedModal`, `openCatModal`, `openVerseModal`, `openProjectModal`, `exportHistoryJson`…). Environ lignes 610–1000.
5. `index.js` — ne garde que ce qui relie le tout : l'objet `budget` (`init`, `destroy`, `getDashboardWidget`), le câblage des écouteurs d'événements, et `export default budget;`.

Ces bornes sont indicatives : respecte les frontières **logiques** (fonction entière, jamais coupée).

## Points de vigilance (les erreurs classiques de ce type de découpage)
- **État partagé.** Avant de déplacer quoi que ce soit, liste les variables de module modifiables (`let …`) de `index.js`. Chacune doit rester dans UN seul fichier, accessible aux autres par des fonctions exportées (lecture/écriture), pas par copie. Si une même variable est écrite depuis deux fichiers, ARRÊTE-TOI et signale-le dans le rapport.
- **Imports circulaires.** Sens autorisé : `index → modales → affichage → calculs → donnees`. Un fichier ne doit jamais importer vers la gauche. Si tu ne peux pas respecter ce sens pour une fonction, ARRÊTE-TOI et signale-le.
- **`view.js` et `style.css` ne bougent pas.** `index.js` continue d'importer `./style.css`.
- **Export public inchangé** : `import budget from './modules/budget/index.js'` doit marcher partout où il est utilisé aujourd'hui. Ne modifie aucun autre module.
- Déplace le code **tel quel** : mêmes noms, mêmes commentaires, même ordre à l'intérieur d'une fonction.

## Vérification obligatoire (à coller dans le rapport)
1. `node scripts/verifie-decoupe.mjs main:src/modules/budget/index.js src/modules/budget/donnees.js src/modules/budget/calculs.js src/modules/budget/affichage.js src/modules/budget/modales.js src/modules/budget/index.js` doit afficher **« OK : aucune ligne perdue, aucune ligne inventée. »** (Il compare chaque ligne de code d'origine aux nouveaux fichiers ; seuls les `import`/`export` peuvent être nouveaux.)
2. `npm run lint`, `npm run test:smoke` (20/20 + 4/4), `npm run test:unit` (22), `npm run build` : tous verts.
3. `wc -l src/modules/budget/*.js` : aucun fichier au-dessus de 450 lignes ; si c'est impossible sans casser une fonction, dis-le.

## Hors périmètre
Tout le reste. En particulier : ne corrige aucun bug que tu croiserais, ne touche pas à l'interface, aux styles, aux textes, ni aux autres modules.
