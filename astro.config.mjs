import { defineConfig } from "astro/config";
import { SITE } from "./src/lib/data.js";
// Addresses used before the pages had English names: they lead to the new ones.
const redirects = Object.fromEntries(["", "it/"].flatMap((l) => [["roma", "rome"], ["gioco", "game"]].map(([from, to]) => [`/${l}${from}`, `${SITE.base}${l}${to}/`])));
export default defineConfig({ site: SITE.url, base: SITE.base, trailingSlash: "always", redirects, devToolbar: { enabled: false } });
