import './style.css';
import { save, load } from '../../core/storage.js';
import { createBudgetShell, renderBudgetOnboarding, renderDashboardWidget } from './view.js';

import { CONFIG_KEY, ONBOARDED_KEY, SAVINGS_KEY, nowMonth, todayISO, normalizePeriodStartDate, round2, parseDecimal, readConfig, persistConfig, readExpenses, persistExpenses, readSavings, persistSavings, hasPersistedBudgetConfig, isBudgetOnboarded, migrateBudgetOnboardingFlag, importShoppingToBudget } from './donnees.js';
import { computeMonthSnapshot, nextSavingsProject } from './calculs.js';

import { etat } from './etat.js';
import { closeModal, modalPointerRoot, mountBudgetModalsToBody, qs, syncAll, syncExpensePicker, syncHero, syncHistory, syncSavings, syncSettings } from './rendu.js';
import { deleteCatModal, deleteFixedModal, deleteProjectModal, exportHistoryJson, openCatModal, openExpenseModal, openFixedModal, openProjectModal, openVerseModal, runShoppingImport, saveCatModal, saveExpenseFromModal, saveFixedModal, saveProjectModal, saveVerseModal } from './modales.js';

let onClick = null;
let onChange = null;
let onBlur = null;
let onKeyDown = null;
let onSheetPointerDown = null;
let onSheetPointerUp = null;
let onStorageSync = null;
let onOnboardingClick = null;

function unbindOnboardingEvents() {
  if (etat.racine && onOnboardingClick) {
    etat.racine.removeEventListener('click', onOnboardingClick);
  }
  onOnboardingClick = null;
}

function finishBudgetOnboarding(skip) {
  if (!etat.racine) return;
  let monthly = 0;
  let savingsGoal = 0;
  if (!skip) {
    const mIn = etat.racine.querySelector('[data-budget-onboard-monthly]');
    const sIn = etat.racine.querySelector('[data-budget-onboard-savings]');
    monthly = mIn instanceof HTMLInputElement ? parseDecimal(mIn.value) ?? 0 : 0;
    savingsGoal = sIn instanceof HTMLInputElement ? parseDecimal(sIn.value) ?? 0 : 0;
  }
  unbindOnboardingEvents();
  etat.config.monthlyBudget = round2(monthly);
  etat.config.savingsGoal = round2(savingsGoal);
  persistConfig(etat.config);
  if (load(SAVINGS_KEY, null) == null) persistSavings(etat.savings);
  save(ONBOARDED_KEY, true);

  etat.racine.innerHTML = createBudgetShell();
  mountBudgetModalsToBody();
  bindEvents();
  syncAll();
  syncExpensePicker();
}

function bindOnboardingEvents() {
  if (!etat.racine) return;
  onOnboardingClick = (event) => {
    const t = event.target;
    if (!(t instanceof Element)) return;
    if (t.closest('[data-budget-onboard-start]')) {
      finishBudgetOnboarding(false);
      return;
    }
    if (t.closest('[data-budget-onboard-skip]')) {
      finishBudgetOnboarding(true);
    }
  };
  etat.racine.addEventListener('click', onOnboardingClick);
}

