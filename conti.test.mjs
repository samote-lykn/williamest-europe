import test from "node:test"; import assert from "node:assert/strict";
import { conti, euro } from "./src/lib/conti.js"; import { RACCOLTA, SPESE } from "./src/lib/dati.js";
test("totali al centesimo e divisi per tipo", () => assert.deepEqual(conti([{ fonte: "a", importo: 0.1 }, { fonte: "b", importo: 0.2 }], [{ voce: "x", tipo: "altro", importo: 0.05 }, { voce: "y", tipo: "regali", importo: 0.35 }]), { raccolti: 0.3, spesi: 0.4, resta: -0.1, perTipo: [{ tipo: "regali", totale: 0.35 }, { tipo: "altro", totale: 0.05 }] }));
test("importi e tipi sbagliati fermano la pubblicazione", () => { assert.throws(() => conti([{ fonte: "a", importo: "12,5" }], []), /Importo/); assert.throws(() => conti([], [{ voce: "x", tipo: "boh", importo: 1 }]), /Tipo/); });
test("i conti veri del sito sono validi", () => assert.ok(conti(RACCOLTA.entrate, SPESE)));
test("euro", () => assert.match(euro(12.5, "it"), /^12,50\s€$/));
