// Pulsante fisso ↑: compare solo dopo che si è scesi un po' nella pagina.
const box = document.querySelector(".su-in-cima");
if (box) {
  box.querySelector("button").onclick = () => { scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); document.getElementById("main").focus({ preventScroll: true }); };
  const vedi = () => box.classList.toggle("off", scrollY < 300); addEventListener("scroll", vedi, { passive: true }); vedi();
}
