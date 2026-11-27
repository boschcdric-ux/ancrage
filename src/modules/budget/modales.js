import { etat } from './etat.js';
import { generateUUID } from '../../core/storage.js';
import { formatMoneyEUR } from './view.js';
import { importShoppingToBudget, normalizeFixedCharge, normalizeProject, parseDecimal, persistConfig, persistExpenses, persistSavings, readExpenses, round2, slugId, todayISO } from './donnees.js';
import { closeModal, openModal, qs, syncAll, syncExpensePicker } from './rendu.js';

export function openExpenseModal() {
  syncExpensePicker();
  const amt = qs('[data-budget-expense-amount]');
  const desc = qs('[data-budget-expense-desc]');
  if (desc instanceof HTMLInputElement) desc.value = '';
  if (amt instanceof HTMLInputElement) {
    amt.value = '';
  }
  openModal('expense');
  queueMicrotask(() => {
    const input = qs('[data-budget-expense-amount]');
    if (input instanceof HTMLInputElement) {
      input.focus();
    }
  });
}

export function saveExpenseFromModal() {
  const amtIn = qs('[data-budget-expense-amount]');
  const descIn = qs('[data-budget-expense-desc]');
  const amount = amtIn instanceof HTMLInputElement ? parseDecimal(amtIn.value) : null;
  if (amount == null || amount <= 0) {
    amtIn?.classList.remove('animate-shake');
    requestAnimationFrame(() => amtIn?.classList.add('animate-shake'));
    return;
  }
  const description = descIn instanceof HTMLInputElement ? descIn.value.trim() : '';
  const date = todayISO();
  const month = date.slice(0, 7);
  etat.expenses.push({
    id: generateUUID(),
    amount,
    category: etat.expensePickCategory,
    description,
    date,
    month,
    source: 'manual',
    createdAt: Date.now()
  });
  persistExpenses(etat.expenses);
  closeModal('expense');
  syncAll();
}

export function openFixedModal(id = null) {
  const heading = qs('[data-budget-fixed-modal-heading]');
  const idIn = qs('[data-budget-fixed-edit-id]');
  const nameIn = qs('[data-budget-fixed-name]');
  const amtIn = qs('[data-budget-fixed-amount]');
  const catIn = qs('[data-budget-fixed-category]');
  const iconIn = qs('[data-budget-fixed-icon]');
  const actIn = qs('[data-budget-fixed-active]');
  const delBtn = qs('[data-budget-fixed-delete]');

  if (id) {
    const c = etat.config.fixedCharges.find((x) => x.id === id);
    if (!c) return;
    if (heading) heading.textContent = 'Modifier la charge';
    if (idIn instanceof HTMLInputElement) idIn.value = id;
    if (nameIn instanceof HTMLInputElement) nameIn.value = c.name;
    if (amtIn instanceof HTMLInputElement) amtIn.value = String(c.amount);
    if (catIn instanceof HTMLInputElement) catIn.value = c.category;
    if (iconIn instanceof HTMLInputElement) iconIn.value = c.icon;
    if (actIn instanceof HTMLInputElement) actIn.checked = c.active;
    if (delBtn instanceof HTMLButtonElement) delBtn.hidden = false;
  } else {
    if (heading) heading.textContent = 'Nouvelle charge fixe';
    if (idIn instanceof HTMLInputElement) idIn.value = '';
    if (nameIn instanceof HTMLInputElement) nameIn.value = '';
    if (amtIn instanceof HTMLInputElement) amtIn.value = '';
    if (catIn instanceof HTMLInputElement) catIn.value = '';
    if (iconIn instanceof HTMLInputElement) iconIn.value = '📌';
    if (actIn instanceof HTMLInputElement) actIn.checked = true;
    if (delBtn instanceof HTMLButtonElement) delBtn.hidden = true;
  }
  openModal('fixed');
}

export function saveFixedModal() {
  const idIn = qs('[data-budget-fixed-edit-id]');
  const nameIn = qs('[data-budget-fixed-name]');
  const amtIn = qs('[data-budget-fixed-amount]');
  const catIn = qs('[data-budget-fixed-category]');
  const iconIn = qs('[data-budget-fixed-icon]');
  const actIn = qs('[data-budget-fixed-active]');
  const name = nameIn instanceof HTMLInputElement ? nameIn.value.trim() : '';
  const amount = amtIn instanceof HTMLInputElement ? parseDecimal(amtIn.value) : 0;
  if (!name) {
    nameIn?.classList.remove('animate-shake');
    requestAnimationFrame(() => nameIn?.classList.add('animate-shake'));
    return;
  }
  const editId = idIn instanceof HTMLInputElement ? idIn.value.trim() : '';
  const charge = {
    id: editId || generateUUID(),
    name,
    amount: amount ?? 0,
    category: catIn instanceof HTMLInputElement ? catIn.value.trim() || 'divers' : 'divers',
    icon: iconIn instanceof HTMLInputElement ? iconIn.value.trim().slice(0, 4) || '📌' : '📌',
    active: actIn instanceof HTMLInputElement ? actIn.checked : true,
    createdAt: Date.now()
  };
  if (editId) {
    const idx = etat.config.fixedCharges.findIndex((x) => x.id === editId);
    if (idx >= 0) {
      charge.createdAt = etat.config.fixedCharges[idx].createdAt;
      etat.config.fixedCharges[idx] = normalizeFixedCharge(charge);
    }
  } else {
    etat.config.fixedCharges.push(normalizeFixedCharge(charge));
  }
  persistConfig(etat.config);
  closeModal('fixed');
  syncAll();
}

