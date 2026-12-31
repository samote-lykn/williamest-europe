import { STORE } from "./store.js";
// Reads firebaseConfig: JSON or copied from the console, with unquoted keys.
export function parseConfig(text = "") {
  const s = text.trim().replace(/^const\s+firebaseConfig\s*=\s*/, "").replace(/;\s*$/, ""); if (!s) return null;
  let c; try { c = JSON.parse(s); } catch { try { c = JSON.parse(s.replace(/([{,]\s*)([A-Za-z]\w*)\s*:/g, '$1"$2":').replace(/,\s*}/g, "}")); } catch { throw new Error("PUBLIC_FIREBASE_CONFIG can't be read: copy the firebaseConfig object from the Firebase console again."); } }
  if (!c.apiKey || !c.projectId) throw new Error("PUBLIC_FIREBASE_CONFIG is incomplete: apiKey or projectId is missing."); return c;
}
/** The document with activities, gifts and accounts, with its version, or null if the panel hasn't saved anything yet. */
export async function readContent(c) {
  const base = c.emulator ? "http://127.0.0.1:8080" : "https://firestore.googleapis.com";
  const r = await fetch(`${base}/v1/projects/${c.projectId}/databases/(default)/documents/${STORE.path.join("/")}?key=${c.apiKey}`, { signal: AbortSignal.timeout(20000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`Firestore answered ${r.status}: check that the rules are published and the database exists.`);
  const d = await r.json(); return { ...JSON.parse(d.fields.json.stringValue), version: +d.fields[STORE.version].integerValue };
}
