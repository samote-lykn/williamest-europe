// Pannello, come quello di LYKN Italia: dashboard, tabelle con filtri e selezione, riquadro di modifica, conferma prima di ogni azione, barra «Pubblica ora».
// I contenuti del fanproject stanno in un solo documento (sito/contenuti), i messaggi nella raccolta messages.
import { firebase } from "../firebase.js"; import { ROMA } from "../../lib/dati.js"; import { T } from "../../lib/testi.js"; import { conti, euro as eur } from "../../lib/conti.js"; import { esc, oggi, giorni, dataLunga, dataCorta } from "../../lib/immersione.js";
import { ico, ib, bt, lt } from "../../lib/icone.js"; import { mountTable } from "./tabella.js";

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const { fb: FB, base: BASE, azioni: AZIONI } = document.body.dataset, config = JSON.parse(FB || "null"), t = T.it;
const $main = $("#main-in"), $sec = $("#sec"), $tools = $("#strumenti");
const euro = (n) => eur(n, "it"), plur = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`, taglia = (s, n) => (s.length > n ? s.slice(0, n) + "…" : s);
new ResizeObserver(([e]) => document.documentElement.style.setProperty("--top-h", `${Math.round(e.target.getBoundingClientRect().height)}px`)).observe($("header.top"));

// ---------- Sezioni: aggiungere un campo qui lo fa comparire nel riquadro di modifica ----------
// campo: [chiave, etichetta, tipo, obbligatorio]. Tipo: "area", "euro", "date", "time", "url" oppure un elenco di scelte.
const testo = (k, label, o = {}) => ({ k, label, by: "text", cell: (d) => esc(d[k] || ""), sort: (d) => d[k], f: { type: "text", test: (d, v) => `${d[k] || ""} ${d.en?.[k] || ""}`.toLowerCase().includes(v.trim().toLowerCase()) }, ...o });
const nomeCol = (k, label) => testo(k, label, { main: true, cell: (d) => `<strong>${esc(d[k])}</strong>` });
const scelta = (k, label, map, o = {}) => ({ k, label, by: "text", cell: (d) => esc(map[d[k]] || ""), sort: (d) => map[d[k]], f: { type: "multi", options: () => Object.entries(map), test: (d, v) => v.includes(d[k]) }, ...o });
const giorno = (label = "Data", vuota = "") => ({ k: "data", label, by: "date", w: "170px", cell: (d) => (d.data ? `${esc(dataCorta(d.data, "it"))} ${d.data.slice(0, 4)}${d.ora ? `<small>ore ${esc(d.ora)}</small>` : ""}` : `<span class="muted">${vuota}</span>`), sub: (d) => (d.data ? `${dataCorta(d.data, "it")} ${d.data.slice(0, 4)}${d.ora ? `, ore ${d.ora}` : ""}` : vuota), sort: (d) => (d.data ? Date.parse(d.data) : null), f: { type: "range", day: (d) => d.data || "" } });
const importo = { k: "importo", label: "Importo", by: "num", w: "130px", cell: (d) => euro(d.importo), sort: (d) => d.importo };
const prova = { k: "prova", label: "Prova", by: "text", w: "110px", wide: true, cell: (d) => (d.prova ? `<a href="${esc(d.prova)}" target="_blank" rel="noopener">Apri</a>` : `<span class="tb-miss">Manca</span>`), sub: (d) => (d.prova ? "" : "senza prova"), sort: (d) => (d.prova ? "b" : "a"), f: { type: "one", options: () => [["no", "Manca"], ["si", "C'è"]], test: (d, v) => !d.prova === (v === "no") } };
const manca = (k, d) => S[k].en.some((c) => d[c] && !d.en?.[c]);
const inglese = (k) => ({ k: "en", label: "Inglese", by: "text", w: "112px", wide: true, cell: (d) => (manca(k, d) ? `<span class="tb-miss">Manca</span>` : `<span class="tb-ok">✓<span class="sr"> C'è</span></span>`), sub: (d) => (manca(k, d) ? "senza inglese" : ""), sort: (d) => (manca(k, d) ? "a" : "b"), f: { type: "one", options: () => [["no", "Manca"], ["si", "C'è"]], test: (d, v) => manca(k, d) === (v === "no") } });
const S = {
  dashboard: { label: "Dashboard" }, messaggi: { label: "Messaggi" },
  attivita: { label: "Attività", nuovo: "Nuova attività", uno: "attività", tanti: "attività", nome: "titolo", en: ["titolo", "luogo", "testo", "come"], sort: ["data", "asc"],
    campi: [["titolo", "Titolo", "", 1], ["data", "Data (vuota = da definire)", "date"], ["ora", "Ora", "time"], ["luogo", "Luogo"], ["testo", "Che cos'è", "area", 1], ["come", "Come si partecipa", "area"], ["link", "Link", "url"]],
    cols: () => [giorno("Data", "da definire"), nomeCol("titolo", "Titolo"), testo("luogo", "Luogo", { w: "24%", wide: true }), inglese("attivita")] },
  regali: { label: "Regali", nuovo: "Nuovo regalo", uno: "regalo", tanti: "regali", nome: "titolo", en: ["titolo", "testo"], sort: ["titolo", "asc"],
    campi: [["titolo", "Titolo", "", 1], ["per", "Per chi è", t.dest], ["stato", "A che punto è", t.stato], ["testo", "Che cos'è", "area", 1]],
    cols: () => [nomeCol("titolo", "Titolo"), scelta("per", "Per chi è", t.dest, { w: "190px" }), scelta("stato", "A che punto è", t.stato, { w: "180px" }), inglese("regali")] },
  entrate: { label: "Raccolta fondi", nuovo: "Nuova entrata", uno: "entrata", tanti: "entrate", nome: "fonte", en: ["fonte"], sort: ["data", "desc"], conti: true,
    campi: [["fonte", "Fonte (senza i nomi di chi dona)", "", 1], ["data", "Data", "date"], ["importo", "Importo in euro", "euro", 1], ["prova", "Link alla prova", "url"]],
    cols: () => [giorno(), nomeCol("fonte", "Fonte"), importo, prova, inglese("entrate")] },
  spese: { label: "Spese", nuovo: "Nuova spesa", uno: "spesa", tanti: "spese", nome: "voce", en: ["voce"], sort: ["data", "desc"], conti: true,
    campi: [["voce", "Voce", "", 1], ["tipo", "Per", t.tipi], ["data", "Data", "date"], ["importo", "Importo in euro", "euro", 1], ["prova", "Link allo scontrino (copri i dati personali)", "url"]],
    cols: () => [giorno(), nomeCol("voce", "Voce"), scelta("tipo", "Per", t.tipi, { w: "130px", wide: true }), importo, prova, inglese("spese")] },
  raccolta: { label: "Link e obiettivo", en: ["avanzo"], campi: [["link", "Link per contribuire", "url"], ["obiettivo", "Obiettivo in euro (vuoto = non si mostra)", "euro"], ["avanzo", "Che cosa farete con quello che resta", "area"]] },
};
const LISTE = ["attivita", "regali", "entrate", "spese"];