function bindEvents() {
  if (!etat.racine) return;

  onClick = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const dismiss = target.closest('[data-budget-dismiss]');
    if (dismiss instanceof HTMLElement) {
      closeModal(dismiss.dataset.budgetDismiss || '');
      return;
    }

    if (target.closest('[data-budget-open-expense]')) {
      openExpenseModal();
      return;
    }

    if (target.closest('[data-budget-save-expense]')) {
      saveExpenseFromModal();
      return;
    }

    if (target.closest('[data-budget-fixed-add]')) {
      openFixedModal(null);
      return;
    }

    const fe = target.closest('[data-budget-fixed-edit]');
    if (fe instanceof HTMLElement && fe.dataset.budgetFixedEdit) {
      openFixedModal(fe.dataset.budgetFixedEdit);
      return;
    }

    if (target.closest('[data-budget-save-fixed]')) {
      saveFixedModal();
      return;
    }

    if (target.closest('[data-budget-fixed-delete]')) {
      deleteFixedModal();
      return;
    }

    if (target.closest('[data-budget-cat-add]')) {
      openCatModal(null);
      return;
    }

    const ce = target.closest('[data-budget-cat-edit]');
    if (ce instanceof HTMLElement && ce.dataset.budgetCatEdit) {
      openCatModal(ce.dataset.budgetCatEdit);
      return;
    }

    if (target.closest('[data-budget-save-cat]')) {
      saveCatModal();
      return;
    }

    if (target.closest('[data-budget-cat-delete]')) {
      deleteCatModal();
      return;
    }

    const pick = target.closest('[data-budget-pick-cat]');
    if (pick instanceof HTMLElement && pick.dataset.budgetPickCat) {
      etat.expensePickCategory = pick.dataset.budgetPickCat;
      syncExpensePicker();
      return;
    }

    const vo = target.closest('[data-budget-open-verse]');
    if (vo instanceof HTMLElement && vo.dataset.budgetOpenVerse) {
      openVerseModal(vo.dataset.budgetOpenVerse);
      return;
    }

    if (target.closest('[data-budget-save-verse]')) {
      saveVerseModal();
      return;
    }

    if (target.closest('[data-budget-project-add]')) {
      openProjectModal(null);
      return;
    }

    const pe = target.closest('[data-budget-project-edit]');
    if (pe instanceof HTMLElement && pe.dataset.budgetProjectEdit) {
      openProjectModal(pe.dataset.budgetProjectEdit);
      return;
    }

    if (target.closest('[data-budget-save-project]')) {
      saveProjectModal();
      return;
    }

    if (target.closest('[data-budget-project-delete]')) {
      deleteProjectModal();
      return;
    }

    if (target.closest('[data-budget-export]')) {
      exportHistoryJson();
      return;
    }

    if (target.closest('[data-budget-new-month]')) {
      const ok = window.confirm(
        'Démarrer un nouveau mois ?\n\nLes dépenses du mois en cours seront archivées.'
      );
      if (!ok) return;
      etat.config.currentPeriodStartDate = todayISO();
      persistConfig(etat.config);
      syncAll();
      return;
    }

    const del = target.closest('[data-budget-del-expense]');
    if (del instanceof HTMLElement && del.dataset.budgetDelExpense) {
      const id = del.dataset.budgetDelExpense;
      etat.expenses = etat.expenses.filter((e) => e.id !== id);
      persistExpenses(etat.expenses);
      syncAll();
      return;
    }
  };

  onChange = (event) => {
    const t = event.target;
    if (!(t instanceof HTMLInputElement) && !(t instanceof HTMLSelectElement)) return;

    if (t.matches('[data-budget-config-monthly]')) {
      const n = parseDecimal(t.value);
      if (n != null) {
        etat.config.monthlyBudget = n;
        persistConfig(etat.config);
        syncHero();
        syncSettings();
      }
      return;
    }

    if (t.matches('[data-budget-config-savings]')) {
      const n = parseDecimal(t.value);
      if (n != null) {
        etat.config.savingsGoal = n;
        persistConfig(etat.config);
        syncHero();
        syncSettings();
      }
      return;
    }

    if (t.matches('[data-budget-history-month]')) {
      etat.historyMonth = t.value || nowMonth();
      syncHistory();
      return;
    }

    if (t.matches('[data-budget-history-filter]')) {
      etat.historyFilterCat = t.value;
      syncHistory();
      return;
    }
  };

  onBlur = (event) => {
    const t = event.target;
    if (!(t instanceof HTMLInputElement)) return;
    if (!t.matches('[data-budget-total-balance]')) return;
    const n = parseDecimal(t.value);
    if (n != null) {
      etat.savings.totalBalance = n;
      persistSavings(etat.savings);
      syncSavings();
    }
  };

  onKeyDown = (event) => {
    if (event.key !== 'Escape') return;
    const modalMap = {
      expense: '[data-budget-modal-expense]',
      fixed: '[data-budget-modal-fixed]',
      cat: '[data-budget-modal-cat]',
      verse: '[data-budget-modal-verse]',
      project: '[data-budget-modal-project]'
    };
    for (const name of ['expense', 'fixed', 'cat', 'verse', 'project']) {
      const m = qs(modalMap[name]);
      if (m instanceof HTMLElement && !m.hidden) {
        event.preventDefault();
        closeModal(name);
        break;
      }
    }
  };

  onSheetPointerDown = (event) => {
    const btn = event.target.closest('[data-budget-sheet-handle]');
    const ptrRoot = modalPointerRoot();
    if (!(btn instanceof HTMLElement) || !ptrRoot?.contains(btn)) return;
    etat.sheetDrag = { startY: event.clientY, pointerId: event.pointerId, el: btn };
    try {
      btn.setPointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  };

  onSheetPointerUp = (event) => {
    if (!etat.sheetDrag || event.pointerId !== etat.sheetDrag.pointerId) return;
    const dy = event.clientY - etat.sheetDrag.startY;
    const modal = etat.sheetDrag.el.closest('[data-budget-modal]');
    const name = modal?.dataset.budgetModalName;
    if (typeof name === 'string' && dy > 100) closeModal(name);
    try {
      etat.sheetDrag.el.releasePointerCapture(etat.sheetDrag.pointerId);
    } catch {
      /* ignore */
    }
    etat.sheetDrag = null;
  };

  etat.racine.addEventListener('click', onClick);
  if (etat.portail) {
    etat.portail.addEventListener('click', onClick);
  }
  etat.racine.addEventListener('change', onChange);
  etat.racine.addEventListener('focusout', onBlur, true);
  const ptrRoot = modalPointerRoot();
  if (ptrRoot) {
    ptrRoot.addEventListener('pointerdown', onSheetPointerDown, true);
    ptrRoot.addEventListener('pointerup', onSheetPointerUp, true);
    ptrRoot.addEventListener('pointercancel', onSheetPointerUp, true);
  }
  document.addEventListener('keydown', onKeyDown);

  onStorageSync = () => runShoppingImport();
  window.addEventListener('adhd-storage-sync', onStorageSync);
}

