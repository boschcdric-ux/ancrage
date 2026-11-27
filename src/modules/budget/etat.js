/**
 * État partagé du module Budget (un seul objet, importé par rendu.js, modales.js et index.js).
 * Les champs reprennent exactement les variables de module d'origine.
 */
import { readConfig, readExpenses, readSavings, nowMonth } from './donnees.js';

export const etat = {
  /** @type {HTMLElement | null} */
  racine: null,
  /** Modales attachées à `body` pour éviter découpage iOS (fixed dans main / flex). */
  portail: null,
  config: readConfig(),
  expenses: readExpenses(),
  savings: readSavings(),
  historyMonth: nowMonth(),
  historyFilterCat: '',
  expensePickCategory: 'divers',
  /** @type {{ startY: number, pointerId: number, el: HTMLElement } | null} */
  sheetDrag: null
};
