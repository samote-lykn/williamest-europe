// I conti del fanproject: si sommano in centesimi, così non ci sono errori di arrotondamento.
export const TIPI = ["regali", "attivita", "altro"];
const cent = (v, nome) => { if (typeof v.importo !== "number" || !Number.isFinite(v.importo) || v.importo <= 0) throw new Error(`Importo non valido in "${nome}": scrivi un numero con il punto, per esempio 12.5`); return Math.round(v.importo * 100); };
export function conti(entrate, spese) {
  const somma = (x, n) => x.reduce((s, v) => s + cent(v, v[n]), 0), raccolti = somma(entrate, "fonte"), spesi = somma(spese, "voce");
  for (const s of spese) if (!TIPI.includes(s.tipo)) throw new Error(`Tipo non valido in "${s.voce}": usa ${TIPI.join(", ")}`);
  return { raccolti: raccolti / 100, spesi: spesi / 100, resta: (raccolti - spesi) / 100, perTipo: TIPI.map((tipo) => ({ tipo, totale: somma(spese.filter((s) => s.tipo === tipo), "voce") / 100 })).filter((x) => x.totale) };
}
export const euro = (n, l) => new Intl.NumberFormat(l === "it" ? "it-IT" : "en-GB", { style: "currency", currency: "EUR" }).format(n);
