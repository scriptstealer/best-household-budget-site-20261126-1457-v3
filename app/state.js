// Payday Planner — the one state object and every number derived from it.
//
// The whole site reads from `state` and nothing else: paycheck hold-backs,
// envelope spending, which bills are paid, the extra debt payment, and
// jar balances. It is saved to localStorage on every change and reloaded
// on the next visit, so the plan survives a closed tab.

import {
  BILLS,
  DEBTS,
  ENVELOPES,
  HOUSEHOLD,
  JARS,
  NEXT_PAYDAY_DAY,
  PAYCHECKS,
  TODAY_DAY,
} from "./data.js";

const STORAGE_KEY = "payday-planner-chen-v1";

function seedState() {
  return {
    // Dollars held back from each paycheck, left without a job.
    heldBack: { first: 0, second: 0 },
    // What each envelope has spent so far this month.
    envelopeSpent: Object.fromEntries(ENVELOPES.map((e) => [e.id, e.spent])),
    // Bill ids the household has marked paid.
    billsPaid: ["mortgage"],
    // Extra dollars thrown at the snowball each month, above the minimums.
    extraPayment: 250,
    // What each jar holds right now.
    jarSaved: Object.fromEntries(JARS.map((j) => [j.id, j.saved])),
    // Cash on hand, the jar add-money buttons draw from this.
    cashOnHand: HOUSEHOLD.cashOnHand,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    const fresh = seedState();
    // Merge over the seed so a saved state from an older shape still works.
    return {
      ...fresh,
      ...parsed,
      heldBack: { ...fresh.heldBack, ...(parsed.heldBack || {}) },
      envelopeSpent: { ...fresh.envelopeSpent, ...(parsed.envelopeSpent || {}) },
      jarSaved: { ...fresh.jarSaved, ...(parsed.jarSaved || {}) },
      billsPaid: Array.isArray(parsed.billsPaid) ? parsed.billsPaid : fresh.billsPaid,
    };
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A browser that refuses storage still gets a working planner.
  }
}

export function resetState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
  return seedState();
}

// ---- derived figures -------------------------------------------------

export function money(n) {
  const sign = n < 0 ? "-" : "";
  return sign + "$" + Math.abs(Math.round(n)).toLocaleString("en-US");
}

export function billsTotal() {
  return BILLS.reduce((sum, b) => sum + b.amount, 0);
}

export function envelopesTotal() {
  return ENVELOPES.reduce((sum, e) => sum + e.budget, 0);
}

export function debtMinimumsTotal() {
  return DEBTS.reduce((sum, d) => sum + d.minimum, 0);
}

export function jarsMonthlyTotal() {
  return JARS.reduce((sum, j) => sum + j.monthly, 0);
}

export function monthPlanTotal(state) {
  return (
    billsTotal() +
    envelopesTotal() +
    debtMinimumsTotal() +
    state.extraPayment +
    jarsMonthlyTotal()
  );
}

// Bills due after today and before the next payday (the 15th).
export function dueBeforeNextPayday(state) {
  return BILLS.filter(
    (b) => b.day > TODAY_DAY && b.day < NEXT_PAYDAY_DAY && !state.billsPaid.includes(b.id),
  );
}

export function paidSoFar(state) {
  return BILLS.filter((b) => state.billsPaid.includes(b.id)).reduce(
    (sum, b) => sum + b.amount,
    0,
  );
}

export function envelopeLeft(state, env) {
  return env.budget - (state.envelopeSpent[env.id] ?? env.spent);
}

export function envelopesSpentTotal(state) {
  return ENVELOPES.reduce(
    (sum, e) => sum + (state.envelopeSpent[e.id] ?? e.spent),
    0,
  );
}

// Paycheck card figures: what is assigned, and what is left unassigned.
export function paycheckSummary(state, check) {
  const assigned = check.assignment.reduce((sum, row) => sum + row.amount, 0);
  const held = state.heldBack[check.id] ?? 0;
  return { assigned, held, unassigned: held };
}

// ---- debt snowball ---------------------------------------------------
//
// Smallest balance first: credit card, then student loan, then car loan.
// The extra payment goes to the first debt in line; when one is paid off
// its whole payment rolls to the next. Interest accrues monthly at APR/12.

export function snowballOrder() {
  return [...DEBTS].sort((a, b) => a.balance - b.balance);
}

function simulatePayoff(extraPerMonth) {
  const debts = snowballOrder().map((d) => ({
    ...d,
    balance: d.balance,
  }));
  const minimums = DEBTS.reduce((sum, d) => sum + d.minimum, 0);
  const monthlyBudget = minimums + extraPerMonth;
  const timeline = [debts.reduce((sum, d) => sum + d.balance, 0)];
  let interestPaid = 0;
  let months = 0;
  while (debts.some((d) => d.balance > 0.005) && months < 600) {
    months += 1;
    let pot = monthlyBudget;
    // Interest first, on what is still owed.
    for (const d of debts) {
      if (d.balance <= 0) continue;
      const interest = (d.balance * d.apr) / 100 / 12;
      d.balance += interest;
      interestPaid += interest;
    }
    // Minimums first, then the extra, in snowball order.
    for (const d of debts) {
      if (d.balance <= 0 || pot <= 0) continue;
      const pay = Math.min(d.minimum, d.balance, pot);
      d.balance -= pay;
      pot -= pay;
    }
    for (const d of debts) {
      if (d.balance <= 0 || pot <= 0) continue;
      const pay = Math.min(d.balance, pot);
      d.balance -= pay;
      pot -= pay;
    }
    timeline.push(debts.reduce((sum, d) => sum + Math.max(0, d.balance), 0));
  }
  return { months, interestPaid, timeline };
}

export function snowballPlan(state) {
  const withExtra = simulatePayoff(state.extraPayment);
  const withoutExtra = simulatePayoff(0);
  const totalDebt = DEBTS.reduce((sum, d) => sum + d.balance, 0);
  return {
    order: snowballOrder(),
    totalDebt,
    months: withExtra.months,
    interestPaid: withExtra.interestPaid,
    monthsWithoutExtra: withoutExtra.months,
    interestWithoutExtra: withoutExtra.interestPaid,
    interestSaved: withoutExtra.interestPaid - withExtra.interestPaid,
    monthsSaved: withoutExtra.months - withExtra.months,
    timeline: withExtra.timeline,
    timelineWithoutExtra: withoutExtra.timeline,
  };
}

export function payoffDate(months) {
  // December 2026 plus N months, named plainly.
  const names = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const startMonth = 11; // December
  const startYear = 2026;
  const total = startMonth + months;
  const year = startYear + Math.floor(total / 12);
  return names[total % 12] + " " + year;
}

// ---- savings jars ----------------------------------------------------

export function jarProgress(state, jar) {
  const saved = state.jarSaved[jar.id] ?? jar.saved;
  const remaining = Math.max(0, jar.target - saved);
  const monthsLeft = jar.monthly > 0 ? Math.ceil(remaining / jar.monthly) : null;
  return {
    saved,
    remaining,
    pct: Math.min(100, Math.round((saved / jar.target) * 100)),
    monthsLeft,
    onTrack: monthsLeft !== null && remaining > 0,
  };
}

export { BILLS, DEBTS, ENVELOPES, HOUSEHOLD, JARS, NEXT_PAYDAY_DAY, PAYCHECKS, TODAY_DAY };
