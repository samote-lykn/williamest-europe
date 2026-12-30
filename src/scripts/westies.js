import { firebase } from "./firebase.js";
const box = document.querySelector("[data-mare]"), t = JSON.parse(box.dataset.t), config = JSON.parse(box.dataset.fb);
const lista = box.querySelector("ul"), stato = box.querySelector("[data-stato]"), altri = box.querySelector("[data-altri]");
const dlg = document.querySelector("dialog"), form = document.querySelector(".modulo"), esito = form.querySelector("[role=status]");
const N = 24;
const BOTT = `<svg viewBox="0 0 150 90" aria-hidden="true"><g transform="rotate(-12 75 45)" stroke="#43374d" stroke-width="4" stroke-linejoin="round"><path fill="#d5f0e2" d="M22 22H88Q100 22 106 34H126V54H106Q100 66 88 66H22Q12 66 12 56V32Q12 22 22 22Z"/><path fill="#b47d57" d="M126 32H140V56H126Z"/><path fill="#fffaf2" d="M28 33H82V55H28Z"/><path d="M38 44H70" stroke-linecap="round"/></g></svg>`;
let ultimo = null;

function mostra(m) {
  const li = document.createElement("li"), b = document.createElement("button"), chi = document.createElement("b"), da = document.createElement("span");
  b.type = "button"; b.innerHTML = BOTT;
  const per = `${t.per} ${t.dest[m.to] || t.dest.insieme}`;
  chi.textContent = per; da.textContent = `${t.da} ${m.name || t.anon}`;
  b.append(chi, da); li.append(b); lista.append(li);
  b.onclick = () => { dlg.querySelector("h3").textContent = per; dlg.querySelector(".testo").textContent = m.text; dlg.querySelector(".da").textContent = da.textContent; dlg.showModal(); };
}
dlg.querySelector("button").onclick = () => dlg.close();
dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };

async function carica() {
  if (!config) return [["insieme", "Esempio / Example", "Messaggio di esempio. / Example message."], ["william", "", "Messaggio di esempio per William. / Example message for William."], ["est", "Esempio / Example", "Messaggio di esempio per Est. / Example message for Est."]].forEach(([to, name, text]) => mostra({ to, name, text }));
  altri.disabled = true;
  try {
    const { fs, db } = await firebase(config);
    const q = await fs.getDocs(fs.query(fs.collection(db, "messages"), fs.where("approved", "==", true), fs.orderBy("createdAt", "desc"), ...(ultimo ? [fs.startAfter(ultimo)] : []), fs.limit(N)));
    q.docs.forEach((d) => mostra(d.data()));
    ultimo = q.docs.at(-1) || ultimo; altri.hidden = q.size < N;
    if (!lista.children.length) stato.textContent = t.nessuno;
  } catch (e) { console.error(e); stato.textContent = t.nocar; }
  altri.disabled = false;
}
altri.onclick = carica; carica();

form.onsubmit = async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form)), text = f.text.trim(), name = f.name.trim(), b = form.querySelector("button");
  if (text.length < 2) { esito.textContent = t.corto; form.text.focus(); return; }
  if (/https?:\/\/|www\./i.test(text + name)) { esito.textContent = t.link; return; }
  b.disabled = true;
  try {
    if (!f.website && config) {
      const { fs, db } = await firebase(config);
      // Il contatore del giorno si aggiorna insieme al messaggio: è il limite antispam scritto nelle regole.
      const giorno = fs.doc(db, "throttle", String(Math.floor(Date.now() / 864e5))), nuovo = fs.doc(fs.collection(db, "messages"));
      const msg = { to: f.to, text, name, approved: false, createdAt: fs.serverTimestamp() };
      await fs.writeBatch(db).set(giorno, { last: fs.serverTimestamp(), count: fs.increment(1) }, { merge: true }).set(nuovo, msg).commit();
    }
    form.reset(); esito.textContent = t.inviato;
  } catch (err) { console.error(err); esito.textContent = t.errore; }
  b.disabled = false;
};
