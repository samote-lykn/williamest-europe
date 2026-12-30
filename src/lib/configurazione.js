// Legge firebaseConfig: va bene come JSON o copiato dalla console, con le chiavi senza virgolette.
export function leggiConfig(testo = "") {
  const s = testo.trim().replace(/^const\s+firebaseConfig\s*=\s*/, "").replace(/;\s*$/, ""); if (!s) return null;
  let c; try { c = JSON.parse(s); } catch { try { c = JSON.parse(s.replace(/([{,]\s*)([A-Za-z]\w*)\s*:/g, '$1"$2":').replace(/,\s*}/g, "}")); } catch { throw new Error("PUBLIC_FIREBASE_CONFIG non si legge: copia di nuovo l'oggetto firebaseConfig dalla console Firebase."); } }
  if (!c.apiKey || !c.projectId) throw new Error("PUBLIC_FIREBASE_CONFIG è incompleto: mancano apiKey o projectId."); return c;
}
/** Il documento con attività, regali e conti: con la sua versione oppure null se il pannello non ha ancora salvato niente. */
export async function leggiContenuti(c) {
  const base = c.emulatore ? "http://127.0.0.1:8080" : "https://firestore.googleapis.com";
  const r = await fetch(`${base}/v1/projects/${c.projectId}/databases/(default)/documents/sito/contenuti?key=${c.apiKey}`, { signal: AbortSignal.timeout(20000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Firestore ha risposto ${r.status}: controlla di aver pubblicato le regole e creato il database.`);
  const d = await r.json(); return { ...JSON.parse(d.fields.json.stringValue), versione: +d.fields.versione.integerValue };
}
