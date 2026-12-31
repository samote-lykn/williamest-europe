// Panel, like LYKN Italia's: dashboard, tables with filters and selection, edit drawer, confirmation before every action, publish bar.
// The fan project content lives in a single document (see lib/store.js), messages in the messages collection.
import { firebase } from "../firebase.js"; import { ROME } from "../../lib/data.js"; import { STORE, fromStore } from "../../lib/store.js"; import { T } from "../../lib/texts.js"; import { totals, euro as formatEuro } from "../../lib/accounts.js"; import { esc, today, daysBetween, longDate, compactDate } from "../../lib/descent.js";
import { ico, ib, bt, lt } from "../../lib/icons.js"; import { mountTable } from "./table.js";

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const { fb: FB, base: BASE, actions: ACTIONS_URL } = document.body.dataset, config = JSON.parse(FB || "null"), t = T.it;
const $main = $("#main-in"), $sec = $("#sec"), $tools = $("#tools");
const euro = (n) => formatEuro(n, "it"), plural = (n, one, many) => `${n} ${n === 1 ? one : many}`, truncate = (s, n) => (s.length > n ? s.slice(0, n) + "…" : s);
new ResizeObserver(([e]) => document.documentElement.style.setProperty("--top-h", `${Math.round(e.target.getBoundingClientRect().height)}px`)).observe($("header.top"));

// ---------- Sections: a field added here shows up in the edit drawer ----------
// field: [key, label, type, required]. Type: "area", "euro", "date", "time", "url" or a list of choices.
const textCol = (k, label, o = {}) => ({ k, label, by: "text", cell: (d) => esc(d[k] || ""), sort: (d) => d[k], f: { type: "text", test: (d, v) => `${d[k] || ""} ${d.en?.[k] || ""}`.toLowerCase().includes(v.trim().toLowerCase()) }, ...o });
const nameCol = (k, label) => textCol(k, label, { main: true, cell: (d) => `<strong>${esc(d[k])}</strong>` });
const choiceCol = (k, label, map, o = {}) => ({ k, label, by: "text", cell: (d) => esc(map[d[k]] || ""), sort: (d) => map[d[k]], f: { type: "multi", options: () => Object.entries(map), test: (d, v) => v.includes(d[k]) }, ...o });
const dateCol = (label = "Data", emptyLabel = "") => ({ k: "date", label, by: "date", w: "170px", cell: (d) => (d.date ? `${esc(compactDate(d.date, "it"))} ${d.date.slice(0, 4)}${d.time ? `<small>ore ${esc(d.time)}</small>` : ""}` : `<span class="muted">${emptyLabel}</span>`), sub: (d) => (d.date ? `${compactDate(d.date, "it")} ${d.date.slice(0, 4)}${d.time ? `, ore ${d.time}` : ""}` : emptyLabel), sort: (d) => (d.date ? Date.parse(d.date) : null), f: { type: "range", day: (d) => d.date || "" } });
const amountCol = { k: "amount", label: "Importo", by: "num", w: "130px", cell: (d) => euro(d.amount), sort: (d) => d.amount };
const proofCol = { k: "proof", label: "Prova", by: "text", w: "110px", wide: true, cell: (d) => (d.proof ? `<a href="${esc(d.proof)}" target="_blank" rel="noopener">Apri</a>` : `<span class="tb-miss">Manca</span>`), sub: (d) => (d.proof ? "" : "senza prova"), sort: (d) => (d.proof ? "b" : "a"), f: { type: "one", options: () => [["no", "Manca"], ["yes", "C'è"]], test: (d, v) => !d.proof === (v === "no") } };
const lacksEnglish = (k, d) => SECTIONS[k].en.some((c) => d[c] && !d.en?.[c]);
const englishCol = (k) => ({ k: "en", label: "Inglese", by: "text", w: "112px", wide: true, cell: (d) => (lacksEnglish(k, d) ? `<span class="tb-miss">Manca</span>` : `<span class="tb-ok">✓<span class="sr"> C'è</span></span>`), sub: (d) => (lacksEnglish(k, d) ? "senza inglese" : ""), sort: (d) => (lacksEnglish(k, d) ? "a" : "b"), f: { type: "one", options: () => [["no", "Manca"], ["yes", "C'è"]], test: (d, v) => lacksEnglish(k, d) === (v === "no") } });
const SECTIONS = {
  dashboard: { label: "Dashboard" }, messages: { label: "Messaggi" },
  activities: { label: "Attività", new: "Nuova attività", one: "attività", many: "attività", name: "title", en: ["title", "place", "text", "how"], sort: ["date", "asc"],
    fields: [["title", "Titolo", "", 1], ["date", "Data (vuota = da definire)", "date"], ["time", "Ora", "time"], ["place", "Luogo"], ["text", "Che cos'è", "area", 1], ["how", "Come si partecipa", "area"], ["link", "Link", "url"]],
    cols: () => [dateCol("Data", "da definire"), nameCol("title", "Titolo"), textCol("place", "Luogo", { w: "24%", wide: true }), englishCol("activities")] },
  gifts: { label: "Regali", new: "Nuovo regalo", one: "regalo", many: "regali", name: "title", en: ["title", "text"], sort: ["title", "asc"],
    fields: [["title", "Titolo", "", 1], ["for", "Per chi è", t.recipients], ["status", "A che punto è", t.status], ["text", "Che cos'è", "area", 1]],
    cols: () => [nameCol("title", "Titolo"), choiceCol("for", "Per chi è", t.recipients, { w: "190px" }), choiceCol("status", "A che punto è", t.status, { w: "180px" }), englishCol("gifts")] },
  income: { label: "Raccolta fondi", new: "Nuova entrata", one: "entrata", many: "entrate", name: "source", en: ["source"], sort: ["date", "desc"], accounts: true,
    fields: [["source", "Fonte (senza i nomi di chi dona)", "", 1], ["date", "Data", "date"], ["amount", "Importo in euro", "euro", 1], ["proof", "Link alla prova", "url"]],
    cols: () => [dateCol(), nameCol("source", "Fonte"), amountCol, proofCol, englishCol("income")] },
  expenses: { label: "Spese", new: "Nuova spesa", one: "spesa", many: "spese", name: "item", en: ["item"], sort: ["date", "desc"], accounts: true,
    fields: [["item", "Voce", "", 1], ["type", "Per", t.types], ["date", "Data", "date"], ["amount", "Importo in euro", "euro", 1], ["proof", "Link allo scontrino (copri i dati personali)", "url"]],
    cols: () => [dateCol(), nameCol("item", "Voce"), choiceCol("type", "Per", t.types, { w: "130px", wide: true }), amountCol, proofCol, englishCol("expenses")] },
  fundraiser: { label: "Link e obiettivo", en: ["leftover"], fields: [["link", "Link per contribuire", "url"], ["goal", "Obiettivo in euro (vuoto = non si mostra)", "euro"], ["leftover", "Che cosa farete con quello che resta", "area"]] },
};
const LISTS = ["activities", "gifts", "income", "expenses"];

