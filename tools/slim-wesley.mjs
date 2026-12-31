// From the Blender Wesley (wesley/3d/wesley.glb, 20 MB) to the game model: public/game/wesley.glb.
// The Italian names below are the object and material names inside that Blender file.
// The source file is never changed. Usage: node tools/slim-wesley.mjs TOOLS_FOLDER
// where TOOLS_FOLDER has: npm i @gltf-transform/core@4 @gltf-transform/functions@4 @gltf-transform/extensions@4 meshoptimizer sharp
import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import { statSync, mkdirSync } from "node:fs"; import path from "node:path";
const req = createRequire(path.resolve(process.argv[2]) + "/x.js"), imp = (n) => import(pathToFileURL(req.resolve(n)));
const { NodeIO, Document } = await imp("@gltf-transform/core"), F = await imp("@gltf-transform/functions"), { ALL_EXTENSIONS } = await imp("@gltf-transform/extensions");
const { MeshoptEncoder: E, MeshoptDecoder: D, MeshoptSimplifier: S } = await imp("meshoptimizer"), sharp = (await imp("sharp")).default;
await Promise.all([E.ready, D.ready, S.ready]);
const here = path.dirname(new URL(import.meta.url).pathname), root = path.join(here, "..");
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": E, "meshopt.decoder": D });
const source = await io.read(path.join(root, "../wesley/3d/wesley.glb")), a = new Document(), buf = a.createBuffer(), scene = a.createScene();
const GROUPS = [["tail", /^(Coda|Placchetta)/], ["earL", /^(Orecchio sinistro|Linea Orecchio sinistro)/], ["earR", /^(Orecchio destro|Linea Orecchio destro)/], ["finL", /^Pinna laterale sinistra/], ["finR", /^Pinna laterale destra/], ["legL", /^Zampa sinistra/], ["legR", /^Zampa destra/], ["shoeL", /^Scarpa sinistra/], ["shoeR", /^Scarpa destra/], ["eyeL", /^Occhio sinistro/], ["eyeR", /^Occhio destro/], ["mouth", /^(Lingua|Piega lingua|Linea Lingua)/], ["brows", /^Sopracciglia/]];
const RATIOS = [[/^(Coda|Pinna dorsale)/, .035], [/^(Corpo|Testa)/, .07], [/^Orecchio/, .09], [/^Pinna laterale/, .1], [/^Occhio/, .08], [/^(Contorno pancia|Emblema)/, .1], [/^Tasca/, .25], [/^(Ciuffo|Baffi|Branchie|Linea|Nome)/, .16], [/^Placchetta/, 1], [/./, .35]];
const TEX = { Corpo: "Body", Viso: "Face", Orecchie: "Ears", Occhi: "Eyes" }, FLAT = new Set(["Inchiostro", "Matita marrone", "Sopracciglia", "Occhi squalo", "Matita blu", "Rosso emblema", "Matita tasca", "Trattini guance", "Luce naso"]);
function computeNormals(p) {
  const P = p.getAttribute("POSITION"), I = p.getIndices(), n = P.getCount(), seen = new Map(), id = [], N = new Float64Array(n * 3), out = new Float32Array(n * 3), q = (i) => P.getElement(i, []);
  for (let i = 0; i < n; i++) { const k = q(i).map((x) => x.toFixed(4)).join(); if (!seen.has(k)) seen.set(k, i); id.push(seen.get(k)); }
  for (let t = 0; t < I.getCount(); t += 3) { const j = [0, 1, 2].map((k) => I.getScalar(t + k)), [a, b, c] = j.map(q), u = b.map((x, k) => x - a[k]), v = c.map((x, k) => x - a[k]), f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const i of j) for (let k = 0; k < 3; k++) N[id[i] * 3 + k] += f[k]; }
  for (let i = 0; i < n; i++) { const m = [0, 1, 2].map((k) => N[id[i] * 3 + k]), l = Math.hypot(...m) || 1; m.forEach((x, k) => (out[i * 3 + k] = x / l)); }
  return p.getAttribute("POSITION").clone().setArray(out);
}
const CROP = [114, 128, 384]; // textures are cropped to the figure (unit: 600 = the whole canvas)
const parts = {}; let before = 0, after = 0;
for (const n of source.getRoot().listNodes()) {
  if (!n.getMesh()) continue;
  const name = n.getName(), group = GROUPS.find(([, r]) => r.test(name))?.[0] ?? "body", M = n.getWorldMatrix();
  for (const p of n.getMesh().listPrimitives()) {
    const mat = p.getMaterial(), mn = mat.getName(), kind = TEX[mn] ?? (mn === "Contorno" ? "Outline" : FLAT.has(mn) ? "Flat" : "Tint");
    before += p.getIndices().getCount() / 3;
    if (kind !== "Tint" && !TEX[mn]) p.setAttribute("NORMAL", null);
    if (!TEX[mn]) p.setAttribute("TEXCOORD_0", null);
    // Head, ears and eyes have nearly identical double vertices: round and merge them, then recompute the normals.
    const smooth = /^(Testa|Orecchio|Occhio)/.test(name) && p.getAttribute("NORMAL"); if (smooth) { p.setAttribute("NORMAL", null); for (const k of ["POSITION", "TEXCOORD_0"]) { const x = p.getAttribute(k).clone(); x.setArray(Float32Array.from(x.getArray(), (y) => Math.round(y * 5e3) / 5e3)); p.setAttribute(k, x); } }
    F.weldPrimitive(p, {}); F.simplifyPrimitive(p, { simplifier: S, ratio: RATIOS.find(([r]) => r.test(name))[1], error: .02 }); F.transformPrimitive(p, M);
    if (smooth) p.setAttribute("NORMAL", computeNormals(p));
    const P = p.getAttribute("POSITION"), N = p.getAttribute("NORMAL"), U = p.getAttribute("TEXCOORD_0"), I = p.getIndices(), v = [];
    const o = ((parts[group] ??= {})[kind] ??= { pos: [], nor: [], uv: [], col: [], idx: [] }), base = o.pos.length / 3, c = mat.getBaseColorFactor(), remap = new Map();
    for (let i = 0; i < I.getCount(); i++) { const k = I.getScalar(i); let j = remap.get(k); if (j === undefined) { j = remap.size; remap.set(k, j); o.pos.push(...P.getElement(k, v)); if (N) o.nor.push(...N.getElement(k, v).slice(0, 3)); if (U) o.uv.push(...U.getElement(k, v).slice(0, 2).map((x, q) => Math.min(1, Math.max(0, (x * 600 - CROP[q]) / CROP[2])))); if (kind === "Tint" || kind === "Flat") o.col.push(...c.slice(0, 3).map((x) => Math.round(x * 65535)), 65535); } o.idx.push(base + j); }
    after += I.getCount() / 3; if (process.env.DETAILS) console.log(name, I.getCount() / 3);
  }
}
const acc = (t, x) => a.createAccessor().setType(t).setArray(x).setBuffer(buf), mats = {};
for (const [group, cl] of Object.entries(parts)) {
  const mesh = a.createMesh(group); scene.addChild(a.createNode(group).setMesh(mesh));
  for (const [k, o] of Object.entries(cl)) {
    const p = a.createPrimitive().setMaterial((mats[k] ??= a.createMaterial(k))).setIndices(acc("SCALAR", new Uint32Array(o.idx))).setAttribute("POSITION", acc("VEC3", new Float32Array(o.pos)));
    if (o.nor.length) p.setAttribute("NORMAL", acc("VEC3", new Float32Array(o.nor)));
    if (o.uv.length) p.setAttribute("TEXCOORD_0", acc("VEC2", new Float32Array(o.uv)));
    if (o.col.length) p.setAttribute("COLOR_0", acc("VEC4", new Uint16Array(o.col)).setNormalized(true));
    mesh.addPrimitive(p);
  }
}
for (const m of source.getRoot().listMaterials()) if (TEX[m.getName()]) mats[TEX[m.getName()]].setBaseColorTexture(a.createTexture(TEX[m.getName()]).setMimeType("image/webp").setImage(await sharp(m.getBaseColorTexture().getImage()).extract({ left: 570, top: 640, width: 1920, height: 1920 }).resize(1280, 1280).webp({ quality: 82 }).toBuffer()));
const { EXTTextureWebP } = await imp("@gltf-transform/extensions"); a.createExtension(EXTTextureWebP).setRequired(true);
await a.transform(F.meshopt({ encoder: E, level: "medium" }));
const out = path.join(root, "public/game/wesley.glb"); mkdirSync(path.dirname(out), { recursive: true }); await io.write(out, a);
console.log(`triangles ${before} -> ${after}, ${(statSync(out).size / 1024).toFixed(0)} KB, groups: ${Object.keys(parts).join(" ")}`);
