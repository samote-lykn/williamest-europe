import test from "node:test"; import assert from "node:assert/strict";
import { totals, euro } from "./src/lib/accounts.js"; import { FUNDRAISER, EXPENSES } from "./src/lib/data.js";
test("totals to the cent, split by type", () => assert.deepEqual(totals([{ source: "a", amount: 0.1 }, { source: "b", amount: 0.2 }], [{ item: "x", type: "other", amount: 0.05 }, { item: "y", type: "gifts", amount: 0.35 }]), { raised: 0.3, spent: 0.4, left: -0.1, byType: [{ type: "gifts", total: 0.35 }, { type: "other", total: 0.05 }] }));
test("wrong amounts and types stop the publishing", () => { assert.throws(() => totals([{ source: "a", amount: "12,5" }], []), /Importo/); assert.throws(() => totals([], [{ item: "x", type: "nope", amount: 1 }]), /Tipo/); });
test("the site's real accounts are valid", () => assert.ok(totals(FUNDRAISER.income, EXPENSES)));
test("euro", () => assert.match(euro(12.5, "it"), /^12,50\s€$/));