let fb, doc, user, dati, versione = 0, msgs = [], ora = "dashboard", appenaEntrata = false, online = null, inAttesa = 0;
const filtri = {}, fMsg = { stato: "attesa", per: "", q: "" }, sel = new Set(); let mostrati = [];

// ---------- Firebase ----------
async function caricaDati() { const d = await fb.fs.getDoc(doc); versione = d.exists() ? d.data().versione : 0; dati = { attivita: [], regali: [], entrate: [], spese: [], raccolta: {}, ...(d.exists() ? JSON.parse(d.data().json) : {}) }; }
/** Salva tutto il documento, solo se nessun'altra finestra ha salvato nel frattempo. */
async function salva(cambio) {
  const nuovi = { ...dati, ...cambio, salvato: new Date().toISOString() }; conti(nuovi.entrate, nuovi.spese);
  if (cambio.entrate || cambio.spese) nuovi.raccolta = { ...nuovi.raccolta, aggiornato: oggi() };
  await fb.fs.runTransaction(fb.db, async (tr) => { const d = await tr.get(doc); if ((d.exists() ? d.data().versione : 0) !== versione) throw new Error("i contenuti sono cambiati da un'altra finestra. Ricarica la pagina e riprova."); tr.set(doc, { json: JSON.stringify(nuovi), versione: versione + 1 }); });
  versione++; dati = nuovi; pubblicazione(true);
}
const statoDi = (m) => (m.approved ? "si" : m.hidden ? "no" : "attesa"), STATI = { attesa: "Da approvare", si: "Pubblicati", no: "Nascosti" };
async function caricaMsg() { const q = await fb.fs.getDocs(fb.fs.query(fb.fs.collection(fb.db, "messages"), fb.fs.orderBy("createdAt", "desc"))); msgs = q.docs.map((d) => ({ ...d.data(), id: d.id, quando: d.data().createdAt?.toDate?.() })); conta(); }
function conta() { inAttesa = msgs.filter((m) => statoDi(m) === "attesa").length; $$("[data-badge]").forEach((b) => { b.hidden = !inAttesa; b.textContent = inAttesa; b.setAttribute("aria-label", `${inAttesa} da approvare`); }); }
/** Cambia o elimina i messaggi, a gruppi: Firestore accetta fino a 500 operazioni per volta. */
async function cambiaMsg(ids, come) {
  for (let i = 0; i < ids.length; i += 400) { const b = fb.fs.writeBatch(fb.db); ids.slice(i, i + 400).forEach((id) => { const r = fb.fs.doc(fb.db, "messages", id); come === "elimina" ? b.delete(r) : b.update(r, { approved: come === "si", hidden: come === "no" }); }); await b.commit(); }
  if (come === "elimina") msgs = msgs.filter((m) => !ids.includes(m.id)); else msgs.forEach((m) => { if (ids.includes(m.id)) Object.assign(m, { approved: come === "si", hidden: come === "no" }); });
  conta();
}
const vers = async () => { try { online = await (await fetch(BASE + "build.json", { cache: "no-store" })).json(); } catch { online = null; } };

