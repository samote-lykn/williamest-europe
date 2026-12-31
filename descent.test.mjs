import test from "node:test";
import assert from "node:assert/strict";
import { layers, daysBetween, today, html } from "./src/lib/descent.js";
const A = [{ title: "B", date: "2027-01-15", text: "" }, { title: "A", date: "2027-01-10", text: "" }, { title: "Senza data", text: "" }];
test("one metre is one day", () => {
  assert.equal(daysBetween("2026-12-30", "2027-01-16"), 17);
  const s = layers(A, "2026-12-30", true);
  assert.deepEqual(s.map((x) => x.m), [0, 11, 16, 17, 17]);
  assert.deepEqual(s.map((x) => x.gap), [0, 11, 5, 1, 0]);
});
test("without activities the fan project stays", () => assert.deepEqual(layers([], "2026-12-30", false).map((x) => x.title), ["Oggi si galleggia", "Il nostro fanproject", "JIB Dream Fanmeet 9"]));
test("past activities leave the descent", () => assert.deepEqual(layers(A, "2027-01-12", false).map((x) => x.m), [0, 3, 4]));
test("today's activity", () => assert.equal(layers(A, "2027-01-10", false)[0].title, "A"));
test("the day before, the day and after", () => {
  assert.match(layers([], "2027-01-15", false)[0].text, /1 metro /);
  assert.match(layers([], "2027-01-16", false)[0].title, /È oggi/);
  assert.equal(layers(A, "2027-01-17", false).length, 1);
});
test("Italian midnight", () => assert.equal(today(new Date("2027-01-15T23:30:00Z")), "2027-01-16"));
test("texts are escaped", () => assert.ok(!html(layers([{ title: "<img>", date: "2027-01-10", text: "" }], "2027-01-01", false), "/").includes("<img>")));
test("English, falling back to Italian", () => {
  const s = layers([{ title: "Uno", date: "2027-01-10", text: "ciao", en: { title: "One" } }], "2026-12-30", false, "en");
  assert.deepEqual([s[0].title, s[1].title, s[1].text], ["Today we float", "One", "ciao"]);
});