let fb, doc, user, data, version = 0, messages = [], current = "dashboard", justSignedIn = false, online = null, pendingCount = 0;
const filters = {}, messageFilter = { status: "pending", for: "", q: "" }, sel = new Set();

// ---------- Firebase ----------
async function loadData() { const d = await fb.fs.getDoc(doc); version = d.exists() ? d.data()[STORE.version] : 0; data = { activities: [], gifts: [], income: [], expenses: [], fundraiser: {}, ...(d.exists() ? JSON.parse(d.data().json) : {}) }; }
/** Saves the whole document, only if no other window has saved in the meantime. */
async function save(change) {
  const next = { ...data, ...change, savedAt: new Date().toISOString() }; totals(next.income, next.expenses);
  if (change.income || change.expenses) next.fundraiser = { ...next.fundraiser, updated: today() };
  await fb.fs.runTransaction(fb.db, async (tr) => { const d = await tr.get(doc); if ((d.exists() ? d.data()[STORE.version] : 0) !== version) throw new Error("i contenuti sono cambiati da un'altra finestra. Ricarica la pagina e riprova."); tr.set(doc, { json: JSON.stringify(next), [STORE.version]: version + 1 }); });
  version++; data = next; showPublish(true);
}
const statusOf = (m) => (m.approved ? "yes" : m.hidden ? "no" : "pending"), STATUSES = { pending: "Da approvare", yes: "Pubblicati", no: "Nascosti" };
async function loadMessages() { const q = await fb.fs.getDocs(fb.fs.query(fb.fs.collection(fb.db, "messages"), fb.fs.orderBy("createdAt", "desc"))); messages = q.docs.map((d) => ({ ...d.data(), to: fromStore(d.data().to), id: d.id, when: d.data().createdAt?.toDate?.() })); countPending(); }
function countPending() { pendingCount = messages.filter((m) => statusOf(m) === "pending").length; $$("[data-badge]").forEach((b) => { b.hidden = !pendingCount; b.textContent = pendingCount; b.setAttribute("aria-label", `${pendingCount} da approvare`); }); }
/** Changes or deletes messages in batches: Firestore takes up to 500 operations at a time. */
async function changeMessages(ids, how) {
  for (let i = 0; i < ids.length; i += 400) { const b = fb.fs.writeBatch(fb.db); ids.slice(i, i + 400).forEach((id) => { const r = fb.fs.doc(fb.db, "messages", id); how === "delete" ? b.delete(r) : b.update(r, { approved: how === "yes", hidden: how === "no" }); }); await b.commit(); }
  if (how === "delete") messages = messages.filter((m) => !ids.includes(m.id)); else messages.forEach((m) => { if (ids.includes(m.id)) Object.assign(m, { approved: how === "yes", hidden: how === "no" }); });
  countPending();
}
const loadVersion = async () => { try { online = await (await fetch(BASE + "build.json", { cache: "no-store" })).json(); } catch { online = null; } };