// ---------- Accesso ----------
if (config) avvia().catch((e) => { console.error(e); $main.innerHTML = `<p>Non riesco a collegarmi a Firebase: ${esc(e.message)}</p>`; });
else $main.innerHTML = `<p class="card narrow">Firebase non è ancora attivo: segui il README, alla voce «Pubblicare».</p>`;
async function avvia() { fb = await firebase(config, true); doc = fb.fs.doc(fb.db, "sito", "contenuti"); fb.au.onAuthStateChanged(fb.auth, (u) => (u ? guscio(u) : accesso())); }
const vaiAlSito = () => lt("external", "Vai al sito", BASE, 'target="_blank" rel="noopener"', "ghost", "Apre il sito in una nuova scheda");
function accesso(err = "") {
  user = null; $sec.textContent = "Accesso admin"; $("#nav").innerHTML = $("#pops").innerHTML = ""; $("#dock").hidden = true; document.body.classList.remove("has-sel"); $tools.innerHTML = vaiAlSito();
  $main.innerHTML = `<form class="card narrow"><label>Email<input name="email" type="email" required autocomplete="username" spellcheck="false"></label><label>Password<input name="password" type="password" required autocomplete="current-password"></label><div class="actions">${bt("login", "Entra", "", "", "submit")}</div><p class="muted" role="alert">${esc(err)}</p></form>`;
  $("form", $main).onsubmit = async (e) => { e.preventDefault(); const f = new FormData(e.target); appenaEntrata = true; try { await fb.au.signInWithEmailAndPassword(fb.auth, f.get("email"), f.get("password")); } catch { appenaEntrata = false; accesso("Email o password non corrette. Riprova, oppure reimposta la password dalla console Firebase."); } };
}
async function guscio(u) {
  user = u; const h = location.hash.slice(1); ora = !appenaEntrata && S[h] ? h : "dashboard";
  $tools.innerHTML = vaiAlSito() + bt("logout", "Esci", "data-esci");
  $("[data-esci]").onclick = async () => { if (await chiedi("Vuoi uscire dal pannello?", "Esci", "logout")) { history.replaceState(null, "", location.pathname); fb.au.signOut(fb.auth); } };
  $main.innerHTML = `<div id="panel"><p class="muted">Caricamento…</p></div><dialog class="editor" id="editor" aria-labelledby="ed-title"></dialog><div class="publish" id="publish" role="region" aria-label="Pubblicazione"></div><div class="publish selbar" id="selbar" role="region" aria-label="Elementi selezionati" hidden></div>`;
  $("#dock").hidden = false; menu();
  try { await Promise.all([caricaDati(), caricaMsg(), vers()]); } catch (e) {
    console.error(e); const perm = /permission/i.test(e.code + e.message);
    $("#panel").innerHTML = `<p>${perm ? `Le regole di Firestore non riconoscono questo account. Il tuo UID è <code>${esc(u.uid)}</code>: lancia <code>npm run regole --</code> con gli UID di tutte le persone che usano il pannello, separati da uno spazio, e pubblica le regole nella console Firebase.` : `Errore: ${esc(e.message)}`}</p>`; return;
  }
  pubblicazione(); vai(ora);
}

// ---------- Conferma prima di ogni azione ----------
function chiedi(domanda, ok = "Conferma", icona = "check") {
  return new Promise((fatto) => {
    const d = document.createElement("dialog"), prima = document.activeElement; d.className = "ask"; d.setAttribute("aria-labelledby", "ask-q");
    d.innerHTML = `<form method="dialog" class="ask-in"><p id="ask-q">${esc(domanda)}</p><div class="actions">${bt("close", "Annulla", 'value="no" data-no', "ghost", "submit")}${bt(icona, ok, 'value="ok"', "", "submit")}</div></form>`;
    document.body.append(d); d.onclose = () => { fatto(d.returnValue === "ok"); d.remove(); if (prima?.isConnected) prima.focus(); };
    d.showModal(); $("[data-no]", d).focus(); // il fuoco su "Annulla": Invio per sbaglio non fa danni
  });
}

