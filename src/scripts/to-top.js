// Fixed ↑ button: shows only after scrolling down a little.
const box = document.querySelector(".to-top");
if (box) {
  box.querySelector("button").onclick = () => { scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); document.getElementById("main").focus({ preventScroll: true }); };
  const update = () => box.classList.toggle("off", scrollY < 300); addEventListener("scroll", update, { passive: true }); update();
}