// ---------- Sign-in ----------
if (config) start().catch((e) => { console.error(e); $main.innerHTML = `<p>Non riesco a collegarmi a Firebase: ${esc(e.message)}</p>`; });
else $main.innerHTML = `<p class="card narrow">Firebase non è ancora attivo: segui il README, alla voce «Pubblicare».</p>`;
async function start() { fb = await firebase(config, true); doc = fb.fs.doc(fb.db, ...STORE.path); fb.au.onAuthStateChanged(fb.auth, (u) => (u ? shell(u) : signIn())); }
const siteLink = () => lt("external", "Vai al sito", BASE, 'target="_blank" rel="noopener"', "ghost", "Apre il sito in una nuova scheda");
function signIn(err = "") {
  user = null; $sec.textContent = "Accesso admin"; $("#nav").innerHTML = $("#pops").innerHTML = ""; $("#dock").hidden = true; document.body.classList.remove("has-sel"); $tools.innerHTML = siteLink();
  $main.innerHTML = `<form class="card narrow"><label>Email<input name="email" type="email" required autocomplete="username" spellcheck="false"></label><label>Password<input name="password" type="password" required autocomplete="current-password"></label><div class="actions">${bt("login", "Entra", "", "", "submit")}</div><p class="muted" role="alert">${esc(err)}</p></form>`;
  $("form", $main).onsubmit = async (e) => { e.preventDefault(); const f = new FormData(e.target); justSignedIn = true; try { await fb.au.signInWithEmailAndPassword(fb.auth, f.get("email"), f.get("password")); } catch { justSignedIn = false; signIn("Email o password non corrette. Riprova, oppure reimposta la password dalla console Firebase."); } };
}
async function shell(u) {
  user = u; const h = location.hash.slice(1); current = !justSignedIn && SECTIONS[h] ? h : "dashboard";
  $tools.innerHTML = siteLink() + bt("logout", "Esci", "data-exit");
  $("[data-exit]").onclick = async () => { if (await confirmAction("Vuoi uscire dal pannello?", "Esci", "logout")) { history.replaceState(null, "", location.pathname); fb.au.signOut(fb.auth); } };
  $main.innerHTML = `<div id="panel"><p class="muted">Caricamento…</p></div><dialog class="editor" id="editor" aria-labelledby="ed-title"></dialog><div class="publish" id="publish" role="region" aria-label="Pubblicazione"></div><div class="publish selbar" id="selbar" role="region" aria-label="Elementi selezionati" hidden></div>`;
  $("#dock").hidden = false; drawMenu();
  try { await Promise.all([loadData(), loadMessages(), loadVersion()]); } catch (e) {
    console.error(e); const perm = /permission/i.test(e.code + e.message);
    $("#panel").innerHTML = `<p>${perm ? `Le regole di Firestore non riconoscono questo account. Il tuo UID è <code>${esc(u.uid)}</code>: lancia <code>npm run rules --</code> con gli UID di tutte le persone che usano il pannello, separati da uno spazio, e pubblica le regole nella console Firebase.` : `Errore: ${esc(e.message)}`}</p>`; return;
  }
  showPublish(); goTo(current);
}

// ---------- Confirmation before every action ----------
function confirmAction(question, ok = "Conferma", icon = "check") {
  return new Promise((resolve) => {
    const d = document.createElement("dialog"), previous = document.activeElement; d.className = "ask"; d.setAttribute("aria-labelledby", "ask-q");
    d.innerHTML = `<form method="dialog" class="ask-in"><p id="ask-q">${esc(question)}</p><div class="actions">${bt("close", "Annulla", 'value="no" data-no', "ghost", "submit")}${bt(icon, ok, 'value="ok"', "", "submit")}</div></form>`;
    document.body.append(d); d.onclose = () => { resolve(d.returnValue === "ok"); d.remove(); if (previous?.isConnected) previous.focus(); };
    d.showModal(); $("[data-no]", d).focus(); // focus on "Annulla" (cancel): Enter by mistake does no harm
  });
}

