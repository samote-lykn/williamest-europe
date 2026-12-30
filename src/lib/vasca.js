// Le regole della vasca di Wesley, senza grafica. Lo stato si salva nel browser di chi gioca.
// Nessuna penalità: se non torni Wesley non sta male, si imbroncia e basta.
const ORA = 36e5, MIN = 6e4;
export const RITMO = { pancia: 100 / (20 * ORA), pulito: 100 / (40 * ORA), energia: 100 / (18 * ORA), sonno: 100 / (4 * MIN) };
export const MINIMO = 5, FATICA = 12, GIORNO_REGALO = "2027-01-16";
export const CIBI = { biscotto: { costo: 0, pancia: 18 }, suppli: { costo: 2, pancia: 35 }, gelato: { costo: 4, pancia: 25, coraggio: 1 } };
export const OGGETTI = {
  fiocco: { tipo: "cappello", costo: 8 }, marinaio: { tipo: "cappello", costo: 15 }, maschera: { tipo: "cappello", costo: 20 }, corona: { tipo: "cappello", costo: 30 }, alloro: { tipo: "cappello", costo: 0, regalo: true, dal: GIORNO_REGALO },
  margherita: { tipo: "cappello", costo: 10 },
  bottiglia: { tipo: "arredo", costo: 5 }, conchiglia: { tipo: "arredo", costo: 10 }, paperella: { tipo: "arredo", costo: 14 }, granchio: { tipo: "arredo", costo: 16 }, lampada: { tipo: "arredo", costo: 20 }, festone: { tipo: "arredo", costo: 22 }, colosseo: { tipo: "arredo", costo: 40, dal: GIORNO_REGALO },
  alga: { tipo: "arredo", costo: 6 }, corallo: { tipo: "arredo", costo: 12 }, castello: { tipo: "arredo", costo: 18 }, anfora: { tipo: "arredo", costo: 25 },
};
const tra = (x, a = 0, b = 100) => Math.min(b, Math.max(a, x)), num = (x, d) => (Number.isFinite(x) ? x : d);
export const nuovo = (ora) => ({ v: 1, t: ora, pancia: 60, pulito: 55, energia: 80, coraggio: 0, stelle: 5, dorme: false, broncio: 0, cocc: 0, ha: [], cappello: "", arredi: [], record: 0 });

/** Rimette in ordine quello che c'era nel browser: un salvataggio rovinato non blocca il gioco. */
export function leggi(testo, ora) {
  let s; try { s = JSON.parse(testo); } catch { /* si riparte */ }
  const n = nuovo(ora); if (!s || s.v !== 1) return n;
  for (const k of ["pancia", "pulito", "energia"]) n[k] = tra(num(s[k], n[k]), MINIMO);
  n.coraggio = tra(num(s.coraggio, 0)); for (const k of ["stelle", "record"]) n[k] = Math.max(0, Math.floor(num(s[k], 0)));
  n.t = Math.min(ora, num(s.t, ora)); n.cocc = Math.min(ora, num(s.cocc, 0)); n.broncio = tra(num(s.broncio, 0), 0, 3); n.dorme = s.dorme === true;
  n.ha = Object.keys(OGGETTI).filter((k) => Array.isArray(s.ha) && s.ha.includes(k));
  n.cappello = n.ha.includes(s.cappello) && OGGETTI[s.cappello].tipo === "cappello" ? s.cappello : "";
  n.arredi = n.ha.filter((k) => OGGETTI[k].tipo === "arredo" && Array.isArray(s.arredi) && s.arredi.includes(k));
  return n;
}
/** Fa passare il tempo fino a "ora". Dice se si è svegliato. */
export function passa(s, ora) {
  let dt = Math.max(0, ora - s.t), sveglio = false; s.t = ora;
  if (dt > 36 * ORA) s.broncio = 3;
  s.pancia = tra(s.pancia - dt * RITMO.pancia, MINIMO); s.pulito = tra(s.pulito - dt * RITMO.pulito, MINIMO);
  if (s.dorme) { const serve = (100 - s.energia) / RITMO.sonno; if (dt < serve) { s.energia += dt * RITMO.sonno; dt = 0; } else { s.energia = 100; s.dorme = false; sveglio = true; s.coraggio = tra(s.coraggio + 2); dt -= serve; } }
  s.energia = tra(s.energia - dt * RITMO.energia, MINIMO);
  return sveglio;
}
export function mangia(s, cibo) {
  const c = CIBI[cibo]; if (s.dorme) return "dorme"; if (s.pancia >= 97) return "pieno"; if (s.stelle < c.costo) return "stelle";
  if (s.pancia < 70) s.coraggio = tra(s.coraggio + 1);
  s.stelle -= c.costo; s.pancia = tra(s.pancia + c.pancia); s.coraggio = tra(s.coraggio + (c.coraggio || 0)); return "";
}
/** Un colpo di spugna. Vero quando è diventato tutto pulito. */
export function strofina(s, quanto) { const prima = s.pulito; s.pulito = tra(prima + quanto); if (prima < 100 && s.pulito === 100) { s.coraggio = tra(s.coraggio + 2); return true; } return false; }
export function coccola(s, ora) { if (s.broncio) { s.broncio--; return s.broncio ? "broncio" : "pace"; } if (ora - s.cocc > 30e3) { s.cocc = ora; s.coraggio = tra(s.coraggio + 1); } return "felice"; }
export const puoTuffarsi = (s) => !s.dorme && s.energia >= FATICA + MINIMO;
export function fineTuffo(s, metri, stelle) { s.energia = tra(s.energia - FATICA, MINIMO); s.pulito = tra(s.pulito - 4, MINIMO); s.stelle += stelle; s.coraggio = tra(s.coraggio + Math.min(8, Math.floor(metri / 25))); const r = metri > s.record; if (r) s.record = metri; return r; }
/** Alcuni oggetti si sbloccano solo dal giorno del fanmeet. */
export const chiuso = (k, giorno) => !!OGGETTI[k].dal && giorno < OGGETTI[k].dal;
export function prendi(s, k, giorno) {
  const o = OGGETTI[k];
  if (!s.ha.includes(k)) { if (chiuso(k, giorno)) return "attesa"; if (s.stelle < o.costo) return "stelle"; s.stelle -= o.costo; s.ha.push(k); if (o.tipo === "cappello") s.cappello = k; else s.arredi.push(k); return "nuovo"; }
  if (o.tipo === "cappello") s.cappello = s.cappello === k ? "" : k; else s.arredi = s.arredi.includes(k) ? s.arredi.filter((x) => x !== k) : [...s.arredi, k];
  return "";
}
export const umore = (s) => (s.dorme ? "dorme" : s.broncio ? "broncio" : s.pancia < 25 ? "fame" : s.pulito < 25 ? "sporco" : s.energia < 25 ? "stanco" : "bene");
