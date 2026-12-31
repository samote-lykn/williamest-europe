// Every hour GitHub checks whether the panel has saved something new. Writes "build=true" or "build=false".
import { appendFileSync } from "node:fs"; import { SITE } from "../src/lib/data.js"; import { parseConfig, readContent } from "../src/lib/config.js";
let needed = false;
try {
  const c = parseConfig(process.env.PUBLIC_FIREBASE_CONFIG);
  if (c) { const r = await fetch(new URL(SITE.base + "build.json?" + Date.now(), SITE.url)), online = r.ok ? (await r.json()).version : 0; needed = ((await readContent(c))?.version || 0) !== online; }
} catch (e) { console.log("Check failed, trying again in an hour:", e.message); }
console.log(needed ? "There is something new." : "Nothing new.");
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `build=${needed}\n`);
