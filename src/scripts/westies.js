import { firebase } from "./firebase.js"; import { toStore } from "../lib/store.js";
const box = document.querySelector("[data-sea]"), t = JSON.parse(box.dataset.t), config = JSON.parse(box.dataset.fb);
const list = box.querySelector("ul"), status = box.querySelector("[data-status]"), more = box.querySelector("[data-more]");
const dlg = document.querySelector("dialog"), form = document.querySelector(".form"), result = form.querySelector("[role=status]");
const N = 24;
const BOTTLE = `<svg viewBox="0 0 150 90" aria-hidden="true"><g transform="rotate(-12 75 45)" stroke="#43374d" stroke-width="4" stroke-linejoin="round"><path fill="#d5f0e2" d="M22 22H88Q100 22 106 34H126V54H106Q100 66 88 66H22Q12 66 12 56V32Q12 22 22 22Z"/><path fill="#b47d57" d="M126 32H140V56H126Z"/><path fill="#fffaf2" d="M28 33H82V55H28Z"/><path d="M38 44H70" stroke-linecap="round"/></g></svg>`;
let last = null;

function show(m) {
  const li = document.createElement("li"), b = document.createElement("button"), toLabel = document.createElement("b"), fromLabel = document.createElement("span");
  b.type = "button"; b.innerHTML = BOTTLE;
  const recipient = `${t.for} ${t.recipients[m.to] || t.recipients.both}`;
  toLabel.textContent = recipient; fromLabel.textContent = `${t.from} ${m.name || t.anonymous}`;
  b.append(toLabel, fromLabel); li.append(b); list.append(li);
  b.onclick = () => { dlg.querySelector("h3").textContent = recipient; dlg.querySelector(".text").textContent = m.text; dlg.querySelector(".from").textContent = fromLabel.textContent; dlg.showModal(); };
}
dlg.querySelector("button").onclick = () => dlg.close();
dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };

async function load() {
  if (!config) return [["both", "Esempio / Example", "Messaggio di esempio. / Example message."], ["william", "", "Messaggio di esempio per William. / Example message for William."], ["est", "Esempio / Example", "Messaggio di esempio per Est. / Example message for Est."]].forEach(([to, name, text]) => show({ to, name, text }));
  more.disabled = true;
  try {
    const { fs, db } = await firebase(config);
    const q = await fs.getDocs(fs.query(fs.collection(db, "messages"), fs.where("approved", "==", true), fs.orderBy("createdAt", "desc"), ...(last ? [fs.startAfter(last)] : []), fs.limit(N)));
    q.docs.forEach((d) => show(d.data()));
    last = q.docs.at(-1) || last; more.hidden = q.size < N;
    if (!list.children.length) status.textContent = t.none;
  } catch (e) { console.error(e); status.textContent = t.loadError; }
  more.disabled = false;
}
more.onclick = load; load();

form.onsubmit = async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form)), text = f.text.trim(), name = f.name.trim(), b = form.querySelector("button");
  if (text.length < 2) { result.textContent = t.tooShort; form.text.focus(); return; }
  if (/https?:\/\/|www\./i.test(text + name)) { result.textContent = t.link; return; }
  b.disabled = true;
  try {
    if (!f.website && config) {
      const { fs, db } = await firebase(config);
      // The day counter is updated together with the message: it's the antispam limit written in the rules.
      const day = fs.doc(db, "throttle", String(Math.floor(Date.now() / 864e5))), newDoc = fs.doc(fs.collection(db, "messages"));
      const message = { to: toStore(f.to), text, name, approved: false, createdAt: fs.serverTimestamp() };
      await fs.writeBatch(db).set(day, { last: fs.serverTimestamp(), count: fs.increment(1) }, { merge: true }).set(newDoc, message).commit();
    }
    form.reset(); result.textContent = t.sent;
  } catch (err) { console.error(err); result.textContent = t.error; }
  b.disabled = false;
};
