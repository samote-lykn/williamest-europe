// Tabelle del pannello, come quelle di LYKN Italia: ordinamento, filtri nelle intestazioni, schede su telefono.
import { esc } from "../../lib/immersione.js";
import { ico, bt } from "../../lib/icone.js";

const collator = new Intl.Collator("it", { numeric: true, sensitivity: "base" });
// ---------- stato ----------
const isSet = (v) => (Array.isArray(v) ? v.length > 0 : v && typeof v === "object" ? Boolean(v.from || v.to) : Boolean(v));
export const activeKeys = (def, st) => def.cols.filter((c) => c.f && isSet(st[c.k])).map((c) => c.k);
const passes = (c, d, v) => (c.f.type === "range" ? ((day) => Boolean(day) && (!v.from || day >= v.from) && (!v.to || day <= v.to))(c.f.day(d)) : c.f.test(d, v));
export const tableFilter = (def, st, docs) => {
  const on = def.cols.filter((c) => c.f && isSet(st[c.k]));
  return docs.filter((d) => on.every((c) => passes(c, d, st[c.k])));
};

const sortKey = (col) => `wmst-ordine:${col}`;
/** Ordine salvato della sezione (R-TAB-4), o quello di partenza. */
export function readSort(col, def) {
  try {
    const [k, dir] = JSON.parse(localStorage.getItem(sortKey(col)) || "[]");
    if (def.cols.some((c) => c.k === k) && ["asc", "desc"].includes(dir)) return [k, dir];
  } catch {}
  return def.sort;
}
const saveSort = (col, s) => { try { s ? localStorage.setItem(sortKey(col), JSON.stringify(s)) : localStorage.removeItem(sortKey(col)); } catch {} };
function sorted(def, sort, list) {
  if (!sort) return list;
  const c = def.cols.find((x) => x.k === sort[0]), dir = sort[1] === "desc" ? -1 : 1;
  const none = (v) => v === null || v === undefined || v === "";
  return list.map((d) => [c.sort(d), d]).sort(([a], [b]) => {
    if (none(a) || none(b)) return none(a) - none(b); // senza valore: sempre in fondo
    return dir * (typeof a === "number" ? a - b : collator.compare(a, b));
  }).map(([, d]) => d);
}

// ---------- filtri ----------
const itDay = (key) => key.split("-").reverse().join("/");
function valueText(c, v, docs) {
  if (c.f.type === "text") return `"${v}"`;
  if (c.f.type === "range") return [v.from && `dal ${itDay(v.from)}`, v.to && `al ${itDay(v.to)}`].filter(Boolean).join(" ");
  const map = Object.fromEntries(c.f.options(docs));
  return [v].flat().map((x) => map[x] || x).join(", ");
}
function fieldHtml(c, st, docs, where) {
  const id = `tf-${where}-${c.k}`, v = st[c.k], a = `data-tf="${c.k}"`;
  if (c.f.type === "text") return `<label for="${id}">${c.label}<input id="${id}" type="search" ${a} value="${esc(v || "")}" autocomplete="off" placeholder="Cerca…"></label>`;
  if (c.f.type === "range") return `<fieldset><legend>${c.label}</legend><div class="tb-range"><label for="${id}">Dal<input id="${id}" type="date" ${a} data-part="from" value="${esc(v?.from || "")}"></label><label for="${id}-b">Al<input id="${id}-b" type="date" ${a} data-part="to" value="${esc(v?.to || "")}"></label></div></fieldset>`;
  const one = c.f.type === "one", on = [v || []].flat();
  const opt = (val, l, checked) => `<label class="tb-opt"><input type="${one ? "radio" : "checkbox"}" ${one ? `name="${id}"` : ""} ${a} value="${esc(val)}" ${checked ? "checked" : ""}> ${esc(l)}</label>`;
  return `<fieldset><legend>${c.label}</legend><div class="tb-opts">${one ? opt("", "Tutti", !on.length) : ""}${c.f.options(docs).map(([val, l]) => opt(val, l, on.includes(val))).join("")}</div></fieldset>`;
}
/** Legge un campo appena toccato e lo scrive nello stato. */
function readField(def, st, el, root) {
  const c = def.cols.find((x) => x.k === el.dataset.tf);
  if (!c) return false;
  if (c.f.type === "text" || c.f.type === "one") st[c.k] = el.value;
  else if (c.f.type === "range") st[c.k] = { ...st[c.k], [el.dataset.part]: el.value };
  else st[c.k] = [...root.querySelectorAll(`[data-tf="${c.k}"]:checked`)].map((x) => x.value);
  return true;
}

