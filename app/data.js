// Payday Planner — the Chen household's seed figures.
//
// One fictional family, one month, one set of numbers used everywhere:
// Daniel & Priya Chen, two kids (Noah, 8, and Mia, 5), homeowners in
// December 2026. Take-home pay is $6,200 a month, landing as two $3,100
// paychecks, on the 1st and the 15th. Every figure below adds up: bills
// $2,467 + envelopes $2,100 + debt minimums $465 + extra debt payment
// $250 + savings jars $918 = $6,200, so no dollar is left without a job.
//
// "Today" is fixed at Thursday, December 3, 2026, so the next payday is
// the 15th and the bills due before it are the four mid-month ones.

export const HOUSEHOLD = {
  name: "The Chen household",
  members: "Daniel & Priya Chen · Noah, 8 · Mia, 5",
  home: "Homeowners · December 2026",
  todayLabel: "Thursday, December 3, 2026",
  monthlyTakeHome: 6200,
  cashOnHand: 620,
};

export const PAYCHECKS = [
  {
    id: "first",
    label: "Paycheck 1",
    date: "December 1",
    amount: 3100,
    note: "The mortgage paycheck — most of it is spoken for before the 15th.",
    // How this paycheck is assigned, so the two paychecks add to $3,100.
    assignment: [
      { label: "Bills due before the 15th", amount: 2274 },
      { label: "Envelopes (first half of the month)", amount: 500 },
      { label: "Debt minimums", amount: 235 },
      { label: "Savings jars", amount: 91 },
    ],
  },
  {
    id: "second",
    label: "Paycheck 2",
    date: "December 15",
    amount: 3100,
    note: "The spending paycheck — it funds the rest of the month and the extra debt payment.",
    assignment: [
      { label: "Bills due after the 15th", amount: 193 },
      { label: "Envelopes (second half of the month)", amount: 1600 },
      { label: "Debt minimums", amount: 230 },
      { label: "Extra debt payment", amount: 250 },
      { label: "Savings jars", amount: 827 },
    ],
  },
];

export const ENVELOPES = [
  { id: "groceries", name: "Groceries", budget: 700, spent: 412, spendStep: 38, hint: "a weekly shop" },
  { id: "transport", name: "Transport", budget: 420, spent: 268, spendStep: 25, hint: "a tank of gas" },
  { id: "dining", name: "Dining out", budget: 240, spent: 156, spendStep: 18, hint: "pizza night" },
  { id: "kids", name: "Kids", budget: 300, spent: 190, spendStep: 22, hint: "school lunch money" },
  { id: "fun", name: "Fun", budget: 180, spent: 120, spendStep: 15, hint: "movie tickets" },
  { id: "household", name: "Household", budget: 260, spent: 175, spendStep: 20, hint: "cleaning supplies" },
];

export const BILLS = [
  { id: "mortgage", name: "Mortgage", amount: 1850, day: 1, autopay: true },
  { id: "electric", name: "Electric", amount: 145, day: 5, autopay: false },
  { id: "water", name: "Water", amount: 68, day: 8, autopay: false },
  { id: "internet", name: "Internet", amount: 79, day: 10, autopay: true },
  { id: "car-insurance", name: "Car insurance", amount: 132, day: 12, autopay: false },
  { id: "phone", name: "Phone", amount: 110, day: 18, autopay: true },
  { id: "gym", name: "Gym", amount: 45, day: 20, autopay: false },
  { id: "streaming", name: "Streaming", amount: 38, day: 24, autopay: true },
];

export const DEBTS = [
  { id: "card", name: "Credit card", balance: 2400, apr: 24.0, minimum: 60 },
  { id: "student", name: "Student loan", balance: 5600, apr: 4.8, minimum: 95 },
  { id: "car", name: "Car loan", balance: 8900, apr: 6.9, minimum: 310 },
];

export const JARS = [
  { id: "emergency", name: "Emergency fund", target: 7500, saved: 3200, monthly: 450, targetDate: "September 2027" },
  { id: "holiday", name: "Family holiday", target: 2200, saved: 900, monthly: 180, targetDate: "July 2027" },
  { id: "car-jar", name: "New car", target: 4000, saved: 1200, monthly: 238, targetDate: "November 2027" },
  { id: "christmas", name: "Christmas", target: 600, saved: 150, monthly: 50, targetDate: "August 2027" },
];

// Payday dates in the planner month, for "due before next payday".
export const NEXT_PAYDAY_DAY = 15;
export const TODAY_DAY = 3;