export function deleteFixedModal() {
  const idIn = qs('[data-budget-fixed-edit-id]');
  const editId = idIn instanceof HTMLInputElement ? idIn.value.trim() : '';
  if (!editId) return;
  etat.config.fixedCharges = etat.config.fixedCharges.filter((x) => x.id !== editId);
  persistConfig(etat.config);
  closeModal('fixed');
  syncAll();
}

export function openCatModal(id = null) {
  const heading = qs('[data-budget-cat-modal-heading]');
  const idIn = qs('[data-budget-cat-edit-id]');
  const emoIn = qs('[data-budget-cat-emoji]');
  const labIn = qs('[data-budget-cat-label]');
  const delBtn = qs('[data-budget-cat-delete]');

  if (id) {
    const c = etat.config.categories.find((x) => x.id === id);
    if (!c) return;
    if (heading) heading.textContent = 'Modifier la catégorie';
    if (idIn instanceof HTMLInputElement) idIn.value = id;
    if (emoIn instanceof HTMLInputElement) emoIn.value = c.emoji;
    if (labIn instanceof HTMLInputElement) labIn.value = c.label;
    if (delBtn instanceof HTMLButtonElement) delBtn.hidden = false;
  } else {
    if (heading) heading.textContent = 'Nouvelle catégorie';
    if (idIn instanceof HTMLInputElement) idIn.value = '';
    if (emoIn instanceof HTMLInputElement) emoIn.value = '📁';
    if (labIn instanceof HTMLInputElement) labIn.value = '';
    if (delBtn instanceof HTMLButtonElement) delBtn.hidden = true;
  }
  openModal('cat');
}

export function saveCatModal() {
  const idIn = qs('[data-budget-cat-edit-id]');
  const emoIn = qs('[data-budget-cat-emoji]');
  const labIn = qs('[data-budget-cat-label]');
  const label = labIn instanceof HTMLInputElement ? labIn.value.trim() : '';
  const emoji = emoIn instanceof HTMLInputElement ? emoIn.value.trim().slice(0, 4) || '📁' : '📁';
  if (!label) {
    labIn?.classList.remove('animate-shake');
    requestAnimationFrame(() => labIn?.classList.add('animate-shake'));
    return;
  }
  const editId = idIn instanceof HTMLInputElement ? idIn.value.trim() : '';
  if (editId) {
    const idx = etat.config.categories.findIndex((x) => x.id === editId);
    if (idx >= 0) {
      etat.config.categories[idx] = { id: editId, emoji, label };
    }
  } else {
    let newId = slugId(label);
    while (etat.config.categories.some((c) => c.id === newId)) {
      newId = `${newId}-${Math.floor(Math.random() * 999)}`;
    }
    etat.config.categories.push({ id: newId, emoji, label });
  }
  persistConfig(etat.config);
  closeModal('cat');
  syncAll();
}

export function deleteCatModal() {
  const idIn = qs('[data-budget-cat-edit-id]');
  const editId = idIn instanceof HTMLInputElement ? idIn.value.trim() : '';
  if (!editId || etat.config.categories.length <= 1) return;
  const fallback = etat.config.categories.find((c) => c.id !== editId)?.id;
  if (!fallback) return;
  for (const e of etat.expenses) {
    if (e.category === editId) e.category = fallback;
  }
  etat.config.categories = etat.config.categories.filter((c) => c.id !== editId);
  persistConfig(etat.config);
  persistExpenses(etat.expenses);
  closeModal('cat');
  syncAll();
}

export function openVerseModal(projectId) {
  const p = etat.savings.projects.find((x) => x.id === projectId);
  if (!p) return;
  const idIn = qs('[data-budget-verse-project-id]');
  const lab = qs('[data-budget-verse-label]');
  const amtIn = qs('[data-budget-verse-amount]');
  if (idIn instanceof HTMLInputElement) idIn.value = projectId;
  if (lab) lab.textContent = `${p.emoji} ${p.name} — objectif ${formatMoneyEUR(p.target)}`;
  if (amtIn instanceof HTMLInputElement) amtIn.value = '';
  openModal('verse');
  queueMicrotask(() => amtIn instanceof HTMLInputElement && amtIn.focus());
}

