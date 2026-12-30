// Ogni ora GitHub controlla se dal pannello è stato salvato qualcosa di nuovo. Scrive "build=true" o "build=false".
import { appendFileSync } from "node:fs"; import { SITO } from "../src/lib/dati.js"; import { leggiConfig, leggiContenuti } from "../src/lib/configurazione.js";
let serve = false;
try {
  const c = leggiConfig(process.env.PUBLIC_FIREBASE_CONFIG);
  if (c) { const r = await fetch(new URL(SITO.base + "build.json?" + Date.now(), SITO.url)), online = r.ok ? (await r.json()).versione : 0; serve = ((await leggiContenuti(c))?.versione || 0) !== online; }
} catch (e) { console.log("Controllo non riuscito, riprovo tra un'ora:", e.message); }
console.log(serve ? "Ci sono novità." : "Niente di nuovo.");
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `build=${serve}\n`);
