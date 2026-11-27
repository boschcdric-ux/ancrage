# RAPPORT-01

Arrêt avant découpage : état partagé écrit depuis plusieurs fichiers.

Branche : non créée (arrêt avant modification).
Commits : aucun.
Garde-fous : non exécutés (aucune modification).

Variables `let` de `index.js` :
rootContainer, budgetModalPortal, config, expenses, savings, historyMonth,
historyFilterCat, expensePickCategory, onClick, onChange, onBlur, onKeyDown,
onSheetPointerDown, onSheetPointerUp, sheetDrag, onStorageSync, onOnboardingClick.

Conflits bloquants :
- `budgetModalPortal` : écrit dans `mountBudgetModalsToBody` (affichage) et `destroy` (index).
- `historyMonth` : écrit dans `syncHistory` (affichage) et `onChange`/`init` (index).
- `expensePickCategory` : écrit dans `syncExpensePicker` (affichage) et `onClick`/`init` (index).
- `config`, `expenses`, `savings` : réassignés dans `index` (`init`, `runShoppingImport`, suppression dépense) et mutés depuis `modales`/`index`.

Sans ajouter d'accesseurs ou changer les signatures, le découpage demandé est impossible sous les contraintes "aucune ligne inventée" et "déplacer tel quel".

Question : faut-il autoriser des fonctions d'accès ou une refonte de l'état ?