const sortName = (c, dir) => `${c.label}: ${{ date: ["dal più vecchio", "dal più recente"], num: ["crescente", "decrescente"], text: ["A–Z", "Z–A"] }[c.by][dir === "asc" ? 0 : 1]}`;
const sortOptions = (def, sort, brief) => `${def.natural ? `<option value="">${def.natural}</option>` : ""}${def.cols.map((c) => ["asc", "desc"].map((dir) => `<option value="${c.k}|${dir}" ${sort?.[0] === c.k && sort[1] === dir ? "selected" : ""}>${brief ? `${c.label} ${dir === "asc" ? "↑" : "↓"}` : sortName(c, dir)}</option>`).join("")).join("")}`;

/**
 * Tabella viva dentro box. Le intestazioni si disegnano una volta sola: filtrando cambiano solo le righe,
 * così il riquadro del filtro resta aperto e niente si sposta.
 */
export function mountTable(box, { col, def, st, docs, info, selBox, actions, nameOf, emptyMsg, openDialog, onList, onRows }) {
  let sort = readSort(col, def), list = [], calendar = null;
  const byKey = (k) => def.cols.find((c) => c.k === k);
  const mainKey = def.cols.find((c) => c.main).k;

  const head = () => `<tr role="row"><th role="columnheader" scope="col" class="tb-sel"><label class="sel-box"><input type="checkbox" data-sel-all aria-label="Seleziona tutti"></label></th>
    ${def.cols.map((c, i) => `<th role="columnheader" scope="col" data-col="${c.k}" class="${c.wide ? "wide" : ""}${c.by === "num" ? " tb-num" : ""}" ${c.w ? `style="width:${c.w}"` : ""}><div class="tb-h">
      <button type="button" class="tb-sort" data-sort="${c.k}"><span>${c.label}</span>${ico("up", "ico tb-arrow")}</button>
      ${c.f ? `<button type="button" class="tb-filter" data-fopen="${c.k}" aria-expanded="false" aria-controls="tb-pop-${c.k}" aria-label="Filtra per ${c.label}" title="Filtra per ${c.label}">${ico("filter")}</button>` : ""}</div>
      ${c.f ? `<div class="tb-pop ${i > def.cols.length / 2 ? "right" : ""}" id="tb-pop-${c.k}" role="group" aria-label="Filtro ${c.label}" hidden></div>` : ""}</th>`).join("")}
    <th role="columnheader" scope="col" class="tb-act"><span class="sr">Azioni</span></th></tr>`;

  const sub = (c, d) => { const t = c.sub ? c.sub(d) : c.cell(d); return t ? `<span class="${c.wide ? "s-wide" : ""}">${c.sub && !c.subHtml ? esc(t) : t}</span>` : ""; };
  const row = (d) => `<tr role="row"><td role="cell" class="tb-sel">${selBox(d)}</td>${def.cols.map((c) => `<td role="cell" class="${c.wide ? "wide" : ""} ${c.main ? "tb-main" : "tb-extra"}${c.by === "num" ? " tb-num" : ""}">${c.cell(d)}${c.main ? `<div class="tb-sub">${def.cols.filter((x) => !x.main).map((x) => sub(x, d)).join("")}</div>` : ""}</td>`).join("")}<td role="cell" class="tb-act"><span class="row-actions">${actions(d, nameOf(d))}</span></td></tr>`;

  function drawInfo() {
    const on = activeKeys(def, st);
    info.innerHTML = `<p class="fcount" id="fcount" role="status" aria-live="polite" tabindex="-1">${list.length} di ${docs.length}</p>
      ${on.map((k) => `<button type="button" class="tb-chip" data-unf="${k}" aria-label="Togli il filtro ${esc(byKey(k).label)}">${esc(byKey(k).label)}: ${esc(valueText(byKey(k), st[k], docs))}${ico("close")}</button>`).join("")}
      ${on.length ? bt("reset", "Azzera filtri", "data-reset") : ""}`;
    document.querySelectorAll("[data-tfilters]").forEach((b) => b.classList.toggle("on", on.length > 0));
    box.querySelectorAll("[data-fopen]").forEach((b) => { const a = on.includes(b.dataset.fopen), l = `Filtra per ${byKey(b.dataset.fopen).label}${a ? " (filtro attivo)" : ""}`; b.classList.toggle("on", a); b.setAttribute("aria-label", l); b.title = l; });
  }
  function drawSort() {
    box.querySelectorAll("th[data-col]").forEach((th) => { const a = sort?.[0] === th.dataset.col; a ? th.setAttribute("aria-sort", sort[1] === "asc" ? "ascending" : "descending") : th.removeAttribute("aria-sort"); });
    const s = box.querySelector("[data-sortsel]");
    if (s) s.value = sort ? sort.join("|") : "";
  }
  function rows() {
    const body = box.querySelector("tbody");
    body.innerHTML = list.length ? list.map(row).join("") : `<tr role="row" class="tb-none"><td role="cell" colspan="${def.cols.length + 2}">${emptyMsg()}</td></tr>`;
    onRows(body);
  }
  /** Rilegge filtri e ordine e ridisegna le righe. */
  function draw() {
    list = sorted(def, sort, tableFilter(def, st, docs));
    onList(calendar ? [] : list);
    if (calendar) calendar(list); else { rows(); drawSort(); }
    drawInfo();
  }
  function setSort(s) {
    sort = s || def.sort;
    saveSort(col, s);
    list = sorted(def, sort, tableFilter(def, st, docs));
    if (!calendar) { rows(); drawSort(); }
  }

  // ---- riquadro del filtro sotto l'intestazione ----
  let open = null;
  const close = (focus) => {
    if (!open) return;
    open.setAttribute("aria-expanded", "false");
    const pop = box.querySelector(`#${open.getAttribute("aria-controls")}`);
    const btn = open;
    open = null;
    if (focus) btn.focus();
    if (pop) { pop.hidden = true; pop.innerHTML = ""; pop.closest("th").classList.remove("open"); }
  };
  function toggle(btn) {
    const was = open === btn;
    close();
    if (was) return;
    const c = byKey(btn.dataset.fopen), pop = box.querySelector(`#tb-pop-${c.k}`);
    pop.innerHTML = `${fieldHtml(c, st, docs, "h")}<div class="tb-pop-foot">${bt("reset", "Togli", `data-unf-in="${c.k}"`)}${bt("check", "Fatto", "data-fdone", "")}</div>`;
    pop.hidden = false;
    pop.closest("th").classList.add("open");
    btn.setAttribute("aria-expanded", "true");
    open = btn;
    pop.querySelector("input")?.focus({ preventScroll: true });
    const below = pop.getBoundingClientRect().bottom + 12 - innerHeight;
    if (below > 0) scrollBy({ top: below });
  }
  const outside = (e) => {
    if (!box.isConnected) return document.removeEventListener("pointerdown", outside);
    if (open && !e.target.closest("th.open")) close();
  };
  document.addEventListener("pointerdown", outside);

  function shell() {
    open = null;
    if (calendar) return;
    box.innerHTML = `<div class="tb-bar"><label class="sel-all"><input type="checkbox" data-sel-all> Tutti</label>
        <label class="tb-order"><span class="sr">Ordina per (↑ crescente, ↓ decrescente)</span><select data-sortsel>${sortOptions(def, sort, true)}</select></label>
        ${bt("filter", "Filtri", "data-tfilters")}</div>
      <table class="tb" role="table" aria-label="${esc(def.label)}"><thead role="rowgroup">${head()}</thead><tbody role="rowgroup"></tbody></table>`;
  }

  /** Tutti i filtri in un riquadro: telefono, iPad e vista Calendario (R-TAB-7, R-TAB-11). */
  function allFilters() {
    const body = () => `${calendar ? "" : `<label>Ordina per<select data-sortsel>${sortOptions(def, sort)}</select></label>`}${def.cols.filter((c) => c.f).map((c) => fieldHtml(c, st, docs, "d")).join("")}`;
    const dlg = openDialog(`Filtri: ${def.label}`, `<div class="tb-all">${body()}</div>`, `${bt("reset", "Azzera", "data-freset")}${bt("check", "Mostra", "data-ed-cancel", "")}`);
    const wrap = dlg.querySelector(".tb-all"), msg = dlg.querySelector(".form-msg");
    const count = () => (msg.textContent = `${list.length} di ${docs.length}`);
    wrap.addEventListener("input", (e) => {
      if (e.target.matches("[data-sortsel]")) return setSort(e.target.value ? e.target.value.split("|") : null);
      if (readField(def, st, e.target, wrap)) { draw(); count(); }
    });
    dlg.querySelector("form").addEventListener("submit", (e) => e.preventDefault());
    dlg.querySelector("[data-freset]").onclick = () => { reset(); wrap.innerHTML = body(); count(); };
    count();
  }
  const reset = () => { Object.keys(st).forEach((k) => delete st[k]); draw(); };

  box.addEventListener("click", (e) => {
    const s = e.target.closest("[data-sort]"), f = e.target.closest("[data-fopen]"), off = e.target.closest("[data-unf-in]");
    if (s) {
      close();
      const same = sort?.[0] === s.dataset.sort;
      setSort(!same ? [s.dataset.sort, "asc"] : sort[1] === "asc" ? [sort[0], "desc"] : def.natural ? null : [sort[0], "asc"]);
    } else if (f) toggle(f);
    else if (off) { delete st[off.dataset.unfIn]; close(true); draw(); }
    else if (e.target.closest("[data-fdone]")) close(true);
    else if (e.target.closest("[data-tfilters]")) allFilters();
  });
  box.addEventListener("input", (e) => {
    if (e.target.matches("[data-sortsel]")) return setSort(e.target.value ? e.target.value.split("|") : null);
    const pop = e.target.closest(".tb-pop");
    if (pop && readField(def, st, e.target, pop)) draw();
  });
  box.addEventListener("keydown", (e) => {
    if (!open) return;
    if (e.key === "Escape") { e.stopPropagation(); close(true); }
    else if (e.key === "Enter" && e.target.matches(".tb-pop input")) { e.preventDefault(); close(true); }
  });
  box.addEventListener("focusin", (e) => { if (open && !e.target.closest("th.open")) close(); });
  info.addEventListener("click", (e) => {
    const c = e.target.closest("[data-unf]");
    if (c) delete st[c.dataset.unf], draw();
    else if (e.target.closest("[data-reset]")) reset();
    else return;
    info.querySelector("[data-unf], .fcount").focus();
  });

  return {
    draw, allFilters, mainKey,
    /** Posizione della riga nella lista mostrata (-1 = nascosta dai filtri). */
    indexOf: (id) => list.findIndex((d) => d.id === id),
    /** fn(list) per la vista Calendario, null per la tabella. */
    setCalendar(fn) { calendar = fn; shell(); draw(); },
  };
}
