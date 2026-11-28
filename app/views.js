// Payday Planner — the five sections, each a function returning HTML.
//
// Paydays, Envelopes, Bills, Debt-free and Jars all read the same state
// object, so a dollar spent in an envelope or a bill marked paid shows up
// everywhere it matters at once. Buttons carry data-action attributes;
// main.js wires them up, so this file only builds the markup.

import { payoffChart } from "./charts.js";
import {
  BILLS,
  DEBTS,
  ENVELOPES,
  HOUSEHOLD,
  JARS,
  NEXT_PAYDAY_DAY,
  PAYCHECKS,
  TODAY_DAY,
  billsTotal,
  debtMinimumsTotal,
  dueBeforeNextPayday,
  envelopeLeft,
  envelopesSpentTotal,
  envelopesTotal,
  jarProgress,
  jarsMonthlyTotal,
  money,
  monthPlanTotal,
  paidSoFar,
  paycheckSummary,
  payoffDate,
  snowballPlan,
} from "./state.js";

function meter(pct, label) {
  const safe = Math.max(0, Math.min(100, pct));
  return (
    `<div class="meter" role="img" aria-label="${label}">` +
    `<div class="meter-fill" style="width:${safe}%"></div></div>`
  );
}

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ---- Paydays ----------------------------------------------------------

export function paydaysView(state) {
  const plan = monthPlanTotal(state);
  const due = dueBeforeNextPayday(state);
  const dueTotal = due.reduce((sum, b) => sum + b.amount, 0);

  const cards = PAYCHECKS.map((check) => {
    const summary = paycheckSummary(state, check);
    const rows = check.assignment
      .map(
        (row) =>
          `<li><span>${esc(row.label)}</span><b>${money(row.amount)}</b></li>`,
      )
      .join("");
    const warning =
      summary.unassigned > 0
        ? `<p class="warn" role="alert">⚠ ${money(summary.unassigned)} of this paycheck has no job yet. Give every dollar a job below.</p>`
        : `<p class="ok">✓ Every dollar of this paycheck has a job.</p>`;
    return (
      `<article class="card paycheck-card">` +
      `<header><h3>${esc(check.label)} — ${esc(check.date)}</h3>` +
      `<p class="big-figure">${money(check.amount)}</p></header>` +
      `<p class="lede">${esc(check.note)}</p>` +
      `<ul class="assign-list">${rows}</ul>` +
      `<p class="assign-total"><span>Assigned</span><b>${money(summary.assigned - summary.held)}</b></p>` +
      `<p class="assign-total unassigned-row"><span>Left unassigned</span><b>${money(summary.unassigned)}</b></p>` +
      meter(
        100 - (summary.unassigned / check.amount) * 100,
        `${money(summary.unassigned)} unassigned of ${money(check.amount)}`,
      ) +
      warning +
      `<div class="row-actions">` +
      `<button type="button" data-action="hold-back" data-check="${check.id}">Hold back $50</button>` +
      `<button type="button" data-action="assign-all" data-check="${check.id}">Assign it all</button>` +
      `</div></article>`
    );
  }).join("");

  return (
    `<section class="section-intro">` +
    `<h2>Paydays</h2>` +
    `<p class="lede">Two paychecks, one month, zero dollars left wondering what to do. ` +
    `The Chens take home <b>${money(HOUSEHOLD.monthlyTakeHome)}</b> a month — ` +
    `<b>${money(3100)}</b> on the 1st and <b>${money(3100)}</b> on the 15th — and ` +
    `this page gives every one of those dollars a job before it arrives. ` +
    `Today is ${esc(HOUSEHOLD.todayLabel)}, so the next payday is December 15.</p>` +
    `<dl class="stat-strip">` +
    `<div><dt>Month's plan</dt><dd>${money(plan)}</dd></div>` +
    `<div><dt>Bills</dt><dd>${money(billsTotal())}</dd></div>` +
    `<div><dt>Envelopes</dt><dd>${money(envelopesTotal())}</dd></div>` +
    `<div><dt>Debt minimums</dt><dd>${money(debtMinimumsTotal())}</dd></div>` +
    `<div><dt>Extra debt payment</dt><dd>${money(state.extraPayment)}</dd></div>` +
    `<div><dt>Savings jars</dt><dd>${money(jarsMonthlyTotal())}</dd></div>` +
    `</dl></section>` +
    `<div class="card-grid">${cards}</div>` +
    `<section class="card due-card"><h3>Due before the next payday</h3>` +
    `<p class="lede">Between today (December ${TODAY_DAY}) and payday on December ${NEXT_PAYDAY_DAY}, ` +
    `these bills come due. Mark them paid on the <a href="#/bills">Bills</a> page and this total falls.</p>` +
    (due.length === 0
      ? `<p class="ok">✓ Nothing is due before the next payday.</p>`
      : `<ul class="assign-list">${due
          .map((b) => `<li><span>${esc(b.name)} — Dec ${b.day}</span><b>${money(b.amount)}</b></li>`)
          .join("")}</ul>`) +
    `<p class="assign-total"><span>Due before Dec 15</span><b>${money(dueTotal)}</b></p>` +
    `</section>`
  );
}

