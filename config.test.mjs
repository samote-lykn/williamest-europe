import test from "node:test"; import assert from "node:assert/strict"; import { parseConfig } from "./src/lib/config.js";
test("firebaseConfig: JSON, copied from the console, empty, wrong", () => {
  assert.equal(parseConfig('{"apiKey":"a","projectId":"p"}').projectId, "p");
  const c = parseConfig('const firebaseConfig = {\n  apiKey: "a",\n  authDomain: "p.firebaseapp.com",\n  projectId: "p",\n  appId: "1:2:web:3",\n};'); assert.deepEqual([c.apiKey, c.appId], ["a", "1:2:web:3"]);
  assert.equal(parseConfig(""), null); assert.equal(parseConfig(undefined), null); assert.throws(() => parseConfig("nope"), /can't be read/); assert.throws(() => parseConfig('{"apiKey":"a"}'), /incomplete/);
});
