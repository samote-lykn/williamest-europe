// Progress saved by the first version of the game used Italian names: here it is translated once, so nobody loses anything.
export const OLD_KEY = "wesley-vasca";
const FIELDS = { pancia: "tummy", pulito: "clean", energia: "energy", coraggio: "courage", stelle: "stars", dorme: "asleep", broncio: "grumpy", cocc: "cuddledAt", ha: "owned", cappello: "hat", arredi: "ornaments" };
const ITEM_NAMES = { fiocco: "bow", marinaio: "sailor", maschera: "mask", corona: "crown", alloro: "laurel", margherita: "daisy", bottiglia: "bottle", conchiglia: "shell", paperella: "duck", granchio: "crab", lampada: "lamp", festone: "bunting", colosseo: "colosseum", alga: "seaweed", corallo: "coral", castello: "castle", anfora: "amphora" };
const item = (x) => ITEM_NAMES[x] ?? x;
/** The old save with English names, or null when there is none. */
export function upgradeSave(text) {
  try { return JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(text)).map(([k, v]) => [FIELDS[k] ?? k, k === "ha" || k === "arredi" ? v.map(item) : k === "cappello" ? item(v) : v]))); } catch { return null; }
}
