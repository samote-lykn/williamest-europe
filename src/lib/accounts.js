// The fan project accounts: summed in cents, so there are no rounding errors.
export const TYPES = ["gifts", "activities", "other"];
const cents = (v, label) => { if (typeof v.amount !== "number" || !Number.isFinite(v.amount) || v.amount <= 0) throw new Error(`Importo non valido in "${label}": scrivi un numero con il punto, per esempio 12.5`); return Math.round(v.amount * 100); };
export function totals(income, expenses) {
  const sum = (x, n) => x.reduce((s, v) => s + cents(v, v[n]), 0), raised = sum(income, "source"), spent = sum(expenses, "item");
  for (const s of expenses) if (!TYPES.includes(s.type)) throw new Error(`Tipo non valido in "${s.item}": usa ${TYPES.join(", ")}`);
  return { raised: raised / 100, spent: spent / 100, left: (raised - spent) / 100, byType: TYPES.map((type) => ({ type, total: sum(expenses.filter((s) => s.type === type), "item") / 100 })).filter((x) => x.total) };
}
export const euro = (n, l) => new Intl.NumberFormat(l === "it" ? "it-IT" : "en-GB", { style: "currency", currency: "EUR" }).format(n);
