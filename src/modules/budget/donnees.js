import { save, load, generateUUID } from '../../core/storage.js';

export const CONFIG_KEY = 'budget:config';
export const ONBOARDED_KEY = 'budget:onboarded';
export const EXPENSES_KEY = 'budget:expenses';
export const SAVINGS_KEY = 'budget:savings';
/** Même stockage que `shopping:history`, clé explicite pour sync PocketBase */
export const SHOPPING_HISTORY_FULL_KEY = 'adhd-app:shopping:history';

export const DEFAULT_MONTHLY = 0;
export const DEFAULT_SAVINGS_GOAL = 0;

export function nowMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function monthLabelFr(ym) {
  if (!ym || ym.length < 7) return ym || '';
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m) return ym;
  const mo = [
    'janvier',
    'février',
    'mars',
    'avril',
    'mai',
    'juin',
    'juillet',
    'août',
    'septembre',
    'octobre',
    'novembre',
    'décembre'
  ][m - 1];
  return `${mo} ${y}`;
}

export const MONTHS_LONG_FR = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre'
];

/** Affiche une date ISO AAAA-MM-JJ en français (ex. 11 avril 2026). */
export function formatDateLongFr(iso) {
  const s = String(iso || '').slice(0, 10);
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return s;
  const name = MONTHS_LONG_FR[m - 1];
  return name ? `${d} ${name} ${y}` : s;
}

export function defaultPeriodStartFirstOfMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

export function normalizePeriodStartDate(value) {
  if (typeof value !== 'string') return null;
  const s = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

export function round2(n) {
  return Math.round(Number(n) * 100) / 100;
}

export function parseDecimal(value) {
  const t = String(value ?? '').trim().replace(',', '.');
  if (t === '') return null;
  const n = parseFloat(t);
  if (!Number.isFinite(n) || n < 0) return null;
  return round2(n);
}

export function slugId(label) {
  const s = String(label)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return s || 'categorie';
}

export function defaultCategories() {
  return [
    { id: 'courses', emoji: '🛒', label: 'Courses' },
    { id: 'animaux', emoji: '🐾', label: 'Animaux' },
    { id: 'transport', emoji: '🚗', label: 'Transport' },
    { id: 'resto', emoji: '🍽', label: 'Resto / sorties' },
    { id: 'impulsif', emoji: '⚡', label: 'Achats impulsifs' },
    { id: 'divers', emoji: '🛠', label: 'Divers' }
  ];
}

export function defaultFixedCharges() {
  const t = Date.now();
  return [
    {
      id: generateUUID(),
      name: 'Loyer',
      amount: 0,
      category: 'logement',
      icon: '🏠',
      active: true,
      createdAt: t
    },
    {
      id: generateUUID(),
      name: 'Abonnements',
      amount: 0,
      category: 'abonnements',
      icon: '📱',
      active: true,
      createdAt: t
    },
    {
      id: generateUUID(),
      name: 'Factures',
      amount: 0,
      category: 'factures',
      icon: '⚡',
      active: true,
      createdAt: t
    }
  ];
}

export function defaultSavings() {
  const t = Date.now();
  return {
    totalBalance: 0,
    projects: [
      { id: generateUUID(), emoji: '🎯', name: 'Mon projet', target: 500, current: 0, createdAt: t }
    ]
  };
}

export function normalizeFixedCharge(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.name !== 'string') return null;
  const amount = parseDecimal(raw.amount);
  return {
    id: typeof raw.id === 'string' ? raw.id : generateUUID(),
    name: raw.name.trim() || 'Charge',
    amount: amount ?? 0,
    category: String(raw.category || 'divers').trim() || 'divers',
    icon: String(raw.icon || '📌').trim().slice(0, 4) || '📌',
    active: raw.active !== false,
    createdAt: Number(raw.createdAt) || Date.now()
  };
}

export function normalizeCategory(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = typeof raw.id === 'string' && raw.id ? raw.id : slugId(raw.label || 'cat');
  const label = String(raw.label || id).trim() || id;
  return {
    id,
    emoji: String(raw.emoji || '📁').trim().slice(0, 4) || '📁',
    label
  };
}

export function normalizeConfig(raw) {
  const monthly = Number(raw?.monthlyBudget);
  const savingsGoal = Number(raw?.savingsGoal);
  let fixedCharges = Array.isArray(raw?.fixedCharges)
    ? raw.fixedCharges.map(normalizeFixedCharge).filter(Boolean)
    : [];
  if (!fixedCharges.length) fixedCharges = defaultFixedCharges();

  let categories = Array.isArray(raw?.categories) ? raw.categories.map(normalizeCategory).filter(Boolean) : [];
  if (!categories.length) categories = defaultCategories();

  let currentPeriodStartDate = normalizePeriodStartDate(raw?.currentPeriodStartDate);
  if (!currentPeriodStartDate) currentPeriodStartDate = defaultPeriodStartFirstOfMonth();

  return {
    monthlyBudget: Number.isFinite(monthly) && monthly >= 0 ? round2(monthly) : DEFAULT_MONTHLY,
    savingsGoal: Number.isFinite(savingsGoal) && savingsGoal >= 0 ? round2(savingsGoal) : DEFAULT_SAVINGS_GOAL,
    fixedCharges,
    categories,
    currentPeriodStartDate
  };
}

