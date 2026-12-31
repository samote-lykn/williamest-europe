// npm run rules -- UID [UID...]: prepares the Firestore rules with the UIDs of the panel's users and, on a Mac, copies them to the clipboard.
import { readFileSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process";
const uids = [...new Set(process.argv.slice(2))];
if (!uids.length || !uids.every((u) => /^[A-Za-z0-9]{20,}$/.test(u))) { console.error("Write the UIDs separated by a space: npm run rules -- UID UID (Firebase → Authentication → Users)"); process.exit(1); }
const rules = readFileSync("firestore.rules", "utf8").replace('"INSERT_ADMIN_UID"', uids.map((u) => `"${u}"`).join(", "));
writeFileSync("firestore.deploy.rules", rules);
let copied = false; try { execFileSync("pbcopy", { input: rules, env: { ...process.env, LC_ALL: "en_US.UTF-8" } }); copied = true; } catch {}
console.log(copied ? `Rules for ${uids.length} account(s) copied: paste them in Firestore → Rules and press Publish.` : "Rules ready in firestore.deploy.rules.");