// ---- Envelopes ---------------------------------------------------------

export function envelopesView(state) {
  const spent = envelopesSpentTotal(state);
  const total = envelopesTotal();
  const cards = ENVELOPES.map((env) => {
    const left = envelopeLeft(state, env);
    const used = state.envelopeSpent[env.id] ?? env.spent;
    const pct = Math.round((used / env.budget) * 100);
    const empty = left <= 0;
    return (
      `<article class="card env-card">` +
      `<header><h3>${esc(env.name)}</h3><p class="big-figure">${money(left)} <span class="figure-note">left</span></p></header>` +
      `<p class="lede">${money(used)} spent of ${money(env.budget)} this month</p>` +
      meter(pct, `${pct}% of the ${esc(env.name)} envelope spent`) +
      `<p class="meter-label">${pct}% used</p>` +
      (empty
        ? `<p class="warn">Envelope empty — refill it on payday or move money from another envelope.</p>`
        : `<button type="button" data-action="spend" data-env="${env.id}">Spend ${money(env.spendStep)} — ${esc(env.hint)}</button>`) +
      `<button type="button" class="ghost" data-action="refill-env" data-env="${env.id}">Refill on payday</button>` +
      `</article>`
    );
  }).join("");

  return (
    `<section class="section-intro"><h2>Envelopes</h2>` +
    `<p class="lede">Cash-envelope budgeting, the old paper way. Each envelope holds one ` +
    `month's money for one job; when it is empty, spending in that category stops. ` +
    `Tap “Spend” to take a realistic amount out and watch every total move.</p>` +
    `<dl class="stat-strip">` +
    `<div><dt>Envelopes this month</dt><dd>${money(total)}</dd></div>` +
    `<div><dt>Spent so far</dt><dd>${money(spent)}</dd></div>` +
    `<div><dt>Left across envelopes</dt><dd>${money(total - spent)}</dd></div>` +
    `</dl></section>` +
    `<div class="card-grid">${cards}</div>` +
    `<p class="footnote">Refill happens on payday: the 1st tops each envelope up for the first half of the month, the 15th for the second half. The refill button resets an envelope to its full monthly amount.</p>`
  );
}

// ---- Bills --------------------------------------------------------------

export function billsView(state) {
  const due = dueBeforeNextPayday(state);
  const dueTotal = due.reduce((sum, b) => sum + b.amount, 0);
  const paid = paidSoFar(state);
  const rows = BILLS.map((bill) => {
    const isPaid = state.billsPaid.includes(bill.id);
    const dueSoon = bill.day > TODAY_DAY && bill.day < NEXT_PAYDAY_DAY && !isPaid;
    return (
      `<li class="bill-row${isPaid ? " is-paid" : ""}${dueSoon ? " is-due" : ""}">` +
      `<span class="bill-day">Dec ${bill.day}</span>` +
      `<span class="bill-name">${esc(bill.name)}${bill.autopay ? ' <span class="badge">Autopay</span>' : ""}</span>` +
      `<b class="bill-amount">${money(bill.amount)}</b>` +
      `<button type="button" data-action="toggle-bill" data-bill="${bill.id}" aria-pressed="${isPaid}">` +
      `${isPaid ? "Paid ✓ — undo" : "Mark paid"}</button></li>`
    );
  }).join("");

  return (
    `<section class="section-intro"><h2>Bills</h2>` +
    `<p class="lede">Every bill in December, on one timeline. Tap “Mark paid” when the money ` +
    `goes out — the totals below move with it, and nothing due before the next payday hides.</p>` +
    `<dl class="stat-strip">` +
    `<div><dt>All bills this month</dt><dd>${money(billsTotal())}</dd></div>` +
    `<div><dt>Paid so far</dt><dd>${money(paid)}</dd></div>` +
    `<div><dt>Still to pay</dt><dd>${money(billsTotal() - paid)}</dd></div>` +
    `<div><dt>Due before Dec 15</dt><dd>${money(dueTotal)}</dd></div>` +
    `</dl></section>` +
    `<section class="card"><h3>December bill calendar</h3>` +
    `<ol class="bill-list">${rows}</ol></section>` +
    `<p class="footnote">Autopay bills — mortgage, internet, phone and streaming — leave the account on their own; the button still lets the household tick them off once the money has gone.</p>`
  );
}

// ---- Debt-free -----------------------------------------------------------

