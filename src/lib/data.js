// SITE CONTENT: this is the file to edit.

export const SITE = {
  name: "WilliamEst Europe",
  account: "@williamest_europe",
  // Fan page social profiles: [name, address]. Nothing shows while the list is empty.
  social: [],
  // Official profiles in the footer: [who, network, address].
  official: [["William", "Instagram", "https://www.instagram.com/williamjkp/"], ["Est", "Instagram", "https://www.instagram.com/est_rvp/"]],
  // Site address. With a custom domain: url "https://domain" and base "/".
  url: "https://samote-lykn.github.io",
  base: "/williamest-europe/",
  // GitHub repository, for the panel's "Pubblica ora" button.
  repo: "samote-lykn/williamest-europe",
};

// The event is organised by JIB, not by us.
export const ROME = {
  name: "JIB Dream Fanmeet 9",
  date: "2027-01-16",
  place: "Hilton Rome Airport, Fiumicino",
  address: "Via Arturo Ferrarin 2, 00054 Fiumicino (RM)",
  site: "https://fanmeet.jusinbello.it/en/",
  rules: "https://fanmeet.jusinbello.it/en/faq-2/rules",
};

// From here down: content used only until the /admin/ panel saves something. With Firebase on, everything is written from the panel.
// Texts are in Italian; add en: { … } for English. Whatever is missing there stays in Italian.

// Our activities before the event, one per line:
// { title: "Nome", date: "2027-01-10", time: "15:00", place: "Dove", text: "Che cos'è", how: "Come si partecipa", link: "https://…", en: { title: "…", place: "…", text: "…", how: "…" } },
// Only title and text are required. Without a date the activity shows on the Fan project page as "date to be announced".
export const ACTIVITIES = [
];

// The gifts we are preparing. for: "both", "william" or "est". status: "idea", "making", "ready" or "delivered".
// { title: "Nome", for: "both", status: "making", text: "Che cos'è", en: { title: "…", text: "…" } },
export const GIFTS = [
];

// The fundraiser. The site works out the totals: write only the single entries here.
// Amounts are numbers with a dot: 12.5 means €12.50. Don't write donors' names: the source is enough.
export const FUNDRAISER = {
  link: "", // where to donate; empty = no button
  goal: 0, // in euros; 0 = hidden
  updated: "", // last update of the accounts, "2027-01-05"
  leftover: "", // what you'll do with what's left
  en: { leftover: "" },
  // Where the money comes from: { source: "Donazioni online", date: "2027-01-05", amount: 120, proof: "https://…", en: { source: "…" } },
  income: [
  ],
};

// Expenses. type: "gifts", "activities" or "other". proof = link to the receipt, optional (cover personal data).
// { item: "Stampa striscione", type: "gifts", date: "2027-01-06", amount: 45.5, proof: "https://…", en: { item: "…" } },
export const EXPENSES = [
];
