import * as T from "three";
import { wesley, INK } from "./modello.js";
import { crea, POSTI } from "./oggetti.js";
import { TV } from "../../lib/testiVasca.js";
import * as V from "../../lib/vasca.js";
import { oggi } from "../../lib/immersione.js";
const S = document.querySelector(".vasca"), t = TV[document.documentElement.lang], $ = (q) => S.querySelector(q), $$ = (q) => [...S.querySelectorAll(q)], tela = $("canvas");
const calma = matchMedia("(prefers-reduced-motion:reduce)"), CHIAVE = "wesley-vasca", caso = (a, b) => a + Math.random() * (b - a), scelta = (a) => a[Math.floor(Math.random() * a.length)], lim = (x, a, b) => Math.min(b, Math.max(a, x));
// ---- salvataggio (se il browser lo blocca si gioca lo stesso)
// Solo in anteprima, con ?prova: si gioca senza leggere né scrivere i progressi.
const PROVA = import.meta.env.DEV && location.search.includes("prova");
let s; try { if (PROVA) throw 0; s = V.leggi(localStorage.getItem(CHIAVE), Date.now()); } catch { s = V.nuovo(Date.now()); }
const salva = () => { if (PROVA) return; try { localStorage.setItem(CHIAVE, JSON.stringify(s)); } catch { /* niente memoria */ } };
let prova = "", alza = 0, modo = "carico", w, p, scena, camera, disegna, fig, D = 14;
const extra = [], indossati = {}, arredi = {}, macchie = [], schiuma = [];
let giro = 0, giroV = 0, preso = null, felice = 0, scuoti = 0, mastica = 0, saltello = 0, batti = 2, chiusi = 0, cibo = null, spugna, ombra, fondo, cigliaChiuse;

