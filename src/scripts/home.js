import { layers, html, today } from "../lib/descent.js";
const box = document.querySelector(".descent"), d = box.dataset;
if (today() !== d.day) box.querySelector("[data-layers]").innerHTML = html(layers(JSON.parse(d.activities), today(), !!d.message, d.l), d.base, d.l);

// The bubble tells Wesley's depth while scrolling.
const tap = box.querySelector(".tap"), bubble = box.querySelector(".bubble"), phrases = JSON.parse(d.phrases);
let points = [], talking = 0, queued = false;
const measure = () => { points = [...box.querySelectorAll(".layer")].map((s) => ({ m: +s.dataset.m, y: s.querySelector(".depth").getBoundingClientRect().top + scrollY })); };
function showDepth() {
  queued = false;
  if (talking) return;
  const y = tap.getBoundingClientRect().top + tap.offsetHeight / 2 + scrollY;
  let m = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[i + 1];
    if (y >= a.y) m = b ? a.m + (b.m - a.m) * Math.min(1, (y - a.y) / (b.y - a.y)) : a.m;
  }
  bubble.textContent = Math.round(m) + " m";
}
const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(showDepth); } };
const refresh = () => { measure(); showDepth(); };
refresh(); bubble.hidden = false; bubble.setAttribute("aria-live", "off");
addEventListener("scroll", schedule, { passive: true }); addEventListener("resize", refresh); document.fonts?.ready.then(refresh);
let n = 0;
tap.onclick = () => {
  clearTimeout(talking); bubble.setAttribute("aria-live", "polite"); bubble.classList.add("talking"); bubble.textContent = phrases[n++ % phrases.length];
  talking = setTimeout(() => { talking = 0; bubble.setAttribute("aria-live", "off"); bubble.classList.remove("talking"); showDepth(); }, 2800);
};