export function normalizeExpense(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const amount = parseDecimal(raw.amount);
  if (amount == null || amount <= 0) return null;
  if (typeof raw.category !== 'string') return null;
  const date = typeof raw.date === 'string' && raw.date.length >= 10 ? raw.date.slice(0, 10) : todayISO();
  const month = typeof raw.month === 'string' && raw.month.length >= 7 ? raw.month.slice(0, 7) : date.slice(0, 7);
  return {
    id: typeof raw.id === 'string' ? raw.id : generateUUID(),
    amount,
    category: raw.category,
    description: String(raw.description || '').trim(),
    date,
    month,
    source: raw.source === 'shopping' ? 'shopping' : 'manual',
    shoppingCreatedAt: raw.shoppingCreatedAt != null ? Number(raw.shoppingCreatedAt) : undefined,
    createdAt: Number(raw.createdAt) || Date.now()
  };
}

export function normalizeProject(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const target = parseDecimal(raw.target);
  const current = parseDecimal(raw.current) ?? 0;
  return {
    id: typeof raw.id === 'string' ? raw.id : generateUUID(),
    emoji: String(raw.emoji || '🎯').trim().slice(0, 4) || '🎯',
    name: String(raw.name || 'Projet').trim() || 'Projet',
    target: target && target > 0 ? target : 100,
    current: Math.max(0, current || 0),
    createdAt: Number(raw.createdAt) || Date.now()
  };
}

export function normalizeSavings(raw) {
  const base = defaultSavings();
  if (!raw || typeof raw !== 'object') return base;
  const totalBalance = parseDecimal(raw.totalBalance) ?? 0;
  let projects = Array.isArray(raw.projects) ? raw.projects.map(normalizeProject).filter(Boolean) : [];
  if (!projects.length) projects = base.projects;
  return {
    totalBalance: Math.max(0, totalBalance),
    projects
  };
}

export function readConfig() {
  const data = load(CONFIG_KEY, null);
  return normalizeConfig(data && typeof data === 'object' ? data : {});
}

export function persistConfig(cfg) {
  save(CONFIG_KEY, cfg);
}

export function readExpenses() {
  const data = load(EXPENSES_KEY, []);
  if (!Array.isArray(data)) return [];
  return data.map(normalizeExpense).filter(Boolean);
}

export function persistExpenses(arr) {
  save(EXPENSES_KEY, arr);
}

export function readSavings() {
  const data = load(SAVINGS_KEY, null);
  return normalizeSavings(data);
}

export function persistSavings(s) {
  save(SAVINGS_KEY, s);
}

export function hasPersistedBudgetConfig() {
  return load(CONFIG_KEY, null) != null;
}

export function isBudgetOnboarded() {
  return load(ONBOARDED_KEY, null) === true;
}

/** Utilisateurs déjà équipés d’une config : pas d’onboarding, drapeau posé une fois. */
export function migrateBudgetOnboardingFlag() {
  if (hasPersistedBudgetConfig() && !isBudgetOnboarded()) {
    save(ONBOARDED_KEY, true);
  }
}

export function readShoppingHistory() {
  const data = load(SHOPPING_HISTORY_FULL_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function persistShoppingHistory(arr) {
  save(SHOPPING_HISTORY_FULL_KEY, arr);
}

export function importShoppingToBudget(expenses) {
  const hist = readShoppingHistory();
  let changedHist = false;
  const next = [...expenses];

  for (const entry of hist) {
    if (entry && entry.importedToBudget === true) continue;
    const total = round2(Number(entry?.total));
    if (!Number.isFinite(total) || total <= 0) {
      if (entry && typeof entry === 'object') {
        entry.importedToBudget = true;
        changedHist = true;
      }
      continue;
    }
    const date = typeof entry.date === 'string' && entry.date.length >= 10 ? entry.date.slice(0, 10) : todayISO();
    const month = date.slice(0, 7);
    const storeName = typeof entry.storeName === 'string' ? entry.storeName.trim() : '';
    next.push({
      id: generateUUID(),
      amount: total,
      category: 'courses',
      description: storeName ? `Courses ${storeName}` : 'Courses',
      date,
      month,
      source: 'shopping',
      shoppingCreatedAt: Number(entry.createdAt) || undefined,
      createdAt: Date.now()
    });
    entry.importedToBudget = true;
    changedHist = true;
  }

  if (changedHist) {
    persistShoppingHistory(hist);
    persistExpenses(next);
    return next;
  }
  return expenses;
}
