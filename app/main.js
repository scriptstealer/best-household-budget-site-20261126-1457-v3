// Payday Planner — boot, hash router and control wiring.
//
// The page is one shell; the section in view comes from the hash:
// #/paydays, #/envelopes, #/bills, #/debt-free or #/jars. Every button
// and slider in the views carries a data-action, and this file answers
// them: spend from an envelope, mark a bill paid, move the extra-payment
// slider, add money to a jar, hold back part of a paycheck. Each change
// saves the state and re-renders, so every number on screen stays true.

import { ENVELOPES, JARS } from "./data.js";
import {
  loadState,
  resetState,
  saveState,
} from "./state.js";
import {
  billsView,
  debtView,
  envelopesView,
  jarsView,
  paydaysView,
} from "./views.js";

const ROUTES = {
  "/paydays": { render: paydaysView, title: "Paydays" },
  "/envelopes": { render: envelopesView, title: "Envelopes" },
  "/bills": { render: billsView, title: "Bills" },
  "/debt-free": { render: debtView, title: "Debt-free" },
  "/jars": { render: jarsView, title: "Jars" },
};

let state = loadState();
const outlet = document.getElementById("view");
const navLinks = [...document.querySelectorAll(".site-nav a")];

function currentRoute() {
  const hash = window.location.hash || "#/paydays";
  const path = hash.slice(1);
  return ROUTES[path] ? path : "/paydays";
}

function render() {
  const path = currentRoute();
  const route = ROUTES[path];
  outlet.innerHTML = route.render(state);
  document.title = `Payday Planner — ${route.title} · The Chen household`;
  for (const link of navLinks) {
    const active = link.getAttribute("href") === "#" + path;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  wireSlider();
}

function saveAndRender() {
  saveState(state);
  render();
}

// The extra-payment slider updates live as it is dragged.
function wireSlider() {
  const slider = document.getElementById("extra-slider");
  if (!slider) return;
  slider.addEventListener("input", () => {
    state.extraPayment = Number(slider.value);
    const label = document.getElementById("extra-value");
    if (label) label.textContent = "$" + Number(slider.value).toLocaleString("en-US");
    saveState(state);
  });
  slider.addEventListener("change", () => {
    saveAndRender();
  });
}

outlet.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button || button.disabled) return;
  const action = button.dataset.action;

  if (action === "spend") {
    const env = ENVELOPES.find((e) => e.id === button.dataset.env);
    if (!env) return;
    const spent = state.envelopeSpent[env.id] ?? env.spent;
    state.envelopeSpent[env.id] = Math.min(env.budget, spent + env.spendStep);
    saveAndRender();
  }

  if (action === "refill-env") {
    const env = ENVELOPES.find((e) => e.id === button.dataset.env);
    if (!env) return;
    state.envelopeSpent[env.id] = 0;
    saveAndRender();
  }

  if (action === "toggle-bill") {
    const id = button.dataset.bill;
    const index = state.billsPaid.indexOf(id);
    if (index === -1) state.billsPaid.push(id);
    else state.billsPaid.splice(index, 1);
    saveAndRender();
  }

  if (action === "add-jar") {
    const jar = JARS.find((j) => j.id === button.dataset.jar);
    const amount = Number(button.dataset.amount);
    if (!jar || !amount || state.cashOnHand < amount) return;
    state.jarSaved[jar.id] = (state.jarSaved[jar.id] ?? jar.saved) + amount;
    state.cashOnHand -= amount;
    saveAndRender();
  }

  if (action === "hold-back") {
    const id = button.dataset.check;
    const current = state.heldBack[id] ?? 0;
    state.heldBack[id] = Math.min(500, current + 50);
    saveAndRender();
  }

  if (action === "assign-all") {
    const id = button.dataset.check;
    state.heldBack[id] = 0;
    saveAndRender();
  }
});

document.getElementById("reset-plan").addEventListener("click", () => {
  state = resetState();
  saveAndRender();
});

window.addEventListener("hashchange", render);
render();