avvia().catch((e) => { console.error(e); $("[data-stato]").textContent = t.no3d; });
async function avvia() {
  const r = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true }); r.setClearColor(0, 0);
  ({ tutto: w, p } = await wesley(S.dataset.modello));
  scena = new T.Scene(); camera = new T.PerspectiveCamera(25, 1, 1, 80); fig = new T.Group(); fig.add(w); scena.add(fig);
  const sole = new T.DirectionalLight(0xffffff, 2.9); sole.position.set(-5, 7.6, 10.5); scena.add(sole);
  fondo = new T.Group(); scena.add(fondo);
  const sabbia = new T.Mesh(new T.SphereGeometry(40, 96, 48, 0, 7, 0, .5), new T.MeshBasicMaterial({ color: 0xf0d49c })); sabbia.position.y = -40.32; fondo.add(sabbia);
  ombra = new T.Mesh(new T.CircleGeometry(1.75, 48), new T.MeshBasicMaterial({ color: 0xc9a56f, transparent: true, depthWrite: false })); ombra.rotation.x = -Math.PI / 2; ombra.scale.y = .8; ombra.position.y = -.29; fondo.add(ombra);
  // occhi chiusi: due archetti a matita, appoggiati sul viso
  cigliaChiuse = new T.Group(); w.add(cigliaChiuse); w.updateMatrixWorld(true);
  const raggio = new T.Raycaster(), viso = p.corpo.children;
  const davanti = (x, y, su = viso) => { raggio.set(new T.Vector3(x, y, 9), new T.Vector3(0, 0, -1)); return raggio.intersectObjects(su, false)[0]; };
  for (const q of [-1, 1]) { const pp = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * 2 - 1, x = q * .5 + a * .2, y = 1.93 + a * a * .1, h = davanti(x, y); pp.push(new T.Vector3(x, y, (h?.point.z ?? 1.95) + .035)); } cigliaChiuse.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pp), 20, .034, 8), new T.MeshBasicMaterial({ color: INK }))); }
  // sabbia addosso quando è sporco
  for (const [x, y, k] of [[-.95, 1.15, 1], [.55, .95, .8], [1.1, 2.55, .8], [-.72, 1.55, .6], [.15, 2.85, .7], [-1.25, 2.3, .7]]) { const h = davanti(x, y, [...viso, ...p.orecchioS.children, ...p.orecchioD.children, ...p.pinnaS.children]); if (!h) continue; const m = crea("macchia"); m.position.copy(h.point); m.lookAt(h.point.clone().add(h.face.normal.clone().multiplyScalar(h.face.normal.z < 0 ? -1 : 1))); m.scale.setScalar(k); w.add(m); macchie.push(m); }
  spugna = crea("spugna"); spugna.visible = false; scena.add(spugna);
  for (const [k, q] of Object.entries(POSTI)) { const o = crea(k), a = V.OGGETTI[k].tipo === "arredo"; o.position.set(q[0], q[1], q[2]); o.rotation.set(0, q[4], q[5]); o.scale.setScalar(q[3]); (a ? fondo : w).add(o); (a ? arredi : indossati)[k] = o; }
  foto(r);
  const misura = () => { const W = Math.max(1, tela.clientWidth), H = Math.max(1, tela.clientHeight); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(W, H, false); camera.clearViewOffset(); alza = 0; camera.aspect = W / H; camera.updateProjectionMatrix(); D = Math.max(16.5, 11.2 / camera.aspect); arredi.colosseo.position.x = lim(.2217 * camera.aspect * (D + 5) - 1.9, 2.6, 5.2); const bordo = lim(.2217 * camera.aspect * (D + .7) - .55, 1.7, 2.3); arredi.lampada.position.x = -bordo; arredi.paperella.position.x = bordo; inquadra(); };
  new ResizeObserver(misura).observe(tela);
  disegna = () => r.render(scena, camera);
  $("[data-stato]").hidden = true; $$(".tasti button").forEach((b) => (b.disabled = false));
  const sveglio = V.passa(s, Date.now()); vai(s.dorme ? "nanna" : "cura"); misura(); aggiorna(); salva();
  parla(sveglio ? "sveglio" : oggi() >= V.GIORNO_REGALO && !s.ha.includes("alloro") ? "regalo" : V.umore(s));
  let prima = 0; requestAnimationFrame(function ciclo(ora) { requestAnimationFrame(ciclo); if (document.hidden) { prima = 0; return; } const dt = prima ? Math.min(.05, (ora - prima) / 1000) : .016; prima = ora; passo(dt, ora / 1000); disegna(); });
  setInterval(() => { if (modo === "tuffo" || document.hidden) return; if (V.passa(s, Date.now())) { vai("cura"); parla("sveglio"); felice = 2; } aggiorna(); salva(); }, 1000);
  addEventListener("visibilitychange", () => { if (document.hidden) salva(); });
  if (import.meta.env.DEV) window.vasca = { s, rot: () => w.rotation.y, gara: () => gara, vai, aggiorna, tuffo, passo, disegna: () => disegna(), giro: (g) => (giro = g), regola: (x) => { Object.assign(s, x); aggiorna(); } };
}
function inquadra() { const tuffo = modo === "tuffo"; const y = tuffo ? 0 : 1.75, su = tuffo ? 0 : D * .075; camera.position.set(0, y + su, D); camera.lookAt(0, y - (tuffo ? 0 : .12), 0); camera.updateMatrixWorld(); }
/** Le miniature dell'armadio e della dispensa: gli stessi oggetti 3D, fotografati una volta. */
function foto(r) {
  const sc = new T.Scene(), c = new T.PerspectiveCamera(25, 1, .1, 50), l = new T.DirectionalLight(0xffffff, 2.9), box = new T.Box3(), q = new T.Sphere(); l.position.set(-5, 7.6, 10.5); sc.add(l); r.setPixelRatio(1); r.setSize(144, 144, false);
  for (const f of $$("[data-foto]")) { const o = crea(f.dataset.foto); sc.add(o); box.setFromObject(o).getBoundingSphere(q); c.position.set(q.center.x, q.center.y + q.radius * 1.1, q.center.z + q.radius * 4.6); c.lookAt(q.center); r.render(sc, c); f.getContext("2d").drawImage(r.domElement, 0, 0, 144, 144); sc.remove(o); }
}
// ---- schermo
function aggiorna() {
  for (const b of $$("[data-b]")) { const v = Math.round(s[b.dataset.b]); b.style.setProperty("--v", v); b.setAttribute("aria-valuenow", v); b.toggleAttribute("data-poco", v < 25 && b.dataset.b !== "coraggio"); }
  $("[data-metri]").textContent = t.metri(Math.round(s.coraggio)); $("[data-stelle]").textContent = s.stelle;
  if (modo !== "tuffo") S.style.setProperty("--giu", s.coraggio + "%"); S.style.setProperty("--buio", modo === "nanna" ? .62 : 0);
  for (const k in indossati) indossati[k].visible = (indossati[prova] ? prova : s.cappello) === k; for (const k in arredi) arredi[k].visible = prova === k || s.arredi.includes(k);
  macchie.forEach((m, i) => (m.visible = s.pulito < 72 - i * 11));
  for (const b of $$("[data-ogg]")) { const k = b.dataset.ogg, o = V.OGGETTI[k], ha = s.ha.includes(k), usa = s.cappello === k || s.arredi.includes(k); if (ha) b.setAttribute("aria-pressed", usa); else b.removeAttribute("aria-pressed"); b.querySelector("small").textContent = usa ? t.addosso : ha ? t.tuo : V.chiuso(k, oggi()) ? t.attesa : o.regalo ? t.regalo : "★ " + o.costo; }
}
let zitto; function parla(k) { const d = $(".detto"); d.textContent = scelta(t.dice[k]); d.hidden = false; clearTimeout(zitto); zitto = setTimeout(() => (d.hidden = true), 4200); }
function vai(m) {
  if (modo === "bagno" && m !== "bagno") asciutto = performance.now() + 1200; modo = S.dataset.modo = m; s.dorme = m === "nanna"; giroV = 0; spugna.visible = m === "bagno"; fondo.visible = m !== "tuffo"; if (m !== "bagno") schiuma.forEach((x) => (x.via = 1));
  $(".aiuto").textContent = m === "bagno" ? t.aiutoBagno : m === "tuffo" ? t.aiutoTuffo : m === "nanna" ? "" : t.aiuto;
  $("[data-t=bagno] span").textContent = m === "bagno" ? t.asciuga : t.tasti.bagno; $("[data-t=nanna] span").textContent = m === "nanna" ? t.sveglia : t.tasti.nanna;
  $("[data-t=bagno]").setAttribute("aria-pressed", m === "bagno"); $("[data-t=nanna]").setAttribute("aria-pressed", m === "nanna");
  $(".gara").hidden = m !== "tuffo"; if (m === "bagno" || m === "tuffo") giro = 0; apri(""); inquadra(); aggiorna();
}
function apri(k) { smetti(); for (const c of $$(".cassetto")) { const si = c.dataset.c === k && c.hidden; c.hidden = !si; $(`[data-t=${c.dataset.c}]`).setAttribute("aria-expanded", si); } }
$(".tasti").addEventListener("click", (e) => {
  const k = e.target.closest("button")?.dataset.t; if (!k || modo === "carico") return;
  if (k === "nanna") { if (modo === "nanna") { vai("cura"); parla("sveglio"); } else if (s.energia > 92) { vai("cura"); parla("sazio"); } else { parla("buonanotte"); vai("nanna"); } return salva(); }
  if (modo === "nanna") return parla("dorme");
  if (k === "bagno") { if (modo === "bagno") vai("cura"); else if (s.pulito >= 99) { vai("cura"); parla("lavato"); } else { vai("bagno"); spugna.position.set(1.7, 2.2, 2.6); } return; }
  if (k === "tuffo") return V.puoTuffarsi(s) ? tuffo() : parla("sonno");
  if (modo === "bagno") vai("cura"); apri(k);
});
$("[data-c=pappa]").addEventListener("click", (e) => {
  const k = e.target.closest("button")?.dataset.cibo; if (!k || cibo) return; const no = V.mangia(s, k);
  if (no) return parla(no === "stelle" ? "povero" : no);
  cibo = crea(k); cibo.position.set(0, .2, 5); cibo.k = k; cibo.t = 0; scena.add(cibo); giro = Math.round(giro / 6.2832) * 6.2832; giroV = 0; apri(""); aggiorna(); salva();
});
$("[data-c=armadio]").addEventListener("click", (e) => { const gr = e.target.closest("[data-gruppo]"); if (gr) { $$("[data-gruppo]").forEach((b) => b.setAttribute("aria-pressed", b === gr)); const u = $("[data-mostra]"); u.dataset.mostra = gr.dataset.gruppo; u.scrollLeft = 0; return; } const k = e.target.closest("button")?.dataset.ogg; if (!k) return; const o = V.OGGETTI[k]; if (s.ha.includes(k)) { V.prendi(s, k, oggi()); aggiorna(); return salva(); } if (V.chiuso(k, oggi())) return parla("attesa");
  // non è ancora suo: prima lo prova, poi decide chi gioca
  apri(""); prova = k; const manca = o.costo - s.stelle, si = $("[data-prendi]"); $(".provo p").textContent = manca > 0 ? t.mancano(t.ogg[k], manca) : t.chiedi(t.ogg[k], o.costo); si.hidden = manca > 0; $(".provo").hidden = false; giro = Math.round(giro / 6.2832) * 6.2832; giroV = 0; felice = 1.2; parla("prova"); aggiorna(); (manca > 0 ? $("[data-lascia]") : si).focus({ preventScroll: true }); });