export function saveVerseModal() {
  const idIn = qs('[data-budget-verse-project-id]');
  const amtIn = qs('[data-budget-verse-amount]');
  const pid = idIn instanceof HTMLInputElement ? idIn.value.trim() : '';
  const add = amtIn instanceof HTMLInputElement ? parseDecimal(amtIn.value) : null;
  if (!pid || add == null || add <= 0) {
    amtIn?.classList.remove('animate-shake');
    requestAnimationFrame(() => amtIn?.classList.add('animate-shake'));
    return;
  }
  const p = etat.savings.projects.find((x) => x.id === pid);
  if (!p) return;
  p.current = round2((Number(p.current) || 0) + add);
  etat.savings.totalBalance = round2((Number(etat.savings.totalBalance) || 0) + add);
  persistSavings(etat.savings);
  closeModal('verse');
  syncAll();
}

export function openProjectModal(projectId = null) {
  const heading = qs('[data-budget-project-modal-heading]');
  const idIn = qs('[data-budget-project-edit-id]');
  const nameIn = qs('[data-budget-project-name]');
  const emoIn = qs('[data-budget-project-emoji]');
  const tgtIn = qs('[data-budget-project-target]');
  const curIn = qs('[data-budget-project-current]');
  const delBtn = qs('[data-budget-project-delete]');

  if (projectId) {
    const p = etat.savings.projects.find((x) => x.id === projectId);
    if (!p) return;
    if (heading) heading.textContent = 'Modifier le projet';
    if (idIn instanceof HTMLInputElement) idIn.value = projectId;
    if (nameIn instanceof HTMLInputElement) nameIn.value = p.name;
    if (emoIn instanceof HTMLInputElement) emoIn.value = p.emoji;
    if (tgtIn instanceof HTMLInputElement) tgtIn.value = String(p.target);
    if (curIn instanceof HTMLInputElement) curIn.value = String(p.current);
    if (delBtn instanceof HTMLButtonElement) delBtn.hidden = false;
  } else {
    if (heading) heading.textContent = 'Nouveau projet';
    if (idIn instanceof HTMLInputElement) idIn.value = '';
    if (nameIn instanceof HTMLInputElement) nameIn.value = '';
    if (emoIn instanceof HTMLInputElement) emoIn.value = '🎯';
    if (tgtIn instanceof HTMLInputElement) tgtIn.value = '100';
    if (curIn instanceof HTMLInputElement) curIn.value = '0';
    if (delBtn instanceof HTMLButtonElement) delBtn.hidden = true;
  }
  openModal('project');
}

export function saveProjectModal() {
  const idIn = qs('[data-budget-project-edit-id]');
  const nameIn = qs('[data-budget-project-name]');
  const emoIn = qs('[data-budget-project-emoji]');
  const tgtIn = qs('[data-budget-project-target]');
  const curIn = qs('[data-budget-project-current]');
  const name = nameIn instanceof HTMLInputElement ? nameIn.value.trim() : '';
  const emoji = emoIn instanceof HTMLInputElement ? emoIn.value.trim().slice(0, 4) || '🎯' : '🎯';
  const target = tgtIn instanceof HTMLInputElement ? parseDecimal(tgtIn.value) : null;
  const current = curIn instanceof HTMLInputElement ? parseDecimal(curIn.value) : 0;
  if (!name) {
    nameIn?.classList.remove('animate-shake');
    requestAnimationFrame(() => nameIn?.classList.add('animate-shake'));
    return;
  }
  if (target == null || target <= 0) {
    tgtIn?.classList.remove('animate-shake');
    requestAnimationFrame(() => tgtIn?.classList.add('animate-shake'));
    return;
  }
  const editId = idIn instanceof HTMLInputElement ? idIn.value.trim() : '';
  const payload = {
    id: editId || generateUUID(),
    name,
    emoji,
    target,
    current: Math.max(0, current ?? 0),
    createdAt: Date.now()
  };
  if (editId) {
    const idx = etat.savings.projects.findIndex((x) => x.id === editId);
    if (idx >= 0) {
      payload.createdAt = etat.savings.projects[idx].createdAt;
      etat.savings.projects[idx] = normalizeProject(payload);
    }
  } else {
    etat.savings.projects.push(normalizeProject(payload));
  }
  persistSavings(etat.savings);
  closeModal('project');
  syncAll();
}

export function deleteProjectModal() {
  const idIn = qs('[data-budget-project-edit-id]');
  const editId = idIn instanceof HTMLInputElement ? idIn.value.trim() : '';
  if (!editId) return;
  if (!window.confirm('Supprimer ce projet d’épargne ? Cette action est définitive.')) return;
  etat.savings.projects = etat.savings.projects.filter((x) => x.id !== editId);
  persistSavings(etat.savings);
  closeModal('project');
  syncAll();
}

export function runShoppingImport() {
  etat.expenses = readExpenses();
  etat.expenses = importShoppingToBudget(etat.expenses);
  syncAll();
}

export function exportHistoryJson() {
  let list = etat.expenses.filter((e) => e.month === etat.historyMonth);
  if (etat.historyFilterCat) list = list.filter((e) => e.category === etat.historyFilterCat);
  const payload = list.map((e) => ({
    id: e.id,
    amount: e.amount,
    category: e.category,
    description: e.description,
    date: e.date,
    month: e.month,
    source: e.source,
    createdAt: e.createdAt
  }));
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `budget-depenses-${etat.historyMonth}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

