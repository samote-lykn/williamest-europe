// Dice quale versione dei contenuti è online e da quando: serve al pannello e alla pubblicazione oraria.
import { VERSIONE } from "../lib/esempi.js";
export const GET = () => new Response(JSON.stringify({ versione: VERSIONE, pubblicato: new Date().toISOString() }), { headers: { "Content-Type": "application/json" } });