// ---------- Menu: bar on computers, bottom menu on iPad and phone ----------
const ACCOUNT_LINKS = [["income", "accounts", "Raccolta fondi", "Le entrate e da dove arrivano"], ["expenses", "receipt", "Spese", "Voce per voce, con gli scontrini"], ["fundraiser", "gear", "Link e obiettivo", "Dove si contribuisce e quanto serve"]];
let openMenu = null;
function closeMenu(focus) { if (!openMenu) return; const b = openMenu; openMenu = null; $("#" + b.dataset.sub).hidden = true; b.setAttribute("aria-expanded", "false"); if (focus) b.focus(); }
function showMenu(b) { closeMenu(); const x = $("#" + b.dataset.sub); x.hidden = false; b.setAttribute("aria-expanded", "true"); openMenu = b; if (x.classList.contains("pop")) { const r = b.getBoundingClientRect(), w = x.offsetWidth; x.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + "px"; } }
document.addEventListener("click", (e) => { if (openMenu && !e.target.closest(".dropdown,[data-sub]")) closeMenu(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(true); });
document.addEventListener("focusin", (e) => { if (openMenu && !e.target.closest(".dropdown") && e.target !== openMenu) closeMenu(); });
addEventListener("resize", () => closeMenu()); addEventListener("hashchange", () => { const h = location.hash.slice(1); if (user && data && SECTIONS[h] && h !== current) goTo(h); });
function drawMenu() {
  openMenu = null; const cur = (k) => (k === current ? 'aria-current="page"' : ""), on = ACCOUNT_LINKS.some(([k]) => k === current) ? "on" : "", badge = `<span class="badge" data-badge ${pendingCount ? "" : "hidden"} aria-label="${pendingCount} da approvare">${pendingCount}</span>`;
  const links = ACCOUNT_LINKS.map(([k, i, n, d]) => `<a href="#${k}" ${cur(k)}><i>${ico(i)}</i><b>${n}</b><small>${d}</small></a>`).join(""), V = [["dashboard", "home", "Dashboard"], ["messages", "bottle", "Messaggi"], ["activities", "calendar", "Attività"], ["gifts", "gift", "Regali"]];
  $("#nav").innerHTML = `<ul>${V.map(([k, i, n]) => `<li><a href="#${k}" ${cur(k)}>${ico(i)}${n}${k === "messages" ? badge : ""}</a></li>`).join("")}<li class="dd"><button type="button" class="${on}" aria-expanded="false" aria-controls="dd-accounts" data-sub="dd-accounts">${ico("accounts")}Conti${ico("caret", "ico caret")}</button><div class="dropdown dd-menu" id="dd-accounts" hidden>${links}</div></li></ul>`;
  $("#dock").innerHTML = V.map(([k, i, n]) => `<a href="#${k}" ${cur(k)}><span class="d-ic">${ico(i)}${k === "messages" ? badge : ""}</span>${n}</a>`).join("") + `<button type="button" class="${on}" aria-expanded="false" aria-controls="pop-accounts" data-sub="pop-accounts"><span class="d-ic">${ico("accounts")}</span>Conti</button>`;
  $("#pops").innerHTML = `<div class="dropdown pop" id="pop-accounts" hidden>${links}</div>`;
  $$("[data-sub]").forEach((b) => (b.onclick = () => (openMenu === b ? closeMenu() : showMenu(b)))); $$(".dropdown a").forEach((a) => a.addEventListener("click", () => closeMenu()));
}
function goTo(k, f) { current = k; if (f) k === "messages" ? Object.assign(messageFilter, f) : (filters[k] = f); history.replaceState(null, "", "#" + k); $sec.textContent = SECTIONS[k].label; document.title = `${SECTIONS[k].label} | Pannello`; drawMenu(); clearSelection(); scrollTo({ top: 0 }); draw(); }
function draw() { const p = $("#panel"); current === "dashboard" ? dashboard(p) : current === "messages" ? messagesView(p) : current === "fundraiser" ? fundraiserView(p) : listView(p, current); }
const notify = (s) => { const m = $("#list-msg"); if (m) m.textContent = s; };

// ---------- Publish bar ----------
const needsPublish = () => version > (online?.version || 0), publishButton = () => lt("publish", "Pubblica ora", ACTIONS_URL, 'target="_blank" rel="noopener"', "", "Pubblica ora (apre GitHub)");
function showPublish(saved) {
  const q = online?.published ? new Date(online.published).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" }) : "sconosciuta";
  $("#publish").innerHTML = `<div class="publish-in"><p role="status"><strong>${saved ? "Salvato. Sarà online entro un'ora." : "Pubblicazione"}</strong> <span class="muted">Ultima: ${esc(q)}<span class="long">. Le modifiche vanno online da sole entro un'ora.</span></span><span class="muted long below">Il pulsante apre GitHub: premi <em>Run workflow</em>, il sito si aggiorna in circa 2 minuti.</span></p>${publishButton()}</div>`;
}

// ---------- Multiple selection ----------
const selBox = (d, name) => `<label class="sel-box"><input type="checkbox" data-sel="${esc(d.id)}" aria-label="Seleziona ${esc(name)}"></label>`;
function clearSelection() { sel.clear(); $$("[data-sel]").forEach((c) => (c.checked = false)); drawSelectionBar(); }
function drawSelectionBar() {
  const b = $("#selbar"), n = sel.size, all = $$("[data-sel]"); if (!b) return;
  $$("[data-sel-all]").forEach((a) => { a.checked = n > 0 && n === all.length; a.indeterminate = n > 0 && n < all.length; }); document.body.classList.toggle("has-sel", n > 0); b.hidden = !n;
  b.innerHTML = !n ? "" : `<div class="publish-in"><p><strong>${plural(n, "selezionato", "selezionati")}</strong></p><span class="row-actions">${bt("close", "Deseleziona", "data-drop")}${current === "messages" ? bt("check", `Approva (${n})`, "data-bulk=yes") + bt("hide", `Nascondi (${n})`, "data-bulk=no") : ""}${bt("trash", `Elimina (${n})`, "data-bulk=delete", "")}</span></div>`;
  if (!n) return; $("[data-drop]", b).onclick = clearSelection; $$("[data-bulk]", b).forEach((x) => (x.onclick = () => (current === "messages" ? messageAction([...sel], x.dataset.bulk) : removeItems([...sel]))));
}
function bindSelection(r) { $$("[data-sel]", r).forEach((c) => (c.onchange = () => { c.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel); drawSelectionBar(); })); $$("[data-sel-all]").forEach((a) => (a.onchange = () => { $$("[data-sel]").forEach((c) => { c.checked = a.checked; a.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel); }); drawSelectionBar(); })); }

