import { strati, html, oggi } from "../lib/immersione.js";
const box = document.querySelector(".discesa"), d = box.dataset;
if (oggi() !== d.giorno) box.querySelector("[data-strati]").innerHTML = html(strati(JSON.parse(d.att), oggi(), !!d.msg, d.l), d.base, d.l);

// Il fumetto dice la profondità di Wesley mentre si scorre.
const chi = box.querySelector(".chi"), fum = box.querySelector(".fumetto"), frasi = JSON.parse(d.frasi);
let punti = [], parla = 0, attesa = false;
const misura = () => { punti = [...box.querySelectorAll(".strato")].map((s) => ({ m: +s.dataset.m, y: s.querySelector(".quota").getBoundingClientRect().top + scrollY })); };
function profondita() {
  attesa = false;
  if (parla) return;
  const y = chi.getBoundingClientRect().top + chi.offsetHeight / 2 + scrollY;
  let m = 0;
  for (let i = 0; i < punti.length; i++) {
    const a = punti[i], b = punti[i + 1];
    if (y >= a.y) m = b ? a.m + (b.m - a.m) * Math.min(1, (y - a.y) / (b.y - a.y)) : a.m;
  }
  fum.textContent = Math.round(m) + " m";
}
const segna = () => { if (!attesa) { attesa = true; requestAnimationFrame(profondita); } };
const rifai = () => { misura(); profondita(); };
rifai(); fum.hidden = false; fum.setAttribute("aria-live", "off");
addEventListener("scroll", segna, { passive: true }); addEventListener("resize", rifai); document.fonts?.ready.then(rifai);
let n = 0;
chi.onclick = () => {
  clearTimeout(parla); fum.setAttribute("aria-live", "polite"); fum.classList.add("parla"); fum.textContent = frasi[n++ % frasi.length];
  parla = setTimeout(() => { parla = 0; fum.setAttribute("aria-live", "off"); fum.classList.remove("parla"); profondita(); }, 2800);
};