export function debtView(state) {
  const plan = snowballPlan(state);
  const debtRows = plan.order
    .map((debt, i) => {
      return (
        `<li class="debt-row"><span class="debt-order">${i + 1}</span>` +
        `<span class="debt-name">${esc(debt.name)}<small>${debt.apr}% APR · minimum ${money(debt.minimum)}/mo</small></span>` +
        `<b class="debt-amount">${money(debt.balance)}</b></li>`
      );
    })
    .join("");

  return (
    `<section class="section-intro"><h2>Debt-free</h2>` +
    `<p class="lede">The snowball: smallest balance first, so the first win comes fast. ` +
    `Every minimum gets paid, then the extra payment attacks the smallest debt; ` +
    `when one is gone, its whole payment rolls into the next. Move the slider and watch the finish line move.</p>` +
    `<dl class="stat-strip">` +
    `<div><dt>Total debt</dt><dd>${money(plan.totalDebt)}</dd></div>` +
    `<div><dt>Debt-free in</dt><dd>${plan.months} months</dd></div>` +
    `<div><dt>Finish line</dt><dd>${payoffDate(plan.months)}</dd></div>` +
    `<div><dt>Interest saved</dt><dd>${money(plan.interestSaved)}</dd></div>` +
    `</dl></section>` +
    `<section class="card"><h3>Payoff order — smallest first</h3>` +
    `<ol class="debt-list">${debtRows}</ol>` +
    `<label class="slider-label" for="extra-slider">Extra payment each month: <b id="extra-value">${money(state.extraPayment)}</b></label>` +
    `<input type="range" id="extra-slider" min="0" max="500" step="10" value="${state.extraPayment}" data-action="extra-slider" aria-label="Extra monthly debt payment in dollars">` +
    `<p class="slider-scale"><span>$0</span><span>$250</span><span>$500</span></p>` +
    `<dl class="stat-strip">` +
    `<div><dt>With ${money(state.extraPayment)} extra</dt><dd>${plan.months} mo · ${money(plan.interestPaid)} interest</dd></div>` +
    `<div><dt>Minimums only</dt><dd>${plan.monthsWithoutExtra} mo · ${money(plan.interestWithoutExtra)} interest</dd></div>` +
    `<div><dt>You save</dt><dd>${plan.monthsSaved} months · ${money(plan.interestSaved)}</dd></div>` +
    `</dl></section>` +
    `<section class="card"><h3>Payoff timeline</h3>` +
    `<p class="lede">Total debt, month by month. Solid green is the plan with the extra payment; the dashed line is minimums only.</p>` +
    payoffChart(plan.timeline, plan.timelineWithoutExtra) +
    `<p class="footnote">Interest accrues monthly at each debt's APR, minimums are paid first, then the extra payment — the same arithmetic a bank uses, just shown out loud.</p></section>`
  );
}

// ---- Jars -----------------------------------------------------------------

export function jarsView(state) {
  const cards = JARS.map((jar) => {
    const prog = jarProgress(state, jar);
    const canAdd = state.cashOnHand >= 25;
    return (
      `<article class="card jar-card">` +
      `<header><h3>${esc(jar.name)}</h3><p class="big-figure">${money(prog.saved)} <span class="figure-note">of ${money(jar.target)}</span></p></header>` +
      meter(prog.pct, `${prog.pct}% of the ${esc(jar.name)} jar filled`) +
      `<p class="meter-label">${prog.pct}% — ${money(prog.remaining)} to go</p>` +
      `<p class="lede">Saving ${money(jar.monthly)} a month hits the target by <b>${esc(jar.targetDate)}</b>` +
      (prog.remaining === 0 ? ` — jar full!` : ` (${prog.monthsLeft} months from now at this pace).`) +
      `</p>` +
      `<div class="row-actions">` +
      `<button type="button" data-action="add-jar" data-jar="${jar.id}" data-amount="25" ${canAdd ? "" : "disabled"}>Add $25</button>` +
      `<button type="button" data-action="add-jar" data-jar="${jar.id}" data-amount="100" ${state.cashOnHand >= 100 ? "" : "disabled"}>Add $100</button>` +
      `</div>` +
      `<p class="footnote">Draws from cash on hand: ${money(state.cashOnHand)}.</p>` +
      `</article>`
    );
  }).join("");

  return (
    `<section class="section-intro"><h2>Jars</h2>` +
    `<p class="lede">Savings jars, the paper way: one jar per dream, filled a little at a time. ` +
    `Add money from the cash on hand and the target date moves closer.</p>` +
    `<dl class="stat-strip">` +
    `<div><dt>Cash on hand</dt><dd>${money(state.cashOnHand)}</dd></div>` +
    `<div><dt>Saved in jars</dt><dd>${money(JARS.reduce((s, j) => s + (state.jarSaved[j.id] ?? j.saved), 0))}</dd></div>` +
    `<div><dt>Into jars each month</dt><dd>${money(jarsMonthlyTotal())}</dd></div>` +
    `</dl></section>` +
    `<div class="card-grid">${cards}</div>` +
    `<p class="footnote">Cash on hand is the money left over after the month's plan — ${money(HOUSEHOLD.cashOnHand)} at the start of December. When it runs out, the jar buttons rest until payday.</p>`
  );
}
