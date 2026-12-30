// npm run regole -- UID [UID...] : prepara le regole di Firestore con gli UID di chi usa il pannello e, sul Mac, le copia negli appunti.
import { readFileSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process";
const uid = [...new Set(process.argv.slice(2))];
if (!uid.length || !uid.every((u) => /^[A-Za-z0-9]{20,}$/.test(u))) { console.error("Scrivi gli UID separati da uno spazio: npm run regole -- UID UID (Firebase → Authentication → Users)"); process.exit(1); }
const regole = readFileSync("firestore.rules", "utf8").replace('"INSERISCI_UID_ADMIN"', uid.map((u) => `"${u}"`).join(", "));
writeFileSync("firestore.deploy.rules", regole);
let copiate = false; try { execFileSync("pbcopy", { input: regole, env: { ...process.env, LC_ALL: "en_US.UTF-8" } }); copiate = true; } catch {}
console.log(copiate ? "Regole per " + uid.length + " account copiate: incollale in Firestore → Regole e premi Pubblica." : "Regole pronte in firestore.deploy.rules.");
