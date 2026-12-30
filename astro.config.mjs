import { defineConfig } from "astro/config";
import { SITO } from "./src/lib/dati.js";
export default defineConfig({ site: SITO.url, base: SITO.base, trailingSlash: "always", devToolbar: { enabled: false } });
