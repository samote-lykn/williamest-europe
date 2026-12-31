// Tells which content version is online and since when: used by the panel and the hourly publishing.
import { VERSION } from "../lib/content.js";
export const GET = () => new Response(JSON.stringify({ version: VERSION, published: new Date().toISOString() }), { headers: { "Content-Type": "application/json" } });
