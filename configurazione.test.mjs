import test from "node:test"; import assert from "node:assert/strict"; import { leggiConfig } from "./src/lib/configurazione.js";
test("firebaseConfig: JSON, copiato dalla console, vuoto, sbagliato", () => {
  assert.equal(leggiConfig('{"apiKey":"a","projectId":"p"}').projectId, "p");
  const c = leggiConfig('const firebaseConfig = {\n  apiKey: "a",\n  authDomain: "p.firebaseapp.com",\n  projectId: "p",\n  appId: "1:2:web:3",\n};'); assert.deepEqual([c.apiKey, c.appId], ["a", "1:2:web:3"]);
  assert.equal(leggiConfig(""), null); assert.equal(leggiConfig(undefined), null); assert.throws(() => leggiConfig("boh"), /non si legge/); assert.throws(() => leggiConfig('{"apiKey":"a"}'), /incompleto/);
});
