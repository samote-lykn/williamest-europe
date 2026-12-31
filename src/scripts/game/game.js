import * as T from "three";
import { wesley, INK } from "./model.js";
import { create, PLACES } from "./items.js";
import { TV } from "../../lib/gameTexts.js";
import * as V from "../../lib/game.js";
import { OLD_KEY, upgradeSave } from "../../lib/oldSave.js";
import { today } from "../../lib/descent.js";
const S = document.querySelector(".game"), t = TV[document.documentElement.lang], $ = (q) => S.querySelector(q), $$ = (q) => [...S.querySelectorAll(q)], canvas = $("canvas");
const reducedMotion = matchMedia("(prefers-reduced-motion:reduce)"), SAVE_KEY = "wesley-game", random = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// ---- saving (if the browser blocks it, the game still works)
// Preview only, with ?test: play without reading or writing progress.
const TEST_MODE = import.meta.env.DEV && location.search.includes("test");
let s; try { if (TEST_MODE) throw 0; s = V.readSave(localStorage.getItem(SAVE_KEY) ?? upgradeSave(localStorage.getItem(OLD_KEY)), Date.now()); } catch { s = V.newGame(Date.now()); }
const save = () => { if (TEST_MODE) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch { /* no storage */ } };
let trying = "", lift = 0, mode = "loading", w, p, scene, camera, draw, figure, D = 14;
const extra = [], worn = {}, ornaments = {}, stains = [], foam = [];
let turn = 0, turnSpeed = 0, grabbed = null, happy = 0, shake = 0, chewing = 0, hop = 0, nextBlink = 2, blink = 0, food = null, sponge, shadow, seabed, closedEyes;

