// The rules of Wesley's game, no graphics. The state is saved in the player's browser.
// No penalties: if you stay away Wesley isn't harmed, he just gets grumpy.
const HOUR = 36e5, MINUTE = 6e4;
export const RATES = { tummy: 100 / (20 * HOUR), clean: 100 / (40 * HOUR), energy: 100 / (18 * HOUR), sleep: 100 / (4 * MINUTE) };
export const LOWEST = 5, EFFORT = 12, GIFT_DAY = "2027-01-16";
export const FOODS = { biscuit: { cost: 0, tummy: 18 }, suppli: { cost: 2, tummy: 35 }, gelato: { cost: 4, tummy: 25, courage: 1 } };
export const ITEMS = {
  bow: { type: "hat", cost: 8 }, sailor: { type: "hat", cost: 15 }, mask: { type: "hat", cost: 20 }, crown: { type: "hat", cost: 30 }, laurel: { type: "hat", cost: 0, gift: true, from: GIFT_DAY },
  daisy: { type: "hat", cost: 10 },
  bottle: { type: "ornament", cost: 5 }, shell: { type: "ornament", cost: 10 }, duck: { type: "ornament", cost: 14 }, crab: { type: "ornament", cost: 16 }, lamp: { type: "ornament", cost: 20 }, bunting: { type: "ornament", cost: 22 }, colosseum: { type: "ornament", cost: 40, from: GIFT_DAY },
  seaweed: { type: "ornament", cost: 6 }, coral: { type: "ornament", cost: 12 }, castle: { type: "ornament", cost: 18 }, amphora: { type: "ornament", cost: 25 },
};
const clamp = (x, a = 0, b = 100) => Math.min(b, Math.max(a, x)), num = (x, d) => (Number.isFinite(x) ? x : d);
export const newGame = (now) => ({ v: 1, t: now, tummy: 60, clean: 55, energy: 80, courage: 0, stars: 5, asleep: false, grumpy: 0, cuddledAt: 0, owned: [], hat: "", ornaments: [], record: 0 });

/** Tidies up what was in the browser: a broken save doesn't block the game. */
export function readSave(text, now) {
  let s; try { s = JSON.parse(text); } catch { /* start over */ }
  const n = newGame(now); if (!s || s.v !== 1) return n;
  for (const k of ["tummy", "clean", "energy"]) n[k] = clamp(num(s[k], n[k]), LOWEST);
  n.courage = clamp(num(s.courage, 0)); for (const k of ["stars", "record"]) n[k] = Math.max(0, Math.floor(num(s[k], 0)));
  n.t = Math.min(now, num(s.t, now)); n.cuddledAt = Math.min(now, num(s.cuddledAt, 0)); n.grumpy = clamp(num(s.grumpy, 0), 0, 3); n.asleep = s.asleep === true;
  n.owned = Object.keys(ITEMS).filter((k) => Array.isArray(s.owned) && s.owned.includes(k));
  n.hat = n.owned.includes(s.hat) && ITEMS[s.hat].type === "hat" ? s.hat : "";
  n.ornaments = n.owned.filter((k) => ITEMS[k].type === "ornament" && Array.isArray(s.ornaments) && s.ornaments.includes(k));
  return n;
}
/** Lets time pass until "now". Tells whether he woke up. */
export function passTime(s, now) {
  let dt = Math.max(0, now - s.t), woke = false; s.t = now;
  if (dt > 36 * HOUR) s.grumpy = 3;
  s.tummy = clamp(s.tummy - dt * RATES.tummy, LOWEST); s.clean = clamp(s.clean - dt * RATES.clean, LOWEST);
  if (s.asleep) { const needed = (100 - s.energy) / RATES.sleep; if (dt < needed) { s.energy += dt * RATES.sleep; dt = 0; } else { s.energy = 100; s.asleep = false; woke = true; s.courage = clamp(s.courage + 2); dt -= needed; } }
  s.energy = clamp(s.energy - dt * RATES.energy, LOWEST);
  return woke;
}
export function eat(s, food) {
  const c = FOODS[food]; if (s.asleep) return "asleep"; if (s.tummy >= 97) return "full"; if (s.stars < c.cost) return "stars";
  if (s.tummy < 70) s.courage = clamp(s.courage + 1);
  s.stars -= c.cost; s.tummy = clamp(s.tummy + c.tummy); s.courage = clamp(s.courage + (c.courage || 0)); return "";
}
/** One rub of the sponge. True when he becomes fully clean. */
export function scrub(s, amount) { const before = s.clean; s.clean = clamp(before + amount); if (before < 100 && s.clean === 100) { s.courage = clamp(s.courage + 2); return true; } return false; }
export function cuddle(s, now) { if (s.grumpy) { s.grumpy--; return s.grumpy ? "grumpy" : "peace"; } if (now - s.cuddledAt > 30e3) { s.cuddledAt = now; s.courage = clamp(s.courage + 1); } return "happy"; }
export const canDive = (s) => !s.asleep && s.energy >= EFFORT + LOWEST;
export function endDive(s, metres, stars) { s.energy = clamp(s.energy - EFFORT, LOWEST); s.clean = clamp(s.clean - 4, LOWEST); s.stars += stars; s.courage = clamp(s.courage + Math.min(8, Math.floor(metres / 25))); const r = metres > s.record; if (r) s.record = metres; return r; }
/** Some items unlock only from the day of the fanmeet. */
export const isLocked = (k, day) => !!ITEMS[k].from && day < ITEMS[k].from;
export function takeItem(s, k, day) {
  const o = ITEMS[k];
  if (!s.owned.includes(k)) { if (isLocked(k, day)) return "pending"; if (s.stars < o.cost) return "stars"; s.stars -= o.cost; s.owned.push(k); if (o.type === "hat") s.hat = k; else s.ornaments.push(k); return "new"; }
  if (o.type === "hat") s.hat = s.hat === k ? "" : k; else s.ornaments = s.ornaments.includes(k) ? s.ornaments.filter((x) => x !== k) : [...s.ornaments, k];
  return "";
}
export const mood = (s) => (s.asleep ? "asleep" : s.grumpy ? "grumpy" : s.tummy < 25 ? "hungry" : s.clean < 25 ? "dirty" : s.energy < 25 ? "tired" : "well");
