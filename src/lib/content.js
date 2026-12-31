// Only in the local preview (npm run dev): they show the design with content. They never go online.
import * as D from "./data.js"; import { parseConfig, readContent } from "./config.js";
const DEV = import.meta.env.DEV;
export const FIREBASE = parseConfig(import.meta.env.PUBLIC_FIREBASE_CONFIG);
// With Firebase the content comes from the /admin/ panel; without it, from data.js. If Firestore doesn't answer the build stops: better the previous site than an empty one.
const P = FIREBASE && (await readContent(FIREBASE));
export const VERSION = P?.version || 0;
const ACTIVITIES = P?.activities || D.ACTIVITIES, GIFTS = P?.gifts || D.GIFTS, EXPENSES = P?.expenses || D.EXPENSES, FUNDRAISER = P ? { ...P.fundraiser, income: P.income || [] } : D.FUNDRAISER;
const isEmpty = (x) => DEV && !FIREBASE && !x.length;
export const SHOWING_EXAMPLES = [ACTIVITIES, GIFTS, FUNDRAISER.income, EXPENSES].some(isEmpty);
export const activities = isEmpty(ACTIVITIES) ? [
  { title: "Esempio: prima attività", date: "2027-01-10", time: "15:00", place: "Luogo da definire.", text: "Qui va che cos'è.", how: "Qui va come si partecipa.", en: { title: "Example: first activity", place: "Place to be announced.", text: "What it is goes here.", how: "How to join goes here." } },
  { title: "Esempio: seconda attività", date: "2027-01-15", text: "Qui va che cos'è.", how: "Qui va come si partecipa.", en: { title: "Example: second activity", text: "What it is goes here.", how: "How to join goes here." } },
  { title: "Esempio: attività senza data", text: "Finché manca la data resta solo nella pagina Fanproject.", en: { title: "Example: activity without a date", text: "Until it has a date it only shows on this page." } },
] : ACTIVITIES;
export const gifts = isEmpty(GIFTS) ? [
  { title: "Esempio: regalo insieme", for: "both", status: "making", text: "Qui va che cos'è.", en: { title: "Example: gift for both", text: "What it is goes here." } },
  { title: "Esempio: regalo per William", for: "william", status: "ready", text: "Qui va che cos'è.", en: { title: "Example: gift for William", text: "What it is goes here." } },
  { title: "Esempio: regalo per Est", for: "est", status: "idea", text: "Qui va che cos'è.", en: { title: "Example: gift for Est", text: "What it is goes here." } },
] : GIFTS;
export const fundraiser = isEmpty(FUNDRAISER.income) ? { link: "#funds", goal: 200, updated: "2026-12-30", leftover: "Esempio: qui va che cosa farete con quello che resta.", en: { leftover: "Example: what you'll do with what's left goes here." }, income: [
  { source: "Esempio: donazioni online", date: "2026-12-20", amount: 100, proof: "#funds", en: { source: "Example: online donations" } },
  { source: "Esempio: vendita adesivi", date: "2026-12-28", amount: 50, en: { source: "Example: sticker sales" } },
] } : FUNDRAISER;
export const expenses = isEmpty(EXPENSES) ? [
  { item: "Esempio: materiali per i regali", type: "gifts", date: "2026-12-22", amount: 40.5, proof: "#expenses", en: { item: "Example: gift materials" } },
  { item: "Esempio: stampe", type: "activities", date: "2026-12-29", amount: 20, en: { item: "Example: printing" } },
] : EXPENSES;
/** Messages exist only with Firebase on; the preview shows example texts. */
export const MESSAGES = !!FIREBASE || DEV;
