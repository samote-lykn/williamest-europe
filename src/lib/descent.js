// The home page descent: one metre = one day. Used both in the build and in the browser,
// because "today" depends on the day the site is viewed.
import { ROME } from "./data.js";
import { T } from "./texts.js";

const DAY = 864e5;
export const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Today in Italy, "2027-01-05". */
export const today = (d = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(d);
export const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
const LOC = { it: "it-IT", en: "en-GB" };
const fmt = (d, l, o) => new Intl.DateTimeFormat(LOC[l], { ...o, timeZone: "UTC" }).format(new Date(d));
export const shortDate = (d, l) => fmt(d, l, { day: "numeric", month: l === "en" ? "short" : "long" });
export const compactDate = (d, l) => fmt(d, l, { day: "numeric", month: "short" });
export const longDate = (d, l) => fmt(d, l, { weekday: "long", day: "numeric", month: "long" });
/** The activity in the requested language; whatever is missing stays in Italian. */
export const inLanguage = (a, l) => (l === "it" ? a : { ...a, ...a.en });

/** The home page layers, from surface to seabed. m = depth, gap = metres from the layer above. */
export function layers(all, now, withMessages, l = "it") {
  const t = T[l], activities = all.map((a) => inLanguage(a, l)), depth = daysBetween(now, ROME.date), out = [];
  const add = (s) => out.push({ gap: 0, ...s });
  if (depth < 0) add({ m: 0, under: t.today, title: t.after, text: t.thanks, link: ["fanproject/", t.fan] });
  else {
    const todayActivities = depth ? activities.filter((a) => a.date === now) : [];
    add({ m: 0, under: t.today, title: !depth ? t.isToday : todayActivities.length ? todayActivities.map((a) => a.title).join(", ") : t.floating,
      text: !depth ? t.enjoy : t.below(t.metres(depth)), ...(todayActivities.length && { link: ["fanproject/", t.join], red: true }) });
    const upcoming = activities.filter((a) => a.date > now && a.date <= ROME.date).sort((a, b) => a.date.localeCompare(b.date));
    let previous = 0;
    for (const a of upcoming) {
      const m = daysBetween(now, a.date);
      add({ m, gap: m - previous, under: shortDate(a.date, l), title: a.title, text: [a.text, a.place].filter(Boolean).join(" "), link: ["fanproject/", t.join], red: true });
      previous = m;
    }
    if (!upcoming.length && depth && !todayActivities.length) {
      previous = Math.floor(depth / 2);
      add({ m: previous, noDepth: true, gap: previous, under: t.ofRome, title: t.fan, text: t.fanText, link: ["fanproject/", t.discover], red: true });
    }
    add({ m: depth, gap: depth - previous, under: shortDate(ROME.date, l), title: ROME.name, text: t.jib(ROME.place), link: ["rome/", t.aboutRome] });
  }
  if (withMessages) add({ m: out.at(-1).m, seabed: true, title: t.bottles, text: t.bottlesText, link: ["westies/", t.read] });
  return out;
}

export function html(list, base, l = "it") {
  const t = T[l];
  return list.map((s, i) => `<section class="layer" data-m="${s.m}" style="--p:${list.length > 1 ? Math.round((i / (list.length - 1)) * 100) : 0}%">
${s.gap ? `<div class="ruler" style="--n:${s.gap}" aria-hidden="true"></div>` : ""}<div class="stop"><p class="depth">${s.seabed ? t.seabed : s.noDepth ? t.before : `${s.m} m`}${s.under ? `<small>${esc(s.under)}</small>` : ""}</p>
<div><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p>${s.link ? `<a class="bt${s.red ? " red" : ""}" href="${base}${s.link[0]}">${esc(s.link[1])}</a>` : ""}</div></div></section>`).join("\n");
}
