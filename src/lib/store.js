// The only names still in Italian: they are written in the Firestore rules already published, so changing them means publishing new rules first.
export const STORE = { path: ["sito", "contenuti"], version: "versione", both: "insieme" };
/** Recipient of a message, as saved in Firestore and as used by the site. */
export const toStore = (to) => (to === "both" ? STORE.both : to);
export const fromStore = (to) => (to === STORE.both ? "both" : to);