start().catch((e) => { console.error(e); $("[data-status]").textContent = t.no3d; });
async function start() {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setClearColor(0, 0);
  ({ whole: w, p } = await wesley(S.dataset.model));
  scene = new T.Scene(); camera = new T.PerspectiveCamera(25, 1, 1, 80); figure = new T.Group(); figure.add(w); scene.add(figure);
  const sun = new T.DirectionalLight(0xffffff, 2.9); sun.position.set(-5, 7.6, 10.5); scene.add(sun);
  seabed = new T.Group(); scene.add(seabed);
  const sand = new T.Mesh(new T.SphereGeometry(40, 96, 48, 0, 7, 0, .5), new T.MeshBasicMaterial({ color: 0xf0d49c })); sand.position.y = -40.32; seabed.add(sand);
  shadow = new T.Mesh(new T.CircleGeometry(1.75, 48), new T.MeshBasicMaterial({ color: 0xc9a56f, transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.scale.y = .8; shadow.position.y = -.29; seabed.add(shadow);
  // closed eyes: two pencil arcs resting on the face
  closedEyes = new T.Group(); w.add(closedEyes); w.updateMatrixWorld(true);
  const ray = new T.Raycaster(), face = p.body.children;
  const hitFront = (x, y, targets = face) => { ray.set(new T.Vector3(x, y, 9), new T.Vector3(0, 0, -1)); return ray.intersectObjects(targets, false)[0]; };
  for (const q of [-1, 1]) { const pp = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * 2 - 1, x = q * .5 + a * .2, y = 1.93 + a * a * .1, h = hitFront(x, y); pp.push(new T.Vector3(x, y, (h?.point.z ?? 1.95) + .035)); } closedEyes.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pp), 20, .034, 8), new T.MeshBasicMaterial({ color: INK }))); }
  // sand on him when he's dirty
  for (const [x, y, k] of [[-.95, 1.15, 1], [.55, .95, .8], [1.1, 2.55, .8], [-.72, 1.55, .6], [.15, 2.85, .7], [-1.25, 2.3, .7]]) { const h = hitFront(x, y, [...face, ...p.earL.children, ...p.earR.children, ...p.finL.children]); if (!h) continue; const m = create("stain"); m.position.copy(h.point); m.lookAt(h.point.clone().add(h.face.normal.clone().multiplyScalar(h.face.normal.z < 0 ? -1 : 1))); m.scale.setScalar(k); w.add(m); stains.push(m); }
  sponge = create("sponge"); sponge.visible = false; scene.add(sponge);
  for (const [k, q] of Object.entries(PLACES)) { const o = create(k), a = V.ITEMS[k].type === "ornament"; o.position.set(q[0], q[1], q[2]); o.rotation.set(0, q[4], q[5]); o.scale.setScalar(q[3]); (a ? seabed : w).add(o); (a ? ornaments : worn)[k] = o; }
  takePhotos(r);
  const measure = () => { const W = Math.max(1, canvas.clientWidth), H = Math.max(1, canvas.clientHeight); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(W, H, false); camera.clearViewOffset(); lift = 0; camera.aspect = W / H; camera.updateProjectionMatrix(); D = Math.max(16.5, 11.2 / camera.aspect); ornaments.colosseum.position.x = clamp(.2217 * camera.aspect * (D + 5) - 1.9, 2.6, 5.2); const edge = clamp(.2217 * camera.aspect * (D + .7) - .55, 1.7, 2.3); ornaments.lamp.position.x = -edge; ornaments.duck.position.x = edge; frameCamera(); };
  new ResizeObserver(measure).observe(canvas);
  draw = () => r.render(scene, camera);
  $("[data-status]").hidden = true; $$(".buttons button").forEach((b) => (b.disabled = false));
  const woke = V.passTime(s, Date.now()); setMode(s.asleep ? "sleep" : "care"); measure(); refresh(); save();
  say(woke ? "awake" : today() >= V.GIFT_DAY && !s.owned.includes("laurel") ? "gift" : V.mood(s));
  let previous = 0; requestAnimationFrame(function loop(now) { requestAnimationFrame(loop); if (document.hidden) { previous = 0; return; } const dt = previous ? Math.min(.05, (now - previous) / 1000) : .016; previous = now; step(dt, now / 1000); draw(); });
  setInterval(() => { if (mode === "dive" || document.hidden) return; if (V.passTime(s, Date.now())) { setMode("care"); say("awake"); happy = 2; } refresh(); save(); }, 1000);
  addEventListener("visibilitychange", () => { if (document.hidden) save(); });
  if (import.meta.env.DEV) window.game = { s, rot: () => w.rotation.y, race: () => race, setMode, refresh, dive, step, draw: () => draw(), turn: (g) => (turn = g), set: (x) => { Object.assign(s, x); refresh(); } };
}
function frameCamera() { const dive = mode === "dive"; const y = dive ? 0 : 1.75, raise = dive ? 0 : D * .075; camera.position.set(0, y + raise, D); camera.lookAt(0, y - (dive ? 0 : .12), 0); camera.updateMatrixWorld(); }
/** Thumbnails of closet and pantry: the same 3D items, photographed once. */
function takePhotos(r) {
  const sc = new T.Scene(), c = new T.PerspectiveCamera(25, 1, .1, 50), l = new T.DirectionalLight(0xffffff, 2.9), box = new T.Box3(), q = new T.Sphere(); l.position.set(-5, 7.6, 10.5); sc.add(l); r.setPixelRatio(1); r.setSize(144, 144, false);
  for (const f of $$("[data-photo]")) { const o = create(f.dataset.photo); sc.add(o); box.setFromObject(o).getBoundingSphere(q); c.position.set(q.center.x, q.center.y + q.radius * 1.1, q.center.z + q.radius * 4.6); c.lookAt(q.center); r.render(sc, c); f.getContext("2d").drawImage(r.domElement, 0, 0, 144, 144); sc.remove(o); }
}
// ---- screen
function refresh() {
  for (const b of $$("[data-b]")) { const v = Math.round(s[b.dataset.b]); b.style.setProperty("--v", v); b.setAttribute("aria-valuenow", v); b.toggleAttribute("data-low", v < 25 && b.dataset.b !== "courage"); }
  $("[data-metres]").textContent = t.metres(Math.round(s.courage)); $("[data-stars]").textContent = s.stars;
  if (mode !== "dive") S.style.setProperty("--depth", s.courage + "%"); S.style.setProperty("--dark", mode === "sleep" ? .62 : 0);
  for (const k in worn) worn[k].visible = (worn[trying] ? trying : s.hat) === k; for (const k in ornaments) ornaments[k].visible = trying === k || s.ornaments.includes(k);
  stains.forEach((m, i) => (m.visible = s.clean < 72 - i * 11));
  for (const b of $$("[data-item]")) { const k = b.dataset.item, o = V.ITEMS[k], owned = s.owned.includes(k), used = s.hat === k || s.ornaments.includes(k); if (owned) b.setAttribute("aria-pressed", used); else b.removeAttribute("aria-pressed"); b.querySelector("small").textContent = used ? t.inUse : owned ? t.yours : V.isLocked(k, today()) ? t.pending : o.gift ? t.gift : "★ " + o.cost; }
}
let hushTimer; function say(k) { const d = $(".speech"); d.textContent = pick(t.lines[k]); d.hidden = false; clearTimeout(hushTimer); hushTimer = setTimeout(() => (d.hidden = true), 4200); }
function setMode(m) {
  if (mode === "bath" && m !== "bath") dryUntil = performance.now() + 1200; mode = S.dataset.mode = m; s.asleep = m === "sleep"; turnSpeed = 0; sponge.visible = m === "bath"; seabed.visible = m !== "dive"; if (m !== "bath") foam.forEach((x) => (x.gone = 1));
  $(".help").textContent = m === "bath" ? t.helpBath : m === "dive" ? t.helpDive : m === "sleep" ? "" : t.help;
  $("[data-t=bath] span").textContent = m === "bath" ? t.dry : t.buttons.bath; $("[data-t=sleep] span").textContent = m === "sleep" ? t.wake : t.buttons.sleep;
  $("[data-t=bath]").setAttribute("aria-pressed", m === "bath"); $("[data-t=sleep]").setAttribute("aria-pressed", m === "sleep");
  $(".race").hidden = m !== "dive"; if (m === "bath" || m === "dive") turn = 0; openDrawer(""); frameCamera(); refresh();
}
function openDrawer(k) { stopTrying(); for (const c of $$(".drawer")) { const yes = c.dataset.c === k && c.hidden; c.hidden = !yes; $(`[data-t=${c.dataset.c}]`).setAttribute("aria-expanded", yes); } }
$(".buttons").addEventListener("click", (e) => {
  const k = e.target.closest("button")?.dataset.t; if (!k || mode === "loading") return;
  if (k === "sleep") { if (mode === "sleep") { setMode("care"); say("awake"); } else if (s.energy > 92) { setMode("care"); say("rested"); } else { say("goodnight"); setMode("sleep"); } return save(); }
  if (mode === "sleep") return say("asleep");
  if (k === "bath") { if (mode === "bath") setMode("care"); else if (s.clean >= 99) { setMode("care"); say("washed"); } else { setMode("bath"); sponge.position.set(1.7, 2.2, 2.6); } return; }
  if (k === "dive") return V.canDive(s) ? dive() : say("sleepy");
  if (mode === "bath") setMode("care"); openDrawer(k);
});
$("[data-c=food]").addEventListener("click", (e) => {
  const k = e.target.closest("button")?.dataset.food; if (!k || food) return; const no = V.eat(s, k);
  if (no) return say(no === "stars" ? "poor" : no);
  food = create(k); food.position.set(0, .2, 5); food.k = k; food.t = 0; scene.add(food); turn = Math.round(turn / 6.2832) * 6.2832; turnSpeed = 0; openDrawer(""); refresh(); save();
});
$("[data-c=closet]").addEventListener("click", (e) => { const gr = e.target.closest("[data-group]"); if (gr) { $$("[data-group]").forEach((b) => b.setAttribute("aria-pressed", b === gr)); const u = $("[data-show]"); u.dataset.show = gr.dataset.group; u.scrollLeft = 0; return; } const k = e.target.closest("button")?.dataset.item; if (!k) return; const o = V.ITEMS[k]; if (s.owned.includes(k)) { V.takeItem(s, k, today()); refresh(); return save(); } if (V.isLocked(k, today())) return say("pending");
  // not his yet: he tries it on first, then the player decides
  openDrawer(""); trying = k; const missing = o.cost - s.stars, yes = $("[data-take]"); $(".try-on p").textContent = missing > 0 ? t.youNeed(t.items[k], missing) : t.ask(t.items[k], o.cost); yes.hidden = missing > 0; $(".try-on").hidden = false; turn = Math.round(turn / 6.2832) * 6.2832; turnSpeed = 0; happy = 1.2; say("trying"); refresh(); (missing > 0 ? $("[data-leave]") : yes).focus({ preventScroll: true }); });
