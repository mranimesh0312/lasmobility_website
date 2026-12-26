/**
 * The example rental the page follows. One set of values, used on every drawn
 * screen and in the copy beside it, so the numbers always agree.
 *
 * Nothing here is a real customer, person or vehicle. The customer is named by
 * role, the driver by initial and surname, and the sums follow the product's
 * own pricing rules: daily rate x billable days, tax on every line, an advance
 * as a share of the total, excess distance and fuel worked out at return.
 */
export const R = {
  booking: "RNT-000184",
  agreement: "AGR-000127",
  invoice: "INV-000164",
  receiptAdvance: "RCP-000311",
  receiptDeposit: "RCP-000312",
  receiptBalance: "RCP-000327",

  customer: "Corporate customer",
  customerNo: "CUS-000042",
  driver: "S. Rao",
  licence: "DL \u2022\u2022\u2022\u2022 5318",

  plate: "HR 26 DK 4471",
  model: "Hatchback",

  pickup: "Tue 05 Jan, 08:00",
  pickupActual: "Tue 05 Jan, 08:15",
  due: "Fri 08 Jan, 18:00",
  returned: "Fri 08 Jan, 18:05",

  /* 4 billable days at 1,800, one extra at 150 a day, tax at 18%. */
  daily: "\u20B97,200.00",
  extra: "\u20B9600.00",
  subtotal: "\u20B97,800.00",
  tax: "\u20B91,404.00",
  total: "\u20B99,204.00",
  deposit: "\u20B95,000.00",
  advance: "\u20B92,301.00",
  balanceOnRent: "\u20B96,903.00",

  /* Return: 78 km over the 1,000 km allowance at 10 a km, fuel 15% short at 50 a
     point, one damage charge. Shown with tax, as the product's ledger totals do. */
  excess: "\u20B9920.40",
  fuel: "\u20B9885.00",
  damage: "\u20B91,770.00",
  finalTotal: "\u20B912,779.40",
  finalBalance: "\u20B910,478.40",
} as const;