function unbindEvents() {
  unbindOnboardingEvents();
  const ptrRoot = etat.portail ?? etat.racine;
  if (!etat.racine && !ptrRoot) return;
  if (etat.racine && onClick) etat.racine.removeEventListener('click', onClick);
  if (etat.portail && onClick) etat.portail.removeEventListener('click', onClick);
  if (etat.racine && onChange) etat.racine.removeEventListener('change', onChange);
  if (etat.racine && onBlur) etat.racine.removeEventListener('focusout', onBlur, true);
  if (onSheetPointerDown && ptrRoot) ptrRoot.removeEventListener('pointerdown', onSheetPointerDown, true);
  if (onSheetPointerUp && ptrRoot) {
    ptrRoot.removeEventListener('pointerup', onSheetPointerUp, true);
    ptrRoot.removeEventListener('pointercancel', onSheetPointerUp, true);
  }
  if (onKeyDown) document.removeEventListener('keydown', onKeyDown);
  if (onStorageSync) window.removeEventListener('adhd-storage-sync', onStorageSync);
  onClick = null;
  onChange = null;
  onBlur = null;
  onKeyDown = null;
  onSheetPointerDown = null;
  onSheetPointerUp = null;
  etat.sheetDrag = null;
  onStorageSync = null;
}

const budget = {
  id: 'budget',
  label: 'Budget',
  icon: '💶',

  init(container) {
    etat.racine = container;
    migrateBudgetOnboardingFlag();
    const needsOnboarding = !isBudgetOnboarded() && !hasPersistedBudgetConfig();

    etat.config = readConfig();
    etat.expenses = readExpenses();
    etat.savings = readSavings();
    etat.expenses = importShoppingToBudget(etat.expenses);
    etat.historyMonth = nowMonth();
    etat.historyFilterCat = '';
    etat.expensePickCategory = etat.config.categories[0]?.id || 'divers';

    const rawCfg = load(CONFIG_KEY, null);
    if (!needsOnboarding) {
      if (rawCfg == null) persistConfig(etat.config);
      else if (typeof rawCfg === 'object' && !normalizePeriodStartDate(rawCfg.currentPeriodStartDate)) {
        persistConfig(etat.config);
      }
      if (load(SAVINGS_KEY, null) == null) persistSavings(etat.savings);
    }

    if (needsOnboarding) {
      etat.racine.innerHTML = renderBudgetOnboarding();
      bindOnboardingEvents();
      return;
    }

    etat.racine.innerHTML = createBudgetShell();
    mountBudgetModalsToBody();
    bindEvents();
    syncAll();
    syncExpensePicker();
  },

  destroy() {
    unbindEvents();
    document.documentElement.style.overflow = '';
    if (etat.portail?.isConnected) {
      etat.portail.remove();
    }
    etat.portail = null;
    etat.racine = null;
  },

  getDashboardWidget() {
    const cfg = readConfig();
    const ex = readExpenses();
    const sav = readSavings();
    const snap = computeMonthSnapshot(cfg, ex);
    const next = nextSavingsProject(sav);
    return renderDashboardWidget({
      remaining: snap.remaining,
      barPct: snap.barPct,
      tone: snap.tone,
      projectLabel: next.label,
      projectPct: next.pct
    });
  }
};

export default budget;