function stopTrying() { if (!trying) return; trying = ""; $(".try-on").hidden = true; refresh(); }
$("[data-take]").onclick = () => { const k = trying; if (!k) return; const x = V.takeItem(s, k, today()); stopTrying(); refresh(); save(); if (x === "new") { say(x); happy = 2.5; bubbles(12); } $("[data-t=closet]").focus({ preventScroll: true }); };
$("[data-leave]").onclick = () => { const k = trying; stopTrying(); $(".speech").hidden = true; openDrawer("closet"); $(`[data-item=${k}]`).focus({ preventScroll: true }); };
addEventListener("keydown", (e) => { if (e.key === "Escape" && trying) return $("[data-leave]").click(); if (e.key === "Escape" && !$(".drawer:not([hidden])")?.hidden && mode === "care") { const b = $("[aria-expanded=true]"); openDrawer(""); b?.focus(); } });
// ---- finger and mouse
let dryUntil = 0; // after the bath, whoever is still rubbing doesn't turn him for a moment
const pointer = new T.Vector2(), ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 0, 1), 0), P3 = new T.Vector3();
const rayAt = (e) => { const q = canvas.getBoundingClientRect(); pointer.set(((e.clientX - q.left) / q.width) * 2 - 1, 1 - ((e.clientY - q.top) / q.height) * 2); ray.setFromCamera(pointer, camera); return ray; };
canvas.addEventListener("pointerdown", (e) => { if (mode === "loading" || grabbed) return; grabbed = { still: mode === "bath" || performance.now() < dryUntil, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; canvas.setPointerCapture(e.pointerId); move(e); });
canvas.addEventListener("pointermove", move);
function move(e) {
  if (mode === "dive") { if (grabbed || e.pointerType === "mouse") { rayAt(e).ray.intersectPlane(plane, P3); if (race) race.target = P3.x; } return; }
  if (mode === "bath") {
    if (!grabbed && e.pointerType !== "mouse") return; const h = rayAt(e).intersectObject(w, true).find((x) => x.object.visible); plane.constant = -2.4; ray.ray.intersectPlane(plane, P3); plane.constant = 0;
    const previous = sponge.position.clone(); sponge.position.copy(P3); if (!grabbed || !h) return;
    const d = Math.min(.8, previous.distanceTo(P3)); if (d < .02) return; shake = .3; lather(h.point); if (V.scrub(s, d * 2.1)) { say("clean"); happy = 3; bubbles(24); setMode("care"); save(); } return refresh();
  }
  if (!grabbed || e.pointerId !== grabbed.id || grabbed.still) return; const dx = (e.clientX - grabbed.x) / Math.min(canvas.clientWidth, 700); if (Math.abs(e.clientX - grabbed.x0) > 8 && mode === "care") { turn += dx * 6; turnSpeed = (dx * 6) / .016 * .3; } grabbed.x = e.clientX;
}
const release = (e) => { if (!grabbed || e.pointerId !== grabbed.id) return; if (grabbed.still) { grabbed = null; turnSpeed = 0; return; } const short = Math.hypot(e.clientX - grabbed.x0, e.clientY - grabbed.y0) < 9 && performance.now() - grabbed.t < 500; if (e.type === "pointerup" && short && rayAt(e).intersectObject(w, true).length) tap(); if (performance.now() - grabbed.t > 900) turnSpeed *= .3; turnSpeed = clamp(turnSpeed, -7, 7); grabbed = null; };
canvas.addEventListener("pointerup", release); canvas.addEventListener("pointercancel", release);
function tap() { if (mode === "sleep") return say("asleep"); if (mode !== "care") return; openDrawer(""); const x = V.cuddle(s, Date.now()); shake = .8; if (x !== "grumpy") { hop = 1; happy = 1.6; bubbles(6); } say(x === "happy" ? V.mood(s) : x); refresh(); save(); }
const heldKeys = new Set(); addEventListener("blur", () => heldKeys.clear()); addEventListener("keyup", (e) => heldKeys.delete(e.key));
canvas.addEventListener("keydown", (e) => {
  const lr = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
  if (lr) { e.preventDefault(); if (mode === "dive") heldKeys.add(e.key); else if (mode === "care") turn += lr * .3; }
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (mode === "bath") { const a = Math.random() * 6; const q = new T.Vector3(Math.cos(a) * .9, 1.6 + Math.sin(a) * .9, 2.2); sponge.position.copy(q); lather(q); if (V.scrub(s, 4)) { say("clean"); happy = 3; setMode("care"); save(); } refresh(); } else if (mode !== "dive") tap(); }
});
// ---- bubbles and foam
function bubbles(n) { if (reducedMotion.matches) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const b = create("bubble"); b.position.set(random(-1.7, 1.7), random(.5, 3), random(1.8, 2.6)); b.scale.setScalar(random(.25, .7)); b.v = random(1.2, 2.4); b.f = random(0, 6); scene.add(b); extra.push(b); } }
function lather(q) { if (foam.length > 70) return; const b = create("foam"); b.position.copy(q).add(new T.Vector3(random(-.15, .15), random(-.15, .15), .05)); b.g = random(.5, 1.25); b.scale.setScalar(.01); scene.add(b); foam.push(b); }
const discard = (o) => { scene.remove(o); o.traverse((m) => { m.geometry?.dispose(); m.material?.dispose(); }); };
// ---- the dive
/** The jellyfish squeezes and widens, its tentacles follow with a lag. */
function swim(o, now, k) { const a = Math.sin(now * 4 + o.f) * (reducedMotion.matches ? .02 : .07); o.scale.set(k * (1 - a), k * (1 + a), k * (1 - a)); o.rotation.z = Math.sin(now * 1.7 + o.f) * .1; o.children.forEach((x) => { if (x.userData.lag) x.rotation.z = Math.sin(now * 4 + o.f - 1 + x.userData.lag) * .13; }); }
let race = null; const viewHeight = () => 2 * D * Math.tan((25 * Math.PI) / 360), viewWidth = () => viewHeight() * camera.aspect;
function dive() { setMode("dive"); $(".end").hidden = true; $(".speech").hidden = true; race?.things.forEach(discard); race = { m: 0, stars: 0, air: 3, x: 0, target: 0, things: [], next: .4, safe: 0, t: 0, y: viewHeight() * .2 }; canvas.focus({ preventScroll: true }); }
function runRace(dt, now) {
  const g = race; if (!g || g.over) return; g.t += dt; const v = Math.min(8.5, 3.3 + g.t * .06), A = viewHeight(), L = Math.min(viewWidth(), 9) / 2 - .7; g.m += v * dt * .9; g.safe -= dt;
  if (heldKeys.has("ArrowLeft")) g.target -= 7 * dt; if (heldKeys.has("ArrowRight")) g.target += 7 * dt; g.target = clamp(g.target, -L, L); const before = g.x; g.x += (g.target - g.x) * (1 - Math.exp(-9 * dt)); g.vx = (g.x - before) / dt;
  if ((g.next -= dt) < 0) { const q = Math.random(), k = q < .5 ? "star" : q < .96 ? "jellyfish" : g.air < 3 ? "bubble" : "star", o = create(k); o.k = k; o.position.set(random(-L, L), -A / 2 - 1.2, 0); o.scale.setScalar(k === "jellyfish" ? .5 : k === "star" ? .56 : .8); o.x0 = o.position.x; o.f = random(0, 6); o.sway = k === "jellyfish" && g.m > 60 ? Math.min(1, g.m / 220) : 0; scene.add(o); g.things.push(o); g.next = random(.75, 1.2) * 3.3 / v + .08; }
  for (const o of g.things) {
    o.position.y += v * dt; o.position.x = clamp(o.x0 + Math.sin(now * 1.7 + o.f) * o.sway, -L, L); if (o.k === "star") o.rotation.z = Math.sin(now * 2 + o.f) * .16; else if (o.k === "jellyfish") swim(o, now, .5);
    if (o.position.y > A / 2 + 1.5) o.gone = 1; else if (Math.hypot(o.position.x - g.x, (o.position.y - g.y - .1) * .9) < (o.k === "jellyfish" ? .84 : 1.05)) {
      if (o.k === "jellyfish") { if (g.safe > 0) continue; g.air--; g.safe = 1.6; shake = .7; if (!g.air) { o.gone = 1; finish(); break; } } else { o.gone = 1; if (o.k === "star") { g.stars++; happy = .5; } else g.air = Math.min(3, g.air + 1); }
    }
  }
  g.things = g.things.filter((o) => !o.gone || (discard(o), false));
  $("[data-gm]").textContent = Math.floor(g.m) + " m"; $("[data-air]").textContent = "●".repeat(g.air) + "○".repeat(3 - g.air) + "  ★ " + g.stars; S.style.setProperty("--depth", Math.min(100, g.m / 2.5) + "%");
}
function finish() { const g = race; g.over = true; const m = Math.floor(g.m), r = V.endDive(s, m, g.stars); s.t = Date.now(); save(); $("[data-result]").textContent = `${t.result(m, g.stars)} ${r ? t.record : t.best(s.record)}`; $("[data-again]").hidden = !V.canDive(s); $(".end").hidden = false; $(".end h2").focus({ preventScroll: true }); }
function goBack() { race?.things.forEach(discard); race = null; $(".end").hidden = true; setMode("care"); say(V.mood(s)); $("[data-t=dive]").focus({ preventScroll: true }); }
$("[data-exit]").onclick = () => race && !race.over && finish(); $("[data-again]").onclick = dive; $("[data-back]").onclick = goBack;
// ---- every frame
function step(dt, now) {
  const targetLift = trying ? $(".try-on").offsetHeight * .35 : 0; if (Math.abs(targetLift - lift) > .3) { lift += (targetLift - lift) * (reducedMotion.matches ? 1 : 1 - Math.exp(-9 * dt)); camera.setViewOffset(canvas.clientWidth, canvas.clientHeight, 0, lift, canvas.clientWidth, canvas.clientHeight); } // the scene lifts above the try-on box
  const motion = reducedMotion.matches ? .25 : 1, asleep = mode === "sleep", racing = mode === "dive", u = V.mood(s), sad = !racing && !asleep && u !== "well";
  happy = Math.max(0, happy - dt); shake = Math.max(0, shake - dt); hop = Math.max(0, hop - dt * 1.7); chewing = Math.max(0, chewing - dt);
  if (!grabbed && mode === "care") { turn += turnSpeed * dt; turnSpeed *= Math.exp(-2.4 * dt); }
  if (racing) { runRace(dt, now); const g = race; if (g) { figure.scale.setScalar(.44); figure.position.set(g.x, g.y - .75, 0); w.rotation.set(.12, clamp((g.vx || 0) * .07, -.6, .6), clamp(-(g.vx || 0) * .05, -.4, .4)); w.visible = g.over || g.safe <= 0 || Math.sin(now * 26) > -.35; } }
  else { w.visible = true; figure.scale.setScalar(1); const h = Math.sin(hop * Math.PI) * .45 + Math.sin(now * 1.6) * .05 * motion; figure.position.set(0, Math.max(-.02, h + .03), 0); const turnAway = u === "grumpy" ? -.75 : 0; w.rotation.set(asleep ? .09 : sad ? .05 : 0, turn + turnAway + (shake > 0 && mode !== "bath" && performance.now() > dryUntil ? Math.sin(now * 30) * .05 * motion : 0), Math.sin(now * (asleep ? .9 : 1.25)) * .022 * motion); shadow.scale.set(1 - h * .25, .8 - h * .2, 1); }
  const breath = 1 + Math.sin(now * (asleep ? 1.3 : 2.1)) * .008; w.scale.set(1 / breath, breath, 1 / breath);
  const o = Math.sin(now * (racing ? 9 : 1.9)) * (racing ? .14 : .035) * motion + (shake > 0 ? Math.sin(now * 24) * .1 * motion : 0), raise = happy > 0 ? .2 : sad || asleep ? -.06 : 0;
  p.earL.rotation.z = -raise + o; p.earR.rotation.z = raise - o; const f = Math.sin(now * (racing ? 11 : happy ? 12 : 2.2)) * (racing || happy ? .28 : .06) * motion; p.finL.rotation.z = -Math.abs(f); p.finR.rotation.z = Math.abs(f);
  p.tail.rotation.y = Math.sin(now * (racing || happy ? 10 : 1.7)) * (racing || happy ? .35 : .12) * motion; const z = Math.sin(now * 9) * (racing ? .3 : 0) * motion; p.shoeL.rotation.x = z; p.shoeR.rotation.x = -z; p.legL.rotation.x = p.legR.rotation.x = happy ? Math.sin(now * 11) * .1 * motion : 0;
  p.brows.position.y = 2.33 + (happy ? .05 : sad ? -.05 : 0); p.mouth.scale.y = chewing > 0 ? .75 + Math.sin(now * 20) * .3 : asleep ? .8 : 1;
  if ((nextBlink -= dt) < 0) { nextBlink = random(2.2, 5.5); blink = .13; } blink = Math.max(0, blink - dt); const c = asleep || blink > 0 || (happy > .8 && !racing); closedEyes.visible = c; p.eyeL.visible = p.eyeR.visible = !c;
  if (food) { food.t += dt; const k = Math.min(1, food.t / .8), e = k * k * (3 - 2 * k); food.position.set(0, .2 + e * 1.3 + Math.sin(k * Math.PI) * .7, 5 - e * 2.55); food.rotation.z = (1 - e) * 1.2; if (k === 1) { chewing = 1.6; const r = 1 - (food.t - .8) / 1.4; food.scale.setScalar(Math.max(.01, Math.ceil(r * 3) / 3)); if (r <= 0) { say(food.k === "suppli" ? "suppli" : "nom"); happy = 1.4; bubbles(5); discard(food); food = null; } } }
  for (let i = extra.length; i--;) { const b = extra[i]; b.position.y += b.v * dt; b.position.x += Math.sin(now * 3 + b.f) * .3 * dt; if (b.position.y > 6) { discard(b); extra.splice(i, 1); } }
  for (let i = foam.length; i--;) { const b = foam[i]; if (b.gone) { b.position.y += dt * 1.6; b.scale.multiplyScalar(Math.exp(-2.6 * dt)); if (b.scale.x < .06) { discard(b); foam.splice(i, 1); } } else b.scale.setScalar(b.scale.x + (b.g - b.scale.x) * Math.min(1, dt * 9)); }
  if (mode === "bath") sponge.rotation.z = Math.sin(now * 9) * (shake > 0 ? .25 : .05);
  if (!racing) {
    ornaments.duck.position.y = PLACES.duck[1] + Math.sin(now * 1.3) * .12 * motion; ornaments.duck.rotation.z = Math.sin(now * 1.1) * .1 * motion; ornaments.lamp.position.y = PLACES.lamp[1] + Math.sin(now * 1.1 + 2) * .16 * motion; ornaments.lamp.scale.y = PLACES.lamp[3] * (1 + Math.sin(now * 2.4) * .05 * motion);
    ornaments.crab.position.x = PLACES.crab[0] + Math.sin(now * .7) * .14 * motion; ornaments.crab.rotation.z = Math.sin(now * 5) * .05 * motion; ornaments.bunting.rotation.z = Math.sin(now * .8) * .015 * motion;
    const lit = asleep && ornaments.lamp.visible; if (lit) { P3.copy(ornaments.lamp.position).project(camera); S.style.setProperty("--lx", ((P3.x + 1) / 2) * canvas.clientWidth + "px"); S.style.setProperty("--ly", ((1 - P3.y) / 2) * canvas.clientHeight + "px"); } S.style.setProperty("--lr", lit ? "210px" : "0px");
  }
  ornaments.seaweed.rotation.z = Math.sin(now * .9) * .05 * motion; if (!racing && Math.random() < dt * .25 && extra.length < 6) { bubbles(1); const b = extra.at(-1); b.position.set(random(-3, 3), -.2, -1.5); }
  const d = $(".speech"); if (!d.hidden) { P3.set(.75, 3.75, 1).project(camera); const X = ((P3.x + 1) / 2) * canvas.clientWidth, Y = ((1 - P3.y) / 2) * canvas.clientHeight; d.style.transform = `translate(${Math.round(clamp(X, 10, canvas.clientWidth - d.offsetWidth - 10))}px,${Math.round(Math.max(96, Y - d.offsetHeight))}px)`; }
}
