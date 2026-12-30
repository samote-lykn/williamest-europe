// Wesley in 3D: stessi due toni di colore e stesso contorno del file di Blender, con i pezzi che si muovono.
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
export const INK = 0x463b4c;
/** Colore a due toni: in luce e in ombra, senza sfumature. */
export function tinta(o = {}, dietroBlu = false) {
  const m = new T.MeshLambertMaterial(o);
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vZ;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvZ=position.z;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vZ;")
      .replace("#include <lights_lambert_fragment>", "#include <lights_lambert_fragment>\nmaterial.diffuseColor=vec3(1.);")
      .replace("#include <opaque_fragment>", `vec3 b=diffuseColor.rgb;${dietroBlu ? "if(vZ<=0.)b=vec3(.0395,.0802,.2747);" : ""}
float bw=dot(reflectedLight.directDiffuse,vec3(.2126,.7152,.0722))+.18,l=dot(b,vec3(.2126,.7152,.0722));
gl_FragColor=vec4(mix(b*mix(vec3(.402,.352,.604),vec3(.716,.624,.791),smoothstep(.10,.45,l)),b,smoothstep(.33,.40,bw)),diffuseColor.a);`);
  };
  m.customProgramCacheKey = () => "tinta" + dietroBlu; return m;
}
const PERNI = { coda: [-.12, .63, -1.24], orecchioS: [-1, 2.85, 1.05], orecchioD: [1, 2.85, 1.05], pinnaS: [-1.1, 2, 1.05], pinnaD: [1.1, 2, 1.05], zampaS: [-.66, .73, 1.25], zampaD: [.66, .73, 1.25], scarpaS: [-.3, .15, .3], scarpaD: [.3, .15, .3], occhioS: [-.5, 2.025, 1.85], occhioD: [.5, 2.025, 1.85], bocca: [.03, 1.62, 2.02], ciglia: [0, 2.33, 1.8], corpo: [0, 0, 0] };
export async function wesley(url) {
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url), tutto = new T.Group(), p = {};
  g.scene.updateMatrixWorld(true);
  for (const nome in PERNI) { p[nome] = new T.Group(); p[nome].position.set(...PERNI[nome]); tutto.add(p[nome]); }
  g.scene.traverse((m) => {
    if (!m.isMesh) return;
    let n = m; while (n && !PERNI[n.name]) n = n.parent; const perno = p[n?.name || "corpo"], k = m.material.name, geo = m.geometry;
    for (const a of ["position", "normal"]) { const v = geo.getAttribute(a); if (!v) continue; const f = new Float32Array(v.count * 3); for (let i = 0; i < v.count; i++) { f[i * 3] = v.getX(i); f[i * 3 + 1] = v.getY(i); f[i * 3 + 2] = v.getZ(i); } geo.setAttribute(a, new T.BufferAttribute(f, 3)); }
    geo.applyMatrix4(m.matrixWorld).translate(...PERNI[n?.name || "corpo"].map((x) => -x));
    const o = { map: m.material.map, vertexColors: !!geo.getAttribute("color"), side: T.DoubleSide };
    const mat = k === "Contorno" ? new T.MeshBasicMaterial({ color: INK }) : k === "Piatto" || k === "Occhi" ? new T.MeshBasicMaterial(o) : tinta(o, k === "Corpo");
    perno.add(new T.Mesh(geo, mat));
  });
  return { tutto, p };
}
