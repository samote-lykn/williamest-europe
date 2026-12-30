// Dal Wesley di Blender (wesley/3d/wesley.glb, 20 MB) al modello del gioco: public/gioco/wesley.glb.
// Il file di partenza non viene modificato. Uso: node strumenti/alleggerisci-wesley.mjs CARTELLA_STRUMENTI
// dove CARTELLA_STRUMENTI ha: npm i @gltf-transform/core@4 @gltf-transform/functions@4 @gltf-transform/extensions@4 meshoptimizer sharp
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import { statSync, mkdirSync } from "node:fs"; import path from "node:path";
const req = createRequire(path.resolve(process.argv[2]) + "/x.js"), imp = (n) => import(pathToFileURL(req.resolve(n)));
const { NodeIO, Document } = await imp("@gltf-transform/core"), F = await imp("@gltf-transform/functions"), { ALL_EXTENSIONS } = await imp("@gltf-transform/extensions");
const { MeshoptEncoder: E, MeshoptDecoder: D, MeshoptSimplifier: S } = await imp("meshoptimizer"), sharp = (await imp("sharp")).default;
await Promise.all([E.ready, D.ready, S.ready]);
const qui = path.dirname(new URL(import.meta.url).pathname), radice = path.join(qui, "..");
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": E, "meshopt.decoder": D });
const da = await io.read(path.join(radice, "../wesley/3d/wesley.glb")), a = new Document(), buf = a.createBuffer(), scena = a.createScene();
const GRUPPI = [["coda", /^(Coda|Placchetta)/], ["orecchioS", /^(Orecchio sinistro|Linea Orecchio sinistro)/], ["orecchioD", /^(Orecchio destro|Linea Orecchio destro)/], ["pinnaS", /^Pinna laterale sinistra/], ["pinnaD", /^Pinna laterale destra/], ["zampaS", /^Zampa sinistra/], ["zampaD", /^Zampa destra/], ["scarpaS", /^Scarpa sinistra/], ["scarpaD", /^Scarpa destra/], ["occhioS", /^Occhio sinistro/], ["occhioD", /^Occhio destro/], ["bocca", /^(Lingua|Piega lingua|Linea Lingua)/], ["ciglia", /^Sopracciglia/]];
const RIDUCI = [[/^(Coda|Pinna dorsale)/, .035], [/^(Corpo|Testa)/, .07], [/^Orecchio/, .09], [/^Pinna laterale/, .1], [/^Occhio/, .08], [/^(Contorno pancia|Emblema)/, .1], [/^Tasca/, .25], [/^(Ciuffo|Baffi|Branchie|Linea|Nome)/, .16], [/^Placchetta/, 1], [/./, .35]];
const TEX = { Corpo: 1, Viso: 1, Orecchie: 1, Occhi: 1 }, PIATTI = new Set(["Inchiostro", "Matita marrone", "Sopracciglia", "Occhi squalo", "Matita blu", "Rosso emblema", "Matita tasca", "Trattini guance", "Luce naso"]);
function normali(p) {
  const P = p.getAttribute("POSITION"), I = p.getIndices(), n = P.getCount(), per = new Map(), id = [], N = new Float64Array(n * 3), out = new Float32Array(n * 3), q = (i) => P.getElement(i, []);
  for (let i = 0; i < n; i++) { const k = q(i).map((x) => x.toFixed(4)).join(); if (!per.has(k)) per.set(k, i); id.push(per.get(k)); }
  for (let t = 0; t < I.getCount(); t += 3) { const j = [0, 1, 2].map((k) => I.getScalar(t + k)), [a, b, c] = j.map(q), u = b.map((x, k) => x - a[k]), v = c.map((x, k) => x - a[k]), f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const i of j) for (let k = 0; k < 3; k++) N[id[i] * 3 + k] += f[k]; }
  for (let i = 0; i < n; i++) { const m = [0, 1, 2].map((k) => N[id[i] * 3 + k]), l = Math.hypot(...m) || 1; m.forEach((x, k) => (out[i * 3 + k] = x / l)); }
  return p.getAttribute("POSITION").clone().setArray(out);
}
const RIT = [114, 128, 384]; // le texture sono ritagliate sulla figura (unità: 600 = tutta la tela)
const pezzi = {}; let prima = 0, dopo = 0;
for (const n of da.getRoot().listNodes()) {
  if (!n.getMesh()) continue;
  const nome = n.getName(), gr = GRUPPI.find(([, r]) => r.test(nome))?.[0] ?? "corpo", M = n.getWorldMatrix();
  for (const p of n.getMesh().listPrimitives()) {
    const mat = p.getMaterial(), mn = mat.getName(), classe = TEX[mn] ? mn : mn === "Contorno" ? "Contorno" : PIATTI.has(mn) ? "Piatto" : "Tinta";
    prima += p.getIndices().getCount() / 3;
    if (classe !== "Tinta" && !TEX[mn]) p.setAttribute("NORMAL", null);
    if (!TEX[mn]) p.setAttribute("TEXCOORD_0", null);
    // Testa, orecchie e occhi hanno vertici doppi quasi uguali: si arrotondano e si uniscono, poi si ricalcolano le normali.
    const lisce = /^(Testa|Orecchio|Occhio)/.test(nome) && p.getAttribute("NORMAL"); if (lisce) { p.setAttribute("NORMAL", null); for (const k of ["POSITION", "TEXCOORD_0"]) { const x = p.getAttribute(k).clone(); x.setArray(Float32Array.from(x.getArray(), (y) => Math.round(y * 5e3) / 5e3)); p.setAttribute(k, x); } }
    F.weldPrimitive(p, {}); F.simplifyPrimitive(p, { simplifier: S, ratio: RIDUCI.find(([r]) => r.test(nome))[1], error: .02 }); F.transformPrimitive(p, M);
    if (lisce) p.setAttribute("NORMAL", normali(p));
    const P = p.getAttribute("POSITION"), N = p.getAttribute("NORMAL"), U = p.getAttribute("TEXCOORD_0"), I = p.getIndices(), v = [];
    const o = ((pezzi[gr] ??= {})[classe] ??= { pos: [], nor: [], uv: [], col: [], idx: [] }), base = o.pos.length / 3, c = mat.getBaseColorFactor(), mappa = new Map();
    for (let i = 0; i < I.getCount(); i++) { const k = I.getScalar(i); let j = mappa.get(k); if (j === undefined) { j = mappa.size; mappa.set(k, j); o.pos.push(...P.getElement(k, v)); if (N) o.nor.push(...N.getElement(k, v).slice(0, 3)); if (U) o.uv.push(...U.getElement(k, v).slice(0, 2).map((x, q) => Math.min(1, Math.max(0, (x * 600 - RIT[q]) / RIT[2])))); if (classe === "Tinta" || classe === "Piatto") o.col.push(...c.slice(0, 3).map((x) => Math.round(x * 65535)), 65535); } o.idx.push(base + j); }
    dopo += I.getCount() / 3; if (process.env.DETTAGLI) console.log(nome, I.getCount() / 3);
  }
}
const acc = (t, x) => a.createAccessor().setType(t).setArray(x).setBuffer(buf), mats = {};
for (const [gr, cl] of Object.entries(pezzi)) {
  const mesh = a.createMesh(gr); scena.addChild(a.createNode(gr).setMesh(mesh));
  for (const [k, o] of Object.entries(cl)) {
    const p = a.createPrimitive().setMaterial((mats[k] ??= a.createMaterial(k))).setIndices(acc("SCALAR", new Uint32Array(o.idx))).setAttribute("POSITION", acc("VEC3", new Float32Array(o.pos)));
    if (o.nor.length) p.setAttribute("NORMAL", acc("VEC3", new Float32Array(o.nor)));
    if (o.uv.length) p.setAttribute("TEXCOORD_0", acc("VEC2", new Float32Array(o.uv)));
    if (o.col.length) p.setAttribute("COLOR_0", acc("VEC4", new Uint16Array(o.col)).setNormalized(true));
    mesh.addPrimitive(p);
  }
}
for (const m of da.getRoot().listMaterials()) if (TEX[m.getName()]) mats[m.getName()].setBaseColorTexture(a.createTexture(m.getName()).setMimeType("image/webp").setImage(await sharp(m.getBaseColorTexture().getImage()).extract({ left: 570, top: 640, width: 1920, height: 1920 }).resize(1280, 1280).webp({ quality: 82 }).toBuffer()));
const { EXTTextureWebP } = await imp("@gltf-transform/extensions"); a.createExtension(EXTTextureWebP).setRequired(true);
await a.transform(F.meshopt({ encoder: E, level: "medium" }));
const out = path.join(radice, "public/gioco/wesley.glb"); mkdirSync(path.dirname(out), { recursive: true }); await io.write(out, a);
console.log(`triangoli ${prima} -> ${dopo}, ${(statSync(out).size / 1024).toFixed(0)} KB, gruppi: ${Object.keys(pezzi).join(" ")}`);
