// CONTENUTI DEL SITO: è il file da modificare.

export const SITO = {
  nome: "WilliamEst Europe",
  account: "@williamest_europe",
  // Profili social della fanpage: [nome, indirizzo]. Quelli vuoti non compaiono.
  social: [],
  // Profili ufficiali nel piede: [chi, rete, indirizzo].
  ufficiali: [["William", "Instagram", "https://www.instagram.com/williamjkp/"], ["Est", "Instagram", "https://www.instagram.com/est_rvp/"]],
  // Indirizzo del sito. Con un dominio proprio: url "https://dominio" e base "/".
  url: "https://samote-lykn.github.io",
  base: "/williamest-europe/",
  // Repository su GitHub, per il pulsante «Pubblica ora» del pannello.
  repo: "samote-lykn/williamest-europe",
};

// L'evento è organizzato da JIB, non da noi.
export const ROMA = {
  nome: "JIB Dream Fanmeet 9",
  data: "2027-01-16",
  luogo: "Hilton Rome Airport, Fiumicino",
  indirizzo: "Via Arturo Ferrarin 2, 00054 Fiumicino (RM)",
  sito: "https://fanmeet.jusinbello.it/en/",
  regole: "https://fanmeet.jusinbello.it/en/faq-2/rules",
};

// Da qui in giù: contenuti usati solo finché il pannello /admin/ non ha salvato niente. Con Firebase attivo si scrive tutto dal pannello.

// Le nostre attività prima dell'evento. Una per riga, così:
// { titolo: "Nome", data: "2027-01-10", ora: "15:00", luogo: "Dove", testo: "Che cos'è", come: "Come si partecipa", link: "https://…" },
// Per l'inglese aggiungi en: { titolo: "…", testo: "…", luogo: "…", come: "…" }: quello che manca resta in italiano.
// Solo titolo e testo sono obbligatori. Senza data l'attività compare nella pagina Fanproject come "data da definire".
export const ATTIVITA = [
];

// I regali che prepariamo. per: "insieme", "william" o "est". stato: "idea", "lavoro", "pronto" o "consegnato".
// { titolo: "Nome", per: "insieme", stato: "lavoro", testo: "Che cos'è", en: { titolo: "…", testo: "…" } },
export const REGALI = [
];

// La raccolta fondi. I totali del sito si calcolano da soli: qui si scrivono solo le singole voci.
// Gli importi sono numeri con il punto: 12.5 vuol dire 12,50 €. Non scrivere nomi di chi dona: basta la fonte.
export const RACCOLTA = {
  link: "", // dove si dona; vuoto = nessun pulsante
  obiettivo: 0, // in euro; 0 = non si mostra
  aggiornato: "", // ultimo aggiornamento dei conti, "2027-01-05"
  avanzo: "", // che cosa farete con quello che resta
  en: { avanzo: "" },
  // Da dove arrivano i soldi: { fonte: "Donazioni online", data: "2027-01-05", importo: 120, prova: "https://…", en: { fonte: "…" } },
  entrate: [
  ],
};

// Le spese. tipo: "regali", "attivita" o "altro". prova = link allo scontrino, facoltativo (copri i dati personali).
// { voce: "Stampa striscione", tipo: "regali", data: "2027-01-06", importo: 45.5, prova: "https://…", en: { voce: "…" } },
export const SPESE = [
];
