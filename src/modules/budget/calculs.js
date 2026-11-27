import { round2 } from './donnees.js';

export function realBudgetAmount(cfg) {
  const r = round2(cfg.monthlyBudget - cfg.savingsGoal);
  return Math.max(0, r);
}

export function fixedTotalActive(cfg) {
  return cfg.fixedCharges.filter((c) => c.active).reduce((a, c) => a + (Number(c.amount) || 0), 0);
}

/** Dépenses variables comptées pour la barre du haut : depuis la date de début de période (reset manuel). */
export function variableSpentSincePeriodStart(expenses, periodStartIso) {
  const start = String(periodStartIso || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) return 0;
  return expenses
    .filter((e) => typeof e.date === 'string' && e.date.slice(0, 10) >= start)
    .reduce((a, e) => a + e.amount, 0);
}

export function computeMonthSnapshot(cfg, expenses) {
  const real = realBudgetAmount(cfg);
  const fixed = fixedTotalActive(cfg);
  const variable = variableSpentSincePeriodStart(expenses, cfg.currentPeriodStartDate);
  const totalUsed = fixed + variable;
  const remaining = round2(real - totalUsed);
  const barPct = real > 0 ? (totalUsed / real) * 100 : totalUsed > 0 ? 100 : 0;
  const ratioLeft = real > 0 ? remaining / real : remaining >= 0 ? 1 : -1;

  let tone = 'success';
  if (real <= 0) {
    tone = totalUsed > 0 ? 'danger' : 'success';
  } else if (ratioLeft < 0) {
    tone = 'danger';
  } else if (ratioLeft < 0.2) {
    tone = 'danger';
  } else if (ratioLeft <= 0.5) {
    tone = 'warning';
  } else {
    tone = 'success';
  }

  return {
    remaining,
    tone,
    barPct,
    realBudget: real,
    fixedTotal: round2(fixed),
    variableSpent: round2(variable),
    totalUsed: round2(totalUsed)
  };
}

export function monthsForSelect() {
  const out = [];
  const d = new Date();
  for (let i = 0; i < 18; i++) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    const ym = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`;
    out.push(ym);
  }
  return out;
}

export function categoryTotalsForMonth(expenses, month) {
  const totals = {};
  for (const e of expenses) {
    if (e.month !== month) continue;
    totals[e.category] = round2((totals[e.category] || 0) + e.amount);
  }
  return totals;
}

export function nextSavingsProject(savings) {
  const list = savings.projects || [];
  const incomplete = list.filter((p) => (Number(p.current) || 0) < (Number(p.target) || 0));
  const pick = incomplete[0] || list[0];
  if (!pick) return { label: 'Aucun projet', pct: 0 };
  const t = Number(pick.target) || 1;
  const c = Number(pick.current) || 0;
  const pct = Math.min(100, Math.round((c / t) * 100));
  return { label: `${pick.emoji} ${pick.name}`, pct };
}
