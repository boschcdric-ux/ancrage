import { etat } from './etat.js';
import { renderCategorySettings, renderCategoryTotals, renderDistribution, renderExpenseCategoryPicker, renderFixedList, renderHero, renderHistoryList, renderHistoryToolbar, renderProjectsSection, renderSavingsBalance, renderSettings } from './view.js';
import { formatDateLongFr, monthLabelFr, nowMonth } from './donnees.js';
import { categoryTotalsForMonth, computeMonthSnapshot, monthsForSelect, realBudgetAmount } from './calculs.js';

export function qs(sel) {
  return etat.racine?.querySelector(sel) ?? etat.portail?.querySelector(sel) ?? null;
}

export function mountBudgetModalsToBody() {
  if (etat.portail || !etat.racine) return;
  const shell = etat.racine.querySelector('.budget');
  if (!shell) return;
  const modals = shell.querySelectorAll('.budget__modal');
  if (!modals.length) return;
  etat.portail = document.createElement('div');
  etat.portail.id = 'budget-modal-portal';
  etat.portail.className = 'budget-modal-portal';
  etat.portail.setAttribute('aria-hidden', 'true');
  modals.forEach((node) => etat.portail.appendChild(node));
  document.body.appendChild(etat.portail);
}

export function modalPointerRoot() {
  return etat.portail ?? etat.racine;
}

export function syncHero() {
  const el = qs('[data-budget-hero]');
  if (!el) return;
  const snap = computeMonthSnapshot(etat.config, etat.expenses);
  const periodSince = `Mois en cours depuis le ${formatDateLongFr(etat.config.currentPeriodStartDate)}`;
  el.innerHTML = renderHero({
    ...snap,
    monthLabel: monthLabelFr(nowMonth()),
    periodSinceLine: periodSince
  });
}

export function syncSettings() {
  const el = qs('[data-budget-settings]');
  if (!el) return;
  el.innerHTML = renderSettings(etat.config, realBudgetAmount(etat.config));
}

export function syncFixed() {
  const el = qs('[data-budget-fixed]');
  if (!el) return;
  el.innerHTML = renderFixedList(etat.config.fixedCharges);
}

export function syncCategoriesSettings() {
  const el = qs('[data-budget-categories]');
  if (!el) return;
  el.innerHTML = renderCategorySettings(etat.config.categories);
}

export function syncSavings() {
  const sumProj = etat.savings.projects.reduce((a, p) => a + (Number(p.current) || 0), 0);
  const balEl = qs('[data-budget-savings-balance]');
  if (balEl) balEl.innerHTML = renderSavingsBalance(etat.savings.totalBalance, sumProj);
  const distEl = qs('[data-budget-distribution]');
  if (distEl) distEl.innerHTML = renderDistribution(etat.savings.projects, etat.savings.totalBalance);
  const projEl = qs('[data-budget-projects]');
  if (projEl) projEl.innerHTML = renderProjectsSection(etat.savings.projects);
}

export function syncHistory() {
  const months = monthsForSelect();
  if (!months.includes(etat.historyMonth)) etat.historyMonth = months[0];

  const toolbar = qs('[data-budget-history-toolbar]');
  if (toolbar) {
    toolbar.innerHTML = renderHistoryToolbar(months, etat.historyMonth, etat.config.categories, etat.historyFilterCat);
  }

  let list = etat.expenses.filter((e) => e.month === etat.historyMonth);
  if (etat.historyFilterCat) list = list.filter((e) => e.category === etat.historyFilterCat);
  list = [...list].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });

  const totals = categoryTotalsForMonth(etat.expenses, etat.historyMonth);
  const totEl = qs('[data-budget-history-totals]');
  if (totEl) totEl.innerHTML = renderCategoryTotals(totals, etat.config.categories, etat.historyMonth);

  const listEl = qs('[data-budget-history-list]');
  if (listEl) listEl.innerHTML = renderHistoryList(list, etat.config.categories);
}

export function syncExpensePicker() {
  const el = qs('[data-budget-expense-categories]');
  if (!el) return;
  if (!etat.config.categories.some((c) => c.id === etat.expensePickCategory)) {
    etat.expensePickCategory = etat.config.categories[0]?.id || 'divers';
  }
  el.innerHTML = renderExpenseCategoryPicker(etat.config.categories, etat.expensePickCategory);
}

export function syncAll() {
  syncHero();
  syncSettings();
  syncFixed();
  syncCategoriesSettings();
  syncSavings();
  syncHistory();
}

export function openModal(name) {
  const map = {
    expense: '[data-budget-modal-expense]',
    fixed: '[data-budget-modal-fixed]',
    cat: '[data-budget-modal-cat]',
    verse: '[data-budget-modal-verse]',
    project: '[data-budget-modal-project]'
  };
  const sel = map[name];
  const m = sel ? qs(sel) : null;
  if (m instanceof HTMLElement) {
    m.hidden = false;
    m.setAttribute('aria-hidden', 'false');
    if (etat.portail) etat.portail.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
  }
}

export function closeModal(name) {
  const map = {
    expense: '[data-budget-modal-expense]',
    fixed: '[data-budget-modal-fixed]',
    cat: '[data-budget-modal-cat]',
    verse: '[data-budget-modal-verse]',
    project: '[data-budget-modal-project]'
  };
  const m = qs(map[name]);
  if (m instanceof HTMLElement) {
    m.hidden = true;
    m.setAttribute('aria-hidden', 'true');
  }
  const anyOpen = ['expense', 'fixed', 'cat', 'verse', 'project'].some((n) => {
    const el = qs(map[n]);
    return el instanceof HTMLElement && !el.hidden;
  });
  if (!anyOpen) {
    document.documentElement.style.overflow = '';
    if (etat.portail) etat.portail.setAttribute('aria-hidden', 'true');
  }
}