// ---------- Menu: barra su computer, menu in basso su iPad e telefono ----------
const CONTI = [["entrate", "conti", "Raccolta fondi", "Le entrate e da dove arrivano"], ["spese", "spesa", "Spese", "Voce per voce, con gli scontrini"], ["raccolta", "gear", "Link e obiettivo", "Dove si contribuisce e quanto serve"]];
let aperto = null;
function chiudiSub(fuoco) { if (!aperto) return; const b = aperto; aperto = null; $("#" + b.dataset.sub).hidden = true; b.setAttribute("aria-expanded", "false"); if (fuoco) b.focus(); }
function apriSub(b) { chiudiSub(); const x = $("#" + b.dataset.sub); x.hidden = false; b.setAttribute("aria-expanded", "true"); aperto = b; if (x.classList.contains("pop")) { const r = b.getBoundingClientRect(), w = x.offsetWidth; x.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + "px"; } }
document.addEventListener("click", (e) => { if (aperto && !e.target.closest(".tendina,[data-sub]")) chiudiSub(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") chiudiSub(true); });
document.addEventListener("focusin", (e) => { if (aperto && !e.target.closest(".tendina") && e.target !== aperto) chiudiSub(); });
addEventListener("resize", () => chiudiSub()); addEventListener("hashchange", () => { const h = location.hash.slice(1); if (user && dati && S[h] && h !== ora) vai(h); });
function menu() {
  aperto = null; const cur = (k) => (k === ora ? 'aria-current="page"' : ""), on = CONTI.some(([k]) => k === ora) ? "on" : "", badge = `<span class="badge" data-badge ${inAttesa ? "" : "hidden"} aria-label="${inAttesa} da approvare">${inAttesa}</span>`;
  const voci = CONTI.map(([k, i, n, d]) => `<a href="#${k}" ${cur(k)}><i>${ico(i)}</i><b>${n}</b><small>${d}</small></a>`).join(""), V = [["dashboard", "home", "Dashboard"], ["messaggi", "bottiglia", "Messaggi"], ["attivita", "cal", "Attività"], ["regali", "regalo", "Regali"]];
  $("#nav").innerHTML = `<ul>${V.map(([k, i, n]) => `<li><a href="#${k}" ${cur(k)}>${ico(i)}${n}${k === "messaggi" ? badge : ""}</a></li>`).join("")}<li class="dd"><button type="button" class="${on}" aria-expanded="false" aria-controls="dd-conti" data-sub="dd-conti">${ico("conti")}Conti${ico("caret", "ico caret")}</button><div class="tendina dd-menu" id="dd-conti" hidden>${voci}</div></li></ul>`;
  $("#dock").innerHTML = V.map(([k, i, n]) => `<a href="#${k}" ${cur(k)}><span class="d-ic">${ico(i)}${k === "messaggi" ? badge : ""}</span>${n}</a>`).join("") + `<button type="button" class="${on}" aria-expanded="false" aria-controls="pop-conti" data-sub="pop-conti"><span class="d-ic">${ico("conti")}</span>Conti</button>`;
  $("#pops").innerHTML = `<div class="tendina pop" id="pop-conti" hidden>${voci}</div>`;
  $$("[data-sub]").forEach((b) => (b.onclick = () => (aperto === b ? chiudiSub() : apriSub(b)))); $$(".tendina a").forEach((a) => a.addEventListener("click", () => chiudiSub()));
}
function vai(k, f) { ora = k; if (f) k === "messaggi" ? Object.assign(fMsg, f) : (filtri[k] = f); history.replaceState(null, "", "#" + k); $sec.textContent = S[k].label; document.title = `${S[k].label} | Pannello`; menu(); togliSel(); scrollTo({ top: 0 }); disegna(); }
function disegna() { const p = $("#panel"); ora === "dashboard" ? dashboard(p) : ora === "messaggi" ? messaggi(p) : ora === "raccolta" ? raccolta(p) : lista(p, ora); }
const nota = (s) => { const m = $("#list-msg"); if (m) m.textContent = s; };

// ---------- Barra «Pubblica ora» ----------
const daPubblicare = () => versione > (online?.versione || 0), pubblicaOra = () => lt("publish", "Pubblica ora", AZIONI, 'target="_blank" rel="noopener"', "", "Pubblica ora (apre GitHub)");
function pubblicazione(salvato) {
  const q = online?.pubblicato ? new Date(online.pubblicato).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" }) : "sconosciuta";
  $("#publish").innerHTML = `<div class="publish-in"><p role="status"><strong>${salvato ? "Salvato. Sarà online entro un'ora." : "Pubblicazione"}</strong> <span class="muted">Ultima: ${esc(q)}<span class="lungo">. Le modifiche vanno online da sole entro un'ora.</span></span><span class="muted lungo sotto">Il pulsante apre GitHub: premi <em>Run workflow</em>, il sito si aggiorna in circa 2 minuti.</span></p>${pubblicaOra()}</div>`;
}

// ---------- Selezione multipla ----------
const selBox = (d, nome) => `<label class="sel-box"><input type="checkbox" data-sel="${esc(d.id)}" aria-label="Seleziona ${esc(nome)}"></label>`;
function togliSel() { sel.clear(); $$("[data-sel]").forEach((c) => (c.checked = false)); barraSel(); }
function barraSel() {
  const b = $("#selbar"), n = sel.size, tutti = $$("[data-sel]"); if (!b) return;
  $$("[data-sel-all]").forEach((a) => { a.checked = n > 0 && n === tutti.length; a.indeterminate = n > 0 && n < tutti.length; }); document.body.classList.toggle("has-sel", n > 0); b.hidden = !n;
  b.innerHTML = !n ? "" : `<div class="publish-in"><p><strong>${plur(n, "selezionato", "selezionati")}</strong></p><span class="row-actions">${bt("close", "Deseleziona", "data-via")}${ora === "messaggi" ? bt("check", `Approva (${n})`, "data-blocco=si") + bt("hide", `Nascondi (${n})`, "data-blocco=no") : ""}${bt("trash", `Elimina (${n})`, "data-blocco=elimina", "")}</span></div>`;
  if (!n) return; $("[data-via]", b).onclick = togliSel; $$("[data-blocco]", b).forEach((x) => (x.onclick = () => (ora === "messaggi" ? azioneMsg([...sel], x.dataset.blocco) : elimina([...sel]))));
}
function legaSel(r) { $$("[data-sel]", r).forEach((c) => (c.onchange = () => { c.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel); barraSel(); })); $$("[data-sel-all]").forEach((a) => (a.onchange = () => { $$("[data-sel]").forEach((c) => { c.checked = a.checked; a.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel); }); barraSel(); })); }

// ---------- Liste: attività, regali, entrate, spese ----------
const vuoto = (s) => `<p class="muted empty">${s}</p>`;
function lista(p, k) {
  const s = S[k], docs = dati[k].map((d, i) => ({ ...d, id: String(i) })), c = s.conti && conti(dati.entrate, dati.spese); filtri[k] ||= {};
  p.innerHTML = `${c ? `<dl class="somme"><div><dt>Raccolti</dt><dd>${euro(c.raccolti)}</dd></div><div><dt>Spesi</dt><dd>${euro(c.spesi)}</dd></div><div><dt>${c.resta < 0 ? "Mancano" : "Restano"}</dt><dd>${euro(Math.abs(c.resta))}</dd></div></dl>` : ""}<div class="toolbar tb-tools"><span class="row-actions">${bt("filter", "Filtri", "data-tfilters")}${bt("plus", s.nuovo, "data-nuovo", "")}</span></div><div class="tb-info" id="tb-info"></div><p class="muted form-msg" id="list-msg" role="status" aria-live="polite"></p><div id="results"></div>`;
  $("[data-nuovo]", p).onclick = () => modifica(k);
  const viva = mountTable($("#results"), { col: k, def: { label: s.label, sort: s.sort, cols: s.cols() }, st: filtri[k], docs, info: $("#tb-info"), openDialog: riquadro, selBox: (d) => selBox(d, d[s.nome]), nameOf: (d) => d[s.nome],
    actions: (d, n) => ib("edit", `Modifica ${n}`, `data-mod="${d.id}"`) + ib("trash", `Elimina ${n}`, `data-via="${d.id}"`), emptyMsg: () => vuoto(docs.length ? "Nessun risultato con questi filtri." : `Ancora vuoto: usa «${s.nuovo}» per cominciare.`), onList: () => togliSel(),
    onRows: (b) => { legaSel(b); $$("[data-mod]", b).forEach((x) => (x.onclick = () => modifica(k, +x.dataset.mod))); $$("[data-via]", b).forEach((x) => (x.onclick = () => elimina([x.dataset.via]))); } });
  $(".toolbar [data-tfilters]", p).onclick = viva.allFilters; viva.setCalendar(null);
}
async function elimina(ids) {
  const k = ora, s = S[k], quali = ids.map((i) => dati[k][i]), nomi = quali.slice(0, 5).map((d) => `«${d[s.nome]}»`).join(", ") + (quali.length > 5 ? ` e altri ${quali.length - 5}` : "");
  if (!(await chiedi(`Eliminare ${plur(ids.length, s.uno, s.tanti)}? ${nomi}. ${ids.length === 1 ? "Sparirà" : "Spariranno"} dal sito alla prossima pubblicazione. Non si può annullare.`, "Elimina", "trash"))) return;
  try { await salva({ [k]: dati[k].filter((_, i) => !ids.includes(String(i))) }); togliSel(); disegna(); nota(`Eliminato: ${nomi}.`); } catch (e) { console.error(e); nota(`Non eliminato: ${e.message}`); }
}

// ---------- Riquadro di modifica: a destra su computer, a tutto schermo su telefono ----------
function riquadro(titolo, corpo, piede, { guardia } = {}) {
  const d = $("#editor"), prima = document.activeElement;
  d.innerHTML = `<form class="ed-form" novalidate><header class="ed-head"><h2 id="ed-title">${esc(titolo)}</h2>${ib("close", "Chiudi", "data-ed-x")}</header><div class="ed-body">${corpo}</div><footer class="ed-foot"><p class="muted form-msg" role="status" aria-live="polite"></p>${piede}</footer></form>`;
  const chiudi = async () => { if (!guardia || (await guardia())) d.close(); };
  $$("[data-ed-x],[data-ed-cancel]", d).forEach((b) => (b.onclick = chiudi)); d.oncancel = (e) => { if (e.target === d) { e.preventDefault(); chiudi(); } }; d.onclose = (e) => { if (e.target === d && prima?.isConnected) prima.focus(); };
  d.showModal(); $(".ed-body :is(input,select,textarea,button)", d)?.focus(); return d;
}
function campo([k, n, tipo = "", obb], v, pre = "") {
  const a = `name="${pre + k}" ${obb ? "required" : ""}`, x = esc(v ?? "");
  const el = typeof tipo === "object" ? `<select ${a}>${Object.entries(tipo).map(([c, l]) => `<option value="${c}" ${c === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>` : tipo === "area" ? `<textarea ${a} rows="4">${x}</textarea>` : tipo === "euro" ? `<input ${a} type="number" step="0.01" min="${obb ? "0.01" : "0"}" inputmode="decimal" value="${x}">` : `<input ${a} type="${tipo || "text"}" ${tipo === "url" ? 'pattern="https://.*" placeholder="https://"' : ""} value="${x}">`;
  return `<label><span>${esc(n)}${obb || typeof tipo === "object" ? "" : " <small>facoltativo</small>"}</span>${el}</label>`;
}
const modulo = (k, x = {}) => S[k].campi.map((c) => campo(c, x[c[0]])).join("") + `<fieldset class="inglese"><legend>In inglese</legend><p class="muted">Se lasci vuoto, la pagina inglese mostra il testo italiano.</p>${S[k].en.map((e) => { const c = S[k].campi.find((y) => y[0] === e); return campo([e, c[1].replace(/ \(.*/, ""), c[2] === "area" ? "area" : ""], x.en?.[e], "en."); }).join("")}</fieldset>`;
function leggi(k, form) { const y = {}, en = {}; for (const [n, v] of new FormData(form)) { const q = v.trim(); if (!q) continue; if (n.startsWith("en.")) en[n.slice(3)] = q; else y[n] = S[k].campi.find((c) => c[0] === n)[2] === "euro" ? Math.round(+q * 100) / 100 : q; } if (Object.keys(en).length) y.en = en; return y; }
function modifica(k, i) {
  const s = S[k], x = i === undefined ? undefined : dati[k][i]; let toccato = false;
  const d = riquadro(x ? `Modifica ${s.uno}` : s.nuovo, modulo(k, x), bt("close", "Annulla", "data-ed-cancel") + bt("save", "Salva", "data-save", "", "submit"), { guardia: async () => !toccato || chiedi("Chiudere senza salvare le modifiche?", "Chiudi senza salvare", "close") });
  const f = $("form", d), m = $(".form-msg", f), b = $("[data-save]", f); f.oninput = () => (toccato = true);
  f.onsubmit = async (e) => {
    e.preventDefault(); if (!f.reportValidity()) return; const y = leggi(k, f), n = y[s.nome];
    if (!(await chiedi(x ? `Salvare le modifiche a «${n}»?` : `Aggiungere «${n}»?`, "Salva", "save"))) return;
    b.disabled = true; m.textContent = "Salvataggio…";
    try { await salva({ [k]: x ? dati[k].map((o, j) => (j === i ? y : o)) : [...dati[k], y] }); toccato = false; d.close(); if (ora !== k) vai(k); else disegna(); nota(`Salvato: «${n}».`); } catch (er) { console.error(er); m.textContent = `Non salvato: ${er.message}`; b.disabled = false; }
  };
}
function raccolta(p) {
  p.innerHTML = `<form class="card" novalidate>${modulo("raccolta", dati.raccolta)}<div class="actions">${bt("save", "Salva", "", "", "submit")}</div><p class="muted form-msg" id="list-msg" role="status" aria-live="polite"></p></form>`;
  const f = $("form", p); f.onsubmit = async (e) => { e.preventDefault(); if (!f.reportValidity() || !(await chiedi("Salvare link e obiettivo della raccolta?", "Salva", "save"))) return; try { await salva({ raccolta: { ...leggi("raccolta", f), ...(dati.raccolta.aggiornato && { aggiornato: dati.raccolta.aggiornato }) } }); nota("Salvato."); } catch (er) { console.error(er); nota(`Non salvato: ${er.message}`); } };
}

// ---------- Messaggi ----------
const chi = (m) => m.name || "Anonimo", quando = (d) => (d ? d.toLocaleString("it-IT", { dateStyle: "medium", timeStyle: "short" }) : "");
async function azioneMsg(ids, come) {
  const n = ids.length, uno = n === 1 && msgs.find((m) => m.id === ids[0]), cosa = uno ? `il messaggio ${uno.name ? `di ${uno.name}` : "anonimo"}` : plur(n, "messaggio", "messaggi");
  const D = { si: [`Approvare ${cosa}? Sarà subito sul sito.`, "Approva", "check"], no: [`Nascondere ${cosa}? Sparisce dal sito ma non viene cancellato.`, "Nascondi", "hide"], elimina: [`Eliminare ${cosa}? Non si può annullare.`, "Elimina", "trash"] }[come];
  if (!(await chiedi(...D))) return; try { await cambiaMsg(ids, come); togliSel(); disegna(); nota({ si: "Approvato: è già sul sito.", no: "Nascosto.", elimina: "Eliminato." }[come]); } catch (e) { console.error(e); nota(`Non riuscito: ${e.message}`); }
}
const azioniMsg = (m) => { const s = statoDi(m); return `${s !== "si" ? ib("check", `Approva il messaggio di ${chi(m)}`, `data-m="${m.id}" data-come="si"`, "") : ""}${s !== "no" ? ib("hide", `Nascondi il messaggio di ${chi(m)}`, `data-m="${m.id}" data-come="no"`) : ""}`; };
const legaMsg = (r) => $$("[data-m]", r).forEach((b) => (b.onclick = () => azioneMsg([b.dataset.m], b.dataset.come)));
function messaggi(p) {
  const opz = (o, v, tutti) => `<option value="">${tutti}</option>` + Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === v ? "selected" : ""}>${n}</option>`).join("");
  p.innerHTML = `<div class="toolbar"><button type="button" class="btn wi ghost fbar-toggle" data-fopen aria-expanded="false" aria-controls="fbar">${ico("filter")}<span>Filtri</span></button><p class="fcount" id="fcount" role="status" aria-live="polite"></p><span class="row-actions">${bt("save", "Stampa o PDF", "data-stampa", "ghost", "button", "Stampa o salva in PDF i messaggi mostrati")}</span></div>
    <div class="fbar card" id="fbar"><div class="fbar-head"><h2>Filtri</h2>${ib("close", "Chiudi i filtri", "data-fchiudi")}</div><label>Stato<select name="stato">${opz(STATI, fMsg.stato, "Tutti")}</select></label><label>Per chi è<select name="per">${opz(t.dest, fMsg.per, "Tutti")}</select></label><label>Cerca<input name="q" type="search" value="${esc(fMsg.q)}" placeholder="Nome o testo"></label>${bt("reset", "Azzera filtri", "data-reset")}${bt("check", "Mostra", "data-fchiudi", "", "button")}</div>
    <p class="muted form-msg" id="list-msg" role="status" aria-live="polite"></p><div id="results"></div><p class="muted">I messaggi compaiono sul sito subito dopo l'approvazione: non serve pubblicare. «Nascondi» li toglie dal sito senza cancellarli.</p>`;
  const barra = $("#fbar"), apri = $("[data-fopen]", p), r = $("#results"), apriF = (si) => { barra.classList.toggle("open", si); apri.setAttribute("aria-expanded", si); si ? $("select", barra).focus() : apri.focus(); };
  const righe = () => {
    const q = fMsg.q.trim().toLowerCase(), l = msgs.filter((m) => (!fMsg.stato || statoDi(m) === fMsg.stato) && (!fMsg.per || m.to === fMsg.per) && (!q || `${m.name} ${m.text}`.toLowerCase().includes(q))), a = [fMsg.stato, fMsg.per, q].filter(Boolean).length;
    togliSel(); $("#fcount").textContent = `${l.length} di ${msgs.length}${a ? `, ${plur(a, "filtro attivo", "filtri attivi")}` : ""}`; apri.classList.toggle("on", a > 0);
    r.innerHTML = l.length ? `<div class="sel-head"><label class="sel-all"><input type="checkbox" data-sel-all> Seleziona tutti <span class="muted">(${l.length})</span></label></div><div class="adm-grid">${l.map((m) => `<article class="adm-card card ${statoDi(m)}">${selBox(m, `il messaggio di ${chi(m)}`)}<div class="adm-card-body"><p><strong>${esc(chi(m))}</strong> → ${esc(t.dest[m.to] || "")}</p><p class="muted meta">${esc(quando(m.quando))}, ${{ attesa: "da approvare", si: "pubblicato", no: "nascosto" }[statoDi(m)]}</p><p class="mc-text">${esc(m.text)}</p></div><div class="row-actions">${azioniMsg(m)}${ib("trash", `Elimina il messaggio di ${chi(m)}`, `data-m="${m.id}" data-come="elimina"`)}</div></article>`).join("")}</div>` : vuoto(!msgs.length ? "Ancora nessun messaggio." : fMsg.stato === "attesa" && a === 1 ? "Niente da approvare." : "Nessun risultato con questi filtri.");
    legaSel(r); legaMsg(r);
  };
  barra.oninput = (e) => { fMsg[e.target.name] = e.target.value; righe(); }; barra.onkeydown = (e) => { if (e.key === "Escape" && barra.classList.contains("open")) apriF(false); };
  apri.onclick = () => apriF(true); $$("[data-fchiudi]", p).forEach((b) => (b.onclick = () => apriF(false))); $("[data-reset]", p).onclick = () => { Object.assign(fMsg, { stato: "", per: "", q: "" }); messaggi(p); }; $("[data-stampa]", p).onclick = () => print(); righe();
}

// ---------- Dashboard ----------
function dashboard(p) {
  const fare = [], info = [], attesa = msgs.filter((m) => statoDi(m) === "attesa").reverse(), c = conti(dati.entrate, dati.spese), mancano = giorni(oggi(), ROMA.data), card = (h, x, cls = "") => `<section class="dcard card ${cls}"><h2>${h}</h2>${x}</section>`;
  if (attesa.length) fare.push(card(`Messaggi da approvare <span class="badge">${attesa.length}</span>`, `<ul class="dlist">${attesa.slice(0, 3).map((m) => `<li><span><strong>${esc(chi(m))}</strong> → ${esc(t.dest[m.to] || "")}<br><span class="muted">${esc(taglia(m.text, 90))}</span></span><span class="row-actions">${azioniMsg(m)}</span></li>`).join("")}</ul><div class="row-actions">${bt("arrow", "Vedi tutti", "data-vai=messaggi")}</div>`, "todo"));
  if (daPubblicare()) fare.push(card("Modifiche non ancora online", `<p>Hai salvato ${dati.salvato ? `il ${esc(new Date(dati.salvato).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" }))}` : "delle modifiche"}, dopo l'ultima pubblicazione. Vanno online da sole entro un'ora.</p><div class="row-actions">${pubblicaOra()}</div>`, "todo"));
  if (mancano > 0 && !dati.attivita.some((a) => !a.data || a.data >= oggi())) fare.push(card("Aggiungi le attività", `<p>Non c'è ancora nessuna attività in programma prima di Roma.</p><div class="row-actions">${bt("plus", "Nuova attività", "data-nuova", "")}</div>`, "todo"));
  const prossima = dati.attivita.filter((a) => a.data >= oggi()).sort((a, b) => a.data.localeCompare(b.data))[0];
  info.push(card("Roma", `<p class="big-num">${mancano > 1 ? `Tra ${mancano} giorni` : mancano === 1 ? "Domani" : mancano === 0 ? "Oggi" : "È passata"}</p><p>${esc(dataLunga(ROMA.data, "it"))}, ${esc(ROMA.nome)}</p><p class="muted">${prossima ? `Prossima attività: ${esc(prossima.titolo)}, ${esc(dataLunga(prossima.data, "it"))}` : "Nessuna attività con una data."}</p>`));
  info.push(card("Conti", `<p class="big-num">${euro(c.resta)}</p><p class="muted">Raccolti ${euro(c.raccolti)}, spesi ${euro(c.spesi)}.</p><div class="row-actions">${bt("arrow", "Raccolta fondi", "data-vai=entrate")}${bt("arrow", "Spese", "data-vai=spese")}</div>`));
  const sett = msgs.filter((m) => m.quando && Date.now() - m.quando < 6048e5).length; info.push(card("Messaggi di questa settimana", `<p class="big-num">${sett}</p><p class="muted">${sett ? `In tutto sono ${msgs.length}.` : "Ancora nessuno negli ultimi 7 giorni."}</p>`));
  const senza = LISTE.map((k) => [k, dati[k].filter((d) => manca(k, d)).length]).filter(([, n]) => n);
  info.push(card("Contenuti senza inglese", senza.length ? `<ul class="dlist">${senza.map(([k, n]) => `<li><span><strong>${n}</strong> ${n === 1 ? S[k].uno : S[k].tanti}</span><span class="row-actions">${ib("arrow", `Vedi ${S[k].tanti} senza inglese`, `data-senza="${k}"`)}</span></li>`).join("")}</ul>` : `<p class="muted">Niente da tradurre.</p>`));
  p.innerHTML = `<h2 class="d-title">Da fare</h2><div class="dgrid">${fare.join("") || card("Tutto in ordine", `<p class="muted">Niente da fare per ora.</p>`)}</div><h2 class="d-title">Panoramica</h2><div class="dgrid">${info.join("")}</div><p class="sr" id="list-msg" role="status"></p>`;
  legaMsg(p); $$("[data-vai]", p).forEach((b) => (b.onclick = () => vai(b.dataset.vai, b.dataset.vai === "messaggi" ? { stato: "attesa", per: "", q: "" } : undefined))); $$("[data-senza]", p).forEach((b) => (b.onclick = () => vai(b.dataset.senza, { en: "no" }))); $("[data-nuova]", p)?.addEventListener("click", () => { vai("attivita"); modifica("attivita"); });
}