// ---------- Lists: activities, gifts, income, expenses ----------
const emptyText = (s) => `<p class="muted empty">${s}</p>`;
function listView(p, k) {
  const s = SECTIONS[k], docs = data[k].map((d, i) => ({ ...d, id: String(i) })), c = s.accounts && totals(data.income, data.expenses); filters[k] ||= {};
  p.innerHTML = `${c ? `<dl class="sums"><div><dt>Raccolti</dt><dd>${euro(c.raised)}</dd></div><div><dt>Spesi</dt><dd>${euro(c.spent)}</dd></div><div><dt>${c.left < 0 ? "Mancano" : "Restano"}</dt><dd>${euro(Math.abs(c.left))}</dd></div></dl>` : ""}<div class="toolbar tb-tools"><span class="row-actions">${bt("filter", "Filtri", "data-tfilters")}${bt("plus", s.new, "data-new", "")}</span></div><div class="tb-info" id="tb-info"></div><p class="muted form-msg" id="list-msg" role="status" aria-live="polite"></p><div id="results"></div>`;
  $("[data-new]", p).onclick = () => editItem(k);
  const table = mountTable($("#results"), { col: k, def: { label: s.label, sort: s.sort, cols: s.cols() }, st: filters[k], docs, info: $("#tb-info"), openDialog: openPanel, selBox: (d) => selBox(d, d[s.name]), nameOf: (d) => d[s.name],
    actions: (d, n) => ib("edit", `Modifica ${n}`, `data-edit="${d.id}"`) + ib("trash", `Elimina ${n}`, `data-drop="${d.id}"`), emptyMsg: () => emptyText(docs.length ? "Nessun risultato con questi filtri." : `Ancora vuoto: usa «${s.new}» per cominciare.`), onList: () => clearSelection(),
    onRows: (b) => { bindSelection(b); $$("[data-edit]", b).forEach((x) => (x.onclick = () => editItem(k, +x.dataset.edit))); $$("[data-drop]", b).forEach((x) => (x.onclick = () => removeItems([x.dataset.drop]))); } });
  $(".toolbar [data-tfilters]", p).onclick = table.allFilters; table.setCalendar(null);
}
async function removeItems(ids) {
  const k = current, s = SECTIONS[k], chosen = ids.map((i) => data[k][i]), names = chosen.slice(0, 5).map((d) => `«${d[s.name]}»`).join(", ") + (chosen.length > 5 ? ` e altri ${chosen.length - 5}` : "");
  if (!(await confirmAction(`Eliminare ${plural(ids.length, s.one, s.many)}? ${names}. ${ids.length === 1 ? "Sparirà" : "Spariranno"} dal sito alla prossima pubblicazione. Non si può annullare.`, "Elimina", "trash"))) return;
  try { await save({ [k]: data[k].filter((_, i) => !ids.includes(String(i))) }); clearSelection(); draw(); notify(`Eliminato: ${names}.`); } catch (e) { console.error(e); notify(`Non eliminato: ${e.message}`); }
}

