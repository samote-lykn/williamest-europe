// Solo in anteprima sul computer (npm run dev): servono a vedere la grafica piena. Non finiscono mai online.
import * as D from "./dati.js"; import { leggiConfig, leggiContenuti } from "./configurazione.js";
const DEV = import.meta.env.DEV;
export const FIREBASE = leggiConfig(import.meta.env.PUBLIC_FIREBASE_CONFIG);
// Con Firebase i contenuti arrivano dal pannello /admin/; senza, da dati.js. Se Firestore non risponde la build si ferma: meglio il sito di prima che uno vuoto.
const P = FIREBASE && (await leggiContenuti(FIREBASE));
export const VERSIONE = P?.versione || 0;
const ATTIVITA = P?.attivita || D.ATTIVITA, REGALI = P?.regali || D.REGALI, SPESE = P?.spese || D.SPESE, RACCOLTA = P ? { ...P.raccolta, entrate: P.entrate || [] } : D.RACCOLTA;
const vuoto = (x) => DEV && !FIREBASE && !x.length;
export const SONO_ESEMPI = [ATTIVITA, REGALI, RACCOLTA.entrate, SPESE].some(vuoto);
export const attivita = vuoto(ATTIVITA) ? [
  { titolo: "Esempio: prima attività", data: "2027-01-10", ora: "15:00", luogo: "Luogo da definire.", testo: "Qui va che cos'è.", come: "Qui va come si partecipa.", en: { titolo: "Example: first activity", luogo: "Place to be announced.", testo: "What it is goes here.", come: "How to join goes here." } },
  { titolo: "Esempio: seconda attività", data: "2027-01-15", testo: "Qui va che cos'è.", come: "Qui va come si partecipa.", en: { titolo: "Example: second activity", testo: "What it is goes here.", come: "How to join goes here." } },
  { titolo: "Esempio: attività senza data", testo: "Finché manca la data resta solo nella pagina Fanproject.", en: { titolo: "Example: activity without a date", testo: "Until it has a date it only shows on this page." } },
] : ATTIVITA;
export const regali = vuoto(REGALI) ? [
  { titolo: "Esempio: regalo insieme", per: "insieme", stato: "lavoro", testo: "Qui va che cos'è.", en: { titolo: "Example: gift for both", testo: "What it is goes here." } },
  { titolo: "Esempio: regalo per William", per: "william", stato: "pronto", testo: "Qui va che cos'è.", en: { titolo: "Example: gift for William", testo: "What it is goes here." } },
  { titolo: "Esempio: regalo per Est", per: "est", stato: "idea", testo: "Qui va che cos'è.", en: { titolo: "Example: gift for Est", testo: "What it is goes here." } },
] : REGALI;
export const raccolta = vuoto(RACCOLTA.entrate) ? { link: "#fondi", obiettivo: 200, aggiornato: "2026-12-30", avanzo: "Esempio: qui va che cosa farete con quello che resta.", en: { avanzo: "Example: what you'll do with what's left goes here." }, entrate: [
  { fonte: "Esempio: donazioni online", data: "2026-12-20", importo: 100, prova: "#fondi", en: { fonte: "Example: online donations" } },
  { fonte: "Esempio: vendita adesivi", data: "2026-12-28", importo: 50, en: { fonte: "Example: sticker sales" } },
] } : RACCOLTA;
export const spese = vuoto(SPESE) ? [
  { voce: "Esempio: materiali per i regali", tipo: "regali", data: "2026-12-22", importo: 40.5, prova: "#spese", en: { voce: "Example: gift materials" } },
  { voce: "Esempio: stampe", tipo: "attivita", data: "2026-12-29", importo: 20, en: { voce: "Example: printing" } },
] : SPESE;
/** I messaggi ci sono solo con Firebase attivo; in anteprima si vedono con testi di esempio. */
export const MESSAGGI = !!FIREBASE || DEV;
