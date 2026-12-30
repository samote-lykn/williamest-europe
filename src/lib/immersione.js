// L'immersione della home: un metro = un giorno. Usato sia nella build sia nel browser,
// perché "oggi" lo decide il giorno in cui si guarda il sito.
import { ROMA } from "./dati.js";
import { T } from "./testi.js";

const GIORNO = 864e5;
export const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Oggi in Italia, "2027-01-05". */
export const oggi = (d = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(d);
export const giorni = (da, a) => Math.round((Date.parse(a) - Date.parse(da)) / GIORNO);
const LOC = { it: "it-IT", en: "en-GB" };
const fmt = (d, l, o) => new Intl.DateTimeFormat(LOC[l], { ...o, timeZone: "UTC" }).format(new Date(d));
export const dataBreve = (d, l) => fmt(d, l, { day: "numeric", month: l === "en" ? "short" : "long" });
export const dataCorta = (d, l) => fmt(d, l, { day: "numeric", month: "short" });
export const dataLunga = (d, l) => fmt(d, l, { weekday: "long", day: "numeric", month: "long" });
/** L'attività nella lingua chiesta; quello che manca resta in italiano. */
export const inLingua = (a, l) => (l === "it" ? a : { ...a, ...a.en });

/** Gli strati della home, dalla superficie al fondo. m = profondità, salto = metri dallo strato sopra. */
export function strati(tutte, adesso, messaggi, l = "it") {
  const t = T[l], attivita = tutte.map((a) => inLingua(a, l)), giu = giorni(adesso, ROMA.data), out = [];
  const add = (s) => out.push({ salto: 0, ...s });
  if (giu < 0) add({ m: 0, sotto: t.oggi, titolo: t.dopo, testo: t.grazie, link: ["fanproject/", t.fan] });
  else {
    const oggiFan = giu ? attivita.filter((a) => a.data === adesso) : [];
    add({ m: 0, sotto: t.oggi, titolo: !giu ? t.eOggi : oggiFan.length ? oggiFan.map((a) => a.titolo).join(", ") : t.galleggia,
      testo: !giu ? t.buon : t.giu(t.metro(giu)), ...(oggiFan.length && { link: ["fanproject/", t.partecipa], rosso: true }) });
    const prossime = attivita.filter((a) => a.data > adesso && a.data <= ROMA.data).sort((a, b) => a.data.localeCompare(b.data));
    let prima = 0;
    for (const a of prossime) {
      const m = giorni(adesso, a.data);
      add({ m, salto: m - prima, sotto: dataBreve(a.data, l), titolo: a.titolo, testo: [a.testo, a.luogo].filter(Boolean).join(" "), link: ["fanproject/", t.partecipa], rosso: true });
      prima = m;
    }
    if (!prossime.length && giu && !oggiFan.length) {
      prima = Math.floor(giu / 2);
      add({ m: prima, senzaMetri: true, salto: prima, sotto: t.diRoma, titolo: t.fan, testo: t.fanT, link: ["fanproject/", t.scopri], rosso: true });
    }
    add({ m: giu, salto: giu - prima, sotto: dataBreve(ROMA.data, l), titolo: ROMA.nome, testo: t.jib(ROMA.luogo), link: ["roma/", t.tuttoRoma] });
  }
  if (messaggi) add({ m: out.at(-1).m, fondo: true, titolo: t.bott, testo: t.bottT, link: ["westies/", t.leggi] });
  return out;
}

export function html(lista, base, l = "it") {
  const t = T[l];
  return lista.map((s, i) => `<section class="strato" data-m="${s.m}" style="--p:${lista.length > 1 ? Math.round((i / (lista.length - 1)) * 100) : 0}%">
${s.salto ? `<div class="metri" style="--n:${s.salto}" aria-hidden="true"></div>` : ""}<div class="tappa"><p class="quota">${s.fondo ? t.fondo : s.senzaMetri ? t.prima : `${s.m} m`}${s.sotto ? `<small>${esc(s.sotto)}</small>` : ""}</p>
<div><h2>${esc(s.titolo)}</h2><p>${esc(s.testo)}</p>${s.link ? `<a class="bt${s.rosso ? " rosso" : ""}" href="${base}${s.link[0]}">${esc(s.link[1])}</a>` : ""}</div></div></section>`).join("\n");
}