// ---------- Edit drawer: on the right on computers, full screen on phones ----------
function openPanel(title, body, footer, { guard } = {}) {
  const d = $("#editor"), previous = document.activeElement;
  d.innerHTML = `<form class="ed-form" novalidate><header class="ed-head"><h2 id="ed-title">${esc(title)}</h2>${ib("close", "Chiudi", "data-ed-x")}</header><div class="ed-body">${body}</div><footer class="ed-foot"><p class="muted form-msg" role="status" aria-live="polite"></p>${footer}</footer></form>`;
  const close = async () => { if (!guard || (await guard())) d.close(); };
  $$("[data-ed-x],[data-ed-cancel]", d).forEach((b) => (b.onclick = close)); d.oncancel = (e) => { if (e.target === d) { e.preventDefault(); close(); } }; d.onclose = (e) => { if (e.target === d && previous?.isConnected) previous.focus(); };
  d.showModal(); $(".ed-body :is(input,select,textarea,button)", d)?.focus(); return d;
}
function fieldHtml([k, n, type = "", required], v, pre = "") {
  const a = `name="${pre + k}" ${required ? "required" : ""}`, x = esc(v ?? "");
  const el = typeof type === "object" ? `<select ${a}>${Object.entries(type).map(([c, l]) => `<option value="${c}" ${c === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>` : type === "area" ? `<textarea ${a} rows="4">${x}</textarea>` : type === "euro" ? `<input ${a} type="number" step="0.01" min="${required ? "0.01" : "0"}" inputmode="decimal" value="${x}">` : `<input ${a} type="${type || "text"}" ${type === "url" ? 'pattern="https://.*" placeholder="https://"' : ""} value="${x}">`;
  return `<label><span>${esc(n)}${required || typeof type === "object" ? "" : " <small>facoltativo</small>"}</span>${el}</label>`;
}
const formHtml = (k, x = {}) => SECTIONS[k].fields.map((c) => fieldHtml(c, x[c[0]])).join("") + `<fieldset class="english"><legend>In inglese</legend><p class="muted">Se lasci vuoto, la pagina inglese mostra il testo italiano.</p>${SECTIONS[k].en.map((e) => { const c = SECTIONS[k].fields.find((y) => y[0] === e); return fieldHtml([e, c[1].replace(/ \(.*/, ""), c[2] === "area" ? "area" : ""], x.en?.[e], "en."); }).join("")}</fieldset>`;
function readForm(k, form) { const y = {}, en = {}; for (const [n, v] of new FormData(form)) { const q = v.trim(); if (!q) continue; if (n.startsWith("en.")) en[n.slice(3)] = q; else y[n] = SECTIONS[k].fields.find((c) => c[0] === n)[2] === "euro" ? Math.round(+q * 100) / 100 : q; } if (Object.keys(en).length) y.en = en; return y; }
function editItem(k, i) {
  const s = SECTIONS[k], x = i === undefined ? undefined : data[k][i]; let dirty = false;
  const d = openPanel(x ? `Modifica ${s.one}` : s.new, formHtml(k, x), bt("close", "Annulla", "data-ed-cancel") + bt("save", "Salva", "data-save", "", "submit"), { guard: async () => !dirty || confirmAction("Chiudere senza salvare le modifiche?", "Chiudi senza salvare", "close") });
  const f = $("form", d), m = $(".form-msg", f), b = $("[data-save]", f); f.oninput = () => (dirty = true);
  f.onsubmit = async (e) => {
    e.preventDefault(); if (!f.reportValidity()) return; const y = readForm(k, f), n = y[s.name];
    if (!(await confirmAction(x ? `Salvare le modifiche a «${n}»?` : `Aggiungere «${n}»?`, "Salva", "save"))) return;
    b.disabled = true; m.textContent = "Salvataggio…";
    try { await save({ [k]: x ? data[k].map((o, j) => (j === i ? y : o)) : [...data[k], y] }); dirty = false; d.close(); if (current !== k) goTo(k); else draw(); notify(`Salvato: «${n}».`); } catch (er) { console.error(er); m.textContent = `Non salvato: ${er.message}`; b.disabled = false; }
  };
}
function fundraiserView(p) {
  p.innerHTML = `<form class="card" novalidate>${formHtml("fundraiser", data.fundraiser)}<div class="actions">${bt("save", "Salva", "", "", "submit")}</div><p class="muted form-msg" id="list-msg" role="status" aria-live="polite"></p></form>`;
  const f = $("form", p); f.onsubmit = async (e) => { e.preventDefault(); if (!f.reportValidity() || !(await confirmAction("Salvare link e obiettivo della raccolta?", "Salva", "save"))) return; try { await save({ fundraiser: { ...readForm("fundraiser", f), ...(data.fundraiser.updated && { updated: data.fundraiser.updated }) } }); notify("Salvato."); } catch (er) { console.error(er); notify(`Non salvato: ${er.message}`); } };
}

// ---------- Messages ----------
const author = (m) => m.name || "Anonimo", formatWhen = (d) => (d ? d.toLocaleString("it-IT", { dateStyle: "medium", timeStyle: "short" }) : "");
async function messageAction(ids, how) {
  const n = ids.length, one = n === 1 && messages.find((m) => m.id === ids[0]), what = one ? `il messaggio ${one.name ? `di ${one.name}` : "anonimo"}` : plural(n, "messaggio", "messaggi");
  const D = { yes: [`Approvare ${what}? Sarà subito sul sito.`, "Approva", "check"], no: [`Nascondere ${what}? Sparisce dal sito ma non viene cancellato.`, "Nascondi", "hide"], delete: [`Eliminare ${what}? Non si può annullare.`, "Elimina", "trash"] }[how];
  if (!(await confirmAction(...D))) return; try { await changeMessages(ids, how); clearSelection(); draw(); notify({ yes: "Approvato: è già sul sito.", no: "Nascosto.", delete: "Eliminato." }[how]); } catch (e) { console.error(e); notify(`Non riuscito: ${e.message}`); }
}
const messageActions = (m) => { const s = statusOf(m); return `${s !== "yes" ? ib("check", `Approva il messaggio di ${author(m)}`, `data-m="${m.id}" data-how="yes"`, "") : ""}${s !== "no" ? ib("hide", `Nascondi il messaggio di ${author(m)}`, `data-m="${m.id}" data-how="no"`) : ""}`; };
const bindMessages = (r) => $$("[data-m]", r).forEach((b) => (b.onclick = () => messageAction([b.dataset.m], b.dataset.how)));
function messagesView(p) {
  const options = (o, v, all) => `<option value="">${all}</option>` + Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === v ? "selected" : ""}>${n}</option>`).join("");
  p.innerHTML = `<div class="toolbar"><button type="button" class="btn wi ghost fbar-toggle" data-fopen aria-expanded="false" aria-controls="fbar">${ico("filter")}<span>Filtri</span></button><p class="fcount" id="fcount" role="status" aria-live="polite"></p><span class="row-actions">${bt("save", "Stampa o PDF", "data-print", "ghost", "button", "Stampa o salva in PDF i messaggi mostrati")}</span></div>
    <div class="fbar card" id="fbar"><div class="fbar-head"><h2>Filtri</h2>${ib("close", "Chiudi i filtri", "data-fclose")}</div><label>Stato<select name="status">${options(STATUSES, messageFilter.status, "Tutti")}</select></label><label>Per chi è<select name="for">${options(t.recipients, messageFilter.for, "Tutti")}</select></label><label>Cerca<input name="q" type="search" value="${esc(messageFilter.q)}" placeholder="Nome o testo"></label>${bt("reset", "Azzera filtri", "data-reset")}${bt("check", "Mostra", "data-fclose", "", "button")}</div>
    <p class="muted form-msg" id="list-msg" role="status" aria-live="polite"></p><div id="results"></div><p class="muted">I messaggi compaiono sul sito subito dopo l'approvazione: non serve pubblicare. «Nascondi» li toglie dal sito senza cancellarli.</p>`;
  const bar = $("#fbar"), opener = $("[data-fopen]", p), r = $("#results"), toggleFilters = (open) => { bar.classList.toggle("open", open); opener.setAttribute("aria-expanded", open); open ? $("select", bar).focus() : opener.focus(); };
  const drawRows = () => {
    const q = messageFilter.q.trim().toLowerCase(), l = messages.filter((m) => (!messageFilter.status || statusOf(m) === messageFilter.status) && (!messageFilter.for || m.to === messageFilter.for) && (!q || `${m.name} ${m.text}`.toLowerCase().includes(q))), a = [messageFilter.status, messageFilter.for, q].filter(Boolean).length;
    clearSelection(); $("#fcount").textContent = `${l.length} di ${messages.length}${a ? `, ${plural(a, "filtro attivo", "filtri attivi")}` : ""}`; opener.classList.toggle("on", a > 0);
    r.innerHTML = l.length ? `<div class="sel-head"><label class="sel-all"><input type="checkbox" data-sel-all> Seleziona tutti <span class="muted">(${l.length})</span></label></div><div class="adm-grid">${l.map((m) => `<article class="adm-card card ${statusOf(m)}">${selBox(m, `il messaggio di ${author(m)}`)}<div class="adm-card-body"><p><strong>${esc(author(m))}</strong> → ${esc(t.recipients[m.to] || "")}</p><p class="muted meta">${esc(formatWhen(m.when))}, ${{ pending: "da approvare", yes: "pubblicato", no: "nascosto" }[statusOf(m)]}</p><p class="mc-text">${esc(m.text)}</p></div><div class="row-actions">${messageActions(m)}${ib("trash", `Elimina il messaggio di ${author(m)}`, `data-m="${m.id}" data-how="delete"`)}</div></article>`).join("")}</div>` : emptyText(!messages.length ? "Ancora nessun messaggio." : messageFilter.status === "pending" && a === 1 ? "Niente da approvare." : "Nessun risultato con questi filtri.");
    bindSelection(r); bindMessages(r);
  };
  bar.oninput = (e) => { messageFilter[e.target.name] = e.target.value; drawRows(); }; bar.onkeydown = (e) => { if (e.key === "Escape" && bar.classList.contains("open")) toggleFilters(false); };
  opener.onclick = () => toggleFilters(true); $$("[data-fclose]", p).forEach((b) => (b.onclick = () => toggleFilters(false))); $("[data-reset]", p).onclick = () => { Object.assign(messageFilter, { status: "", for: "", q: "" }); messagesView(p); }; $("[data-print]", p).onclick = () => print(); drawRows();
}

// ---------- Dashboard ----------
function dashboard(p) {
  const todo = [], info = [], pending = messages.filter((m) => statusOf(m) === "pending").reverse(), c = totals(data.income, data.expenses), daysLeft = daysBetween(today(), ROME.date), card = (h, x, cls = "") => `<section class="dcard card ${cls}"><h2>${h}</h2>${x}</section>`;
  if (pending.length) todo.push(card(`Messaggi da approvare <span class="badge">${pending.length}</span>`, `<ul class="dlist">${pending.slice(0, 3).map((m) => `<li><span><strong>${esc(author(m))}</strong> → ${esc(t.recipients[m.to] || "")}<br><span class="muted">${esc(truncate(m.text, 90))}</span></span><span class="row-actions">${messageActions(m)}</span></li>`).join("")}</ul><div class="row-actions">${bt("arrow", "Vedi tutti", "data-skip=messages")}</div>`, "todo"));
  if (needsPublish()) todo.push(card("Modifiche non ancora online", `<p>Hai salvato ${data.savedAt ? `il ${esc(new Date(data.savedAt).toLocaleString("it-IT", { dateStyle: "short", timeStyle: "short" }))}` : "delle modifiche"}, dopo l'ultima pubblicazione. Vanno online da sole entro un'ora.</p><div class="row-actions">${publishButton()}</div>`, "todo"));
  if (daysLeft > 0 && !data.activities.some((a) => !a.date || a.date >= today())) todo.push(card("Aggiungi le attività", `<p>Non c'è ancora nessuna attività in programma prima di Roma.</p><div class="row-actions">${bt("plus", "Nuova attività", "data-add-activity", "")}</div>`, "todo"));
  const nextActivity = data.activities.filter((a) => a.date >= today()).sort((a, b) => a.date.localeCompare(b.date))[0];
  info.push(card("Roma", `<p class="big-num">${daysLeft > 1 ? `Tra ${daysLeft} giorni` : daysLeft === 1 ? "Domani" : daysLeft === 0 ? "Oggi" : "È passata"}</p><p>${esc(longDate(ROME.date, "it"))}, ${esc(ROME.name)}</p><p class="muted">${nextActivity ? `Prossima attività: ${esc(nextActivity.title)}, ${esc(longDate(nextActivity.date, "it"))}` : "Nessuna attività con una data."}</p>`));
  info.push(card("Conti", `<p class="big-num">${euro(c.left)}</p><p class="muted">Raccolti ${euro(c.raised)}, spesi ${euro(c.spent)}.</p><div class="row-actions">${bt("arrow", "Raccolta fondi", "data-skip=income")}${bt("arrow", "Spese", "data-skip=expenses")}</div>`));
  const thisWeek = messages.filter((m) => m.when && Date.now() - m.when < 6048e5).length; info.push(card("Messaggi di questa settimana", `<p class="big-num">${thisWeek}</p><p class="muted">${thisWeek ? `In tutto sono ${messages.length}.` : "Ancora nessuno negli ultimi 7 giorni."}</p>`));
  const untranslated = LISTS.map((k) => [k, data[k].filter((d) => lacksEnglish(k, d)).length]).filter(([, n]) => n);
  info.push(card("Contenuti senza inglese", untranslated.length ? `<ul class="dlist">${untranslated.map(([k, n]) => `<li><span><strong>${n}</strong> ${n === 1 ? SECTIONS[k].one : SECTIONS[k].many}</span><span class="row-actions">${ib("arrow", `Vedi ${SECTIONS[k].many} senza inglese`, `data-missing="${k}"`)}</span></li>`).join("")}</ul>` : `<p class="muted">Niente da tradurre.</p>`));
  p.innerHTML = `<h2 class="d-title">Da fare</h2><div class="dgrid">${todo.join("") || card("Tutto in ordine", `<p class="muted">Niente da fare per ora.</p>`)}</div><h2 class="d-title">Panoramica</h2><div class="dgrid">${info.join("")}</div><p class="sr" id="list-msg" role="status"></p>`;
  bindMessages(p); $$("[data-skip]", p).forEach((b) => (b.onclick = () => goTo(b.dataset.skip, b.dataset.skip === "messages" ? { status: "pending", for: "", q: "" } : undefined))); $$("[data-missing]", p).forEach((b) => (b.onclick = () => goTo(b.dataset.missing, { en: "no" }))); $("[data-add-activity]", p)?.addEventListener("click", () => { goTo("activities"); editItem("activities"); });
}