function smetti() { if (!prova) return; prova = ""; $(".provo").hidden = true; aggiorna(); }
$("[data-prendi]").onclick = () => { const k = prova; if (!k) return; const x = V.prendi(s, k, oggi()); smetti(); aggiorna(); salva(); if (x === "nuovo") { parla(x); felice = 2.5; bolle(12); } $("[data-t=armadio]").focus({ preventScroll: true }); };
$("[data-lascia]").onclick = () => { const k = prova; smetti(); $(".detto").hidden = true; apri("armadio"); $(`[data-ogg=${k}]`).focus({ preventScroll: true }); };
addEventListener("keydown", (e) => { if (e.key === "Escape" && prova) return $("[data-lascia]").click(); if (e.key === "Escape" && !$(".cassetto:not([hidden])")?.hidden && modo === "cura") { const b = $("[aria-expanded=true]"); apri(""); b?.focus(); } });
// ---- dito e mouse
let asciutto = 0; // finito il bagno, per un attimo chi sta ancora strofinando non lo fa girare
const punto = new T.Vector2(), raggio = new T.Raycaster(), piano = new T.Plane(new T.Vector3(0, 0, 1), 0), P3 = new T.Vector3();
const suWesley = (e) => { const q = tela.getBoundingClientRect(); punto.set(((e.clientX - q.left) / q.width) * 2 - 1, 1 - ((e.clientY - q.top) / q.height) * 2); raggio.setFromCamera(punto, camera); return raggio; };
tela.addEventListener("pointerdown", (e) => { if (modo === "carico" || preso) return; preso = { fermo: modo === "bagno" || performance.now() < asciutto, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; tela.setPointerCapture(e.pointerId); muovi(e); });
tela.addEventListener("pointermove", muovi);
function muovi(e) {
  if (modo === "tuffo") { if (preso || e.pointerType === "mouse") { suWesley(e).ray.intersectPlane(piano, P3); if (gara) gara.meta = P3.x; } return; }
  if (modo === "bagno") {
    if (!preso && e.pointerType !== "mouse") return; const h = suWesley(e).intersectObject(w, true).find((x) => x.object.visible); piano.constant = -2.4; raggio.ray.intersectPlane(piano, P3); piano.constant = 0;
    const prima = spugna.position.clone(); spugna.position.copy(P3); if (!preso || !h) return;
    const d = Math.min(.8, prima.distanceTo(P3)); if (d < .02) return; scuoti = .3; insapona(h.point); if (V.strofina(s, d * 2.1)) { parla("pulito"); felice = 3; bolle(24); vai("cura"); salva(); } return aggiorna();
  }
  if (!preso || e.pointerId !== preso.id || preso.fermo) return; const dx = (e.clientX - preso.x) / Math.min(tela.clientWidth, 700); if (Math.abs(e.clientX - preso.x0) > 8 && modo === "cura") { giro += dx * 6; giroV = (dx * 6) / .016 * .3; } preso.x = e.clientX;
}
const lascia = (e) => { if (!preso || e.pointerId !== preso.id) return; if (preso.fermo) { preso = null; giroV = 0; return; } const corto = Math.hypot(e.clientX - preso.x0, e.clientY - preso.y0) < 9 && performance.now() - preso.t < 500; if (e.type === "pointerup" && corto && suWesley(e).intersectObject(w, true).length) tocca(); if (performance.now() - preso.t > 900) giroV *= .3; giroV = lim(giroV, -7, 7); preso = null; };
tela.addEventListener("pointerup", lascia); tela.addEventListener("pointercancel", lascia);
function tocca() { if (modo === "nanna") return parla("dorme"); if (modo !== "cura") return; apri(""); const x = V.coccola(s, Date.now()); scuoti = .8; if (x !== "broncio") { saltello = 1; felice = 1.6; bolle(6); } parla(x === "felice" ? V.umore(s) : x); aggiorna(); salva(); }
const giu = new Set(); addEventListener("blur", () => giu.clear()); addEventListener("keyup", (e) => giu.delete(e.key));
tela.addEventListener("keydown", (e) => {
  const lr = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
  if (lr) { e.preventDefault(); if (modo === "tuffo") giu.add(e.key); else if (modo === "cura") giro += lr * .3; }
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (modo === "bagno") { const a = Math.random() * 6; const q = new T.Vector3(Math.cos(a) * .9, 1.6 + Math.sin(a) * .9, 2.2); spugna.position.copy(q); insapona(q); if (V.strofina(s, 4)) { parla("pulito"); felice = 3; vai("cura"); salva(); } aggiorna(); } else if (modo !== "tuffo") tocca(); }
});
// ---- bolle e schiuma
function bolle(n) { if (calma.matches) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const b = crea("bolla"); b.position.set(caso(-1.7, 1.7), caso(.5, 3), caso(1.8, 2.6)); b.scale.setScalar(caso(.25, .7)); b.v = caso(1.2, 2.4); b.f = caso(0, 6); scena.add(b); extra.push(b); } }
function insapona(q) { if (schiuma.length > 70) return; const b = crea("schiuma"); b.position.copy(q).add(new T.Vector3(caso(-.15, .15), caso(-.15, .15), .05)); b.g = caso(.5, 1.25); b.scale.setScalar(.01); scena.add(b); schiuma.push(b); }
const butta = (o) => { scena.remove(o); o.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); };
// ---- il tuffo
/** La medusa si stringe e si allarga, i tentacoli la seguono in ritardo. */
function nuota(o, ora, k) { const a = Math.sin(ora * 4 + o.f) * (calma.matches ? .02 : .07); o.scale.set(k * (1 - a), k * (1 + a), k * (1 - a)); o.rotation.z = Math.sin(ora * 1.7 + o.f) * .1; o.children.forEach((x) => { if (x.userData.filo) x.rotation.z = Math.sin(ora * 4 + o.f - 1 + x.userData.filo) * .13; }); }
let gara = null; const alto = () => 2 * D * Math.tan((25 * Math.PI) / 360), largo = () => alto() * camera.aspect;
function tuffo() { vai("tuffo"); $(".fine").hidden = true; $(".detto").hidden = true; gara?.cose.forEach(butta); gara = { m: 0, stelle: 0, aria: 3, x: 0, meta: 0, cose: [], poi: .4, salvo: 0, t: 0, y: alto() * .2 }; tela.focus({ preventScroll: true }); }
function corsa(dt, ora) {
  const g = gara; if (!g || g.finita) return; g.t += dt; const v = Math.min(8.5, 3.3 + g.t * .06), A = alto(), L = Math.min(largo(), 9) / 2 - .7; g.m += v * dt * .9; g.salvo -= dt;
  if (giu.has("ArrowLeft")) g.meta -= 7 * dt; if (giu.has("ArrowRight")) g.meta += 7 * dt; g.meta = lim(g.meta, -L, L); const era = g.x; g.x += (g.meta - g.x) * (1 - Math.exp(-9 * dt)); g.vx = (g.x - era) / dt;
  if ((g.poi -= dt) < 0) { const q = Math.random(), k = q < .5 ? "stella" : q < .96 ? "medusa" : g.aria < 3 ? "bolla" : "stella", o = crea(k); o.k = k; o.position.set(caso(-L, L), -A / 2 - 1.2, 0); o.scale.setScalar(k === "medusa" ? .5 : k === "stella" ? .56 : .8); o.x0 = o.position.x; o.f = caso(0, 6); o.onda = k === "medusa" && g.m > 60 ? Math.min(1, g.m / 220) : 0; scena.add(o); g.cose.push(o); g.poi = caso(.75, 1.2) * 3.3 / v + .08; }
  for (const o of g.cose) {
    o.position.y += v * dt; o.position.x = lim(o.x0 + Math.sin(ora * 1.7 + o.f) * o.onda, -L, L); if (o.k === "stella") o.rotation.z = Math.sin(ora * 2 + o.f) * .16; else if (o.k === "medusa") nuota(o, ora, .5);
    if (o.position.y > A / 2 + 1.5) o.via = 1; else if (Math.hypot(o.position.x - g.x, (o.position.y - g.y - .1) * .9) < (o.k === "medusa" ? .84 : 1.05)) {
      if (o.k === "medusa") { if (g.salvo > 0) continue; g.aria--; g.salvo = 1.6; scuoti = .7; if (!g.aria) { o.via = 1; fine(); break; } } else { o.via = 1; if (o.k === "stella") { g.stelle++; felice = .5; } else g.aria = Math.min(3, g.aria + 1); }
    }
  }
  g.cose = g.cose.filter((o) => !o.via || (butta(o), false));
  $("[data-gm]").textContent = Math.floor(g.m) + " m"; $("[data-aria]").textContent = "●".repeat(g.aria) + "○".repeat(3 - g.aria) + "  ★ " + g.stelle; S.style.setProperty("--giu", Math.min(100, g.m / 2.5) + "%");
}
function fine() { const g = gara; g.finita = true; const m = Math.floor(g.m), r = V.fineTuffo(s, m, g.stelle); s.t = Date.now(); salva(); $("[data-ris]").textContent = `${t.ris(m, g.stelle)} ${r ? t.record : t.rec(s.record)}`; $("[data-ancora]").hidden = !V.puoTuffarsi(s); $(".fine").hidden = false; $(".fine h2").focus({ preventScroll: true }); }
function torna() { gara?.cose.forEach(butta); gara = null; $(".fine").hidden = true; vai("cura"); parla(V.umore(s)); $("[data-t=tuffo]").focus({ preventScroll: true }); }
$("[data-esci]").onclick = () => gara && !gara.finita && fine(); $("[data-ancora]").onclick = tuffo; $("[data-torna]").onclick = torna;
// ---- ogni fotogramma
function passo(dt, ora) {
  const su0 = prova ? $(".provo").offsetHeight * .35 : 0; if (Math.abs(su0 - alza) > .3) { alza += (su0 - alza) * (calma.matches ? 1 : 1 - Math.exp(-9 * dt)); camera.setViewOffset(tela.clientWidth, tela.clientHeight, 0, alza, tela.clientWidth, tela.clientHeight); } // la scena si alza sopra il riquadro della prova
  const lento = calma.matches ? .25 : 1, dorme = modo === "nanna", inGara = modo === "tuffo", u = V.umore(s), triste = !inGara && !dorme && u !== "bene";
  felice = Math.max(0, felice - dt); scuoti = Math.max(0, scuoti - dt); saltello = Math.max(0, saltello - dt * 1.7); mastica = Math.max(0, mastica - dt);
  if (!preso && modo === "cura") { giro += giroV * dt; giroV *= Math.exp(-2.4 * dt); }
  if (inGara) { corsa(dt, ora); const g = gara; if (g) { fig.scale.setScalar(.44); fig.position.set(g.x, g.y - .75, 0); w.rotation.set(.12, lim((g.vx || 0) * .07, -.6, .6), lim(-(g.vx || 0) * .05, -.4, .4)); w.visible = g.finita || g.salvo <= 0 || Math.sin(ora * 26) > -.35; } }
  else { w.visible = true; fig.scale.setScalar(1); const h = Math.sin(saltello * Math.PI) * .45 + Math.sin(ora * 1.6) * .05 * lento; fig.position.set(0, Math.max(-.02, h + .03), 0); const muso = u === "broncio" ? -.75 : 0; w.rotation.set(dorme ? .09 : triste ? .05 : 0, giro + muso + (scuoti > 0 && modo !== "bagno" && performance.now() > asciutto ? Math.sin(ora * 30) * .05 * lento : 0), Math.sin(ora * (dorme ? .9 : 1.25)) * .022 * lento); ombra.scale.set(1 - h * .25, .8 - h * .2, 1); }
  const resp = 1 + Math.sin(ora * (dorme ? 1.3 : 2.1)) * .008; w.scale.set(1 / resp, resp, 1 / resp);
  const o = Math.sin(ora * (inGara ? 9 : 1.9)) * (inGara ? .14 : .035) * lento + (scuoti > 0 ? Math.sin(ora * 24) * .1 * lento : 0), su = felice > 0 ? .2 : triste || dorme ? -.06 : 0;
  p.orecchioS.rotation.z = -su + o; p.orecchioD.rotation.z = su - o; const f = Math.sin(ora * (inGara ? 11 : felice ? 12 : 2.2)) * (inGara || felice ? .28 : .06) * lento; p.pinnaS.rotation.z = -Math.abs(f); p.pinnaD.rotation.z = Math.abs(f);
  p.coda.rotation.y = Math.sin(ora * (inGara || felice ? 10 : 1.7)) * (inGara || felice ? .35 : .12) * lento; const z = Math.sin(ora * 9) * (inGara ? .3 : 0) * lento; p.scarpaS.rotation.x = z; p.scarpaD.rotation.x = -z; p.zampaS.rotation.x = p.zampaD.rotation.x = felice ? Math.sin(ora * 11) * .1 * lento : 0;
  p.ciglia.position.y = 2.33 + (felice ? .05 : triste ? -.05 : 0); p.bocca.scale.y = mastica > 0 ? .75 + Math.sin(ora * 20) * .3 : dorme ? .8 : 1;
  if ((batti -= dt) < 0) { batti = caso(2.2, 5.5); chiusi = .13; } chiusi = Math.max(0, chiusi - dt); const c = dorme || chiusi > 0 || (felice > .8 && !inGara); cigliaChiuse.visible = c; p.occhioS.visible = p.occhioD.visible = !c;
  if (cibo) { cibo.t += dt; const k = Math.min(1, cibo.t / .8), e = k * k * (3 - 2 * k); cibo.position.set(0, .2 + e * 1.3 + Math.sin(k * Math.PI) * .7, 5 - e * 2.55); cibo.rotation.z = (1 - e) * 1.2; if (k === 1) { mastica = 1.6; const r = 1 - (cibo.t - .8) / 1.4; cibo.scale.setScalar(Math.max(.01, Math.ceil(r * 3) / 3)); if (r <= 0) { parla(cibo.k === "suppli" ? "suppli" : "gnam"); felice = 1.4; bolle(5); butta(cibo); cibo = null; } } }
  for (let i = extra.length; i--;) { const b = extra[i]; b.position.y += b.v * dt; b.position.x += Math.sin(ora * 3 + b.f) * .3 * dt; if (b.position.y > 6) { butta(b); extra.splice(i, 1); } }
  for (let i = schiuma.length; i--;) { const b = schiuma[i]; if (b.via) { b.position.y += dt * 1.6; b.scale.multiplyScalar(Math.exp(-2.6 * dt)); if (b.scale.x < .06) { butta(b); schiuma.splice(i, 1); } } else b.scale.setScalar(b.scale.x + (b.g - b.scale.x) * Math.min(1, dt * 9)); }
  if (modo === "bagno") spugna.rotation.z = Math.sin(ora * 9) * (scuoti > 0 ? .25 : .05);
  if (!inGara) {
    arredi.paperella.position.y = POSTI.paperella[1] + Math.sin(ora * 1.3) * .12 * lento; arredi.paperella.rotation.z = Math.sin(ora * 1.1) * .1 * lento; arredi.lampada.position.y = POSTI.lampada[1] + Math.sin(ora * 1.1 + 2) * .16 * lento; arredi.lampada.scale.y = POSTI.lampada[3] * (1 + Math.sin(ora * 2.4) * .05 * lento);
    arredi.granchio.position.x = POSTI.granchio[0] + Math.sin(ora * .7) * .14 * lento; arredi.granchio.rotation.z = Math.sin(ora * 5) * .05 * lento; arredi.festone.rotation.z = Math.sin(ora * .8) * .015 * lento;
    const luce = dorme && arredi.lampada.visible; if (luce) { P3.copy(arredi.lampada.position).project(camera); S.style.setProperty("--lx", ((P3.x + 1) / 2) * tela.clientWidth + "px"); S.style.setProperty("--ly", ((1 - P3.y) / 2) * tela.clientHeight + "px"); } S.style.setProperty("--lr", luce ? "210px" : "0px");
  }
  arredi.alga.rotation.z = Math.sin(ora * .9) * .05 * lento; if (!inGara && Math.random() < dt * .25 && extra.length < 6) { bolle(1); const b = extra.at(-1); b.position.set(caso(-3, 3), -.2, -1.5); }
  const d = $(".detto"); if (!d.hidden) { P3.set(.75, 3.75, 1).project(camera); const X = ((P3.x + 1) / 2) * tela.clientWidth, Y = ((1 - P3.y) / 2) * tela.clientHeight; d.style.transform = `translate(${Math.round(lim(X, 10, tela.clientWidth - d.offsetWidth - 10))}px,${Math.round(Math.max(96, Y - d.offsetHeight))}px)`; }
}
