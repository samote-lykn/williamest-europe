import test from "node:test";
import assert from "node:assert/strict";
import { strati, giorni, oggi, html } from "./src/lib/immersione.js";
const A = [{ titolo: "B", data: "2027-01-15", testo: "" }, { titolo: "A", data: "2027-01-10", testo: "" }, { titolo: "Senza data", testo: "" }];
test("un metro è un giorno", () => {
  assert.equal(giorni("2026-12-30", "2027-01-16"), 17);
  const s = strati(A, "2026-12-30", true);
  assert.deepEqual(s.map((x) => x.m), [0, 11, 16, 17, 17]);
  assert.deepEqual(s.map((x) => x.salto), [0, 11, 5, 1, 0]);
});
test("senza attività resta il fanproject", () => assert.deepEqual(strati([], "2026-12-30", false).map((x) => x.titolo), ["Oggi si galleggia", "Il nostro fanproject", "JIB Dream Fanmeet 9"]));
test("le attività passate spariscono dalla discesa", () => assert.deepEqual(strati(A, "2027-01-12", false).map((x) => x.m), [0, 3, 4]));
test("attività di oggi", () => assert.equal(strati(A, "2027-01-10", false)[0].titolo, "A"));
test("vigilia, giorno e dopo", () => {
  assert.match(strati([], "2027-01-15", false)[0].testo, /1 metro /);
  assert.match(strati([], "2027-01-16", false)[0].titolo, /È oggi/);
  assert.equal(strati(A, "2027-01-17", false).length, 1);
});
test("mezzanotte italiana", () => assert.equal(oggi(new Date("2027-01-15T23:30:00Z")), "2027-01-16"));
test("testi protetti", () => assert.ok(!html(strati([{ titolo: "<img>", data: "2027-01-10", testo: "" }], "2027-01-01", false), "/").includes("<img>")));
test("inglese, con ripiego sull'italiano", () => {
  const s = strati([{ titolo: "Uno", data: "2027-01-10", testo: "ciao", en: { titolo: "One" } }], "2026-12-30", false, "en");
  assert.deepEqual([s[0].titolo, s[1].titolo, s[1].testo], ["Today we float", "One", "ciao"]);
});
