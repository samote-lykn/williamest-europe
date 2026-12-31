// Wesley in 3D: same two colour tones and outline as the Blender file, with moving parts.
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
export const INK = 0x463b4c;
/** Two-tone colour: light and shade, no gradients. */
export function toon(o = {}, blueBack = false) {
  const m = new T.MeshLambertMaterial(o);
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vZ;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvZ=position.z;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vZ;")
      .replace("#include <lights_lambert_fragment>", "#include <lights_lambert_fragment>\nmaterial.diffuseColor=vec3(1.);")
      .replace("#include <opaque_fragment>", `vec3 b=diffuseColor.rgb;${blueBack ? "if(vZ<=0.)b=vec3(.0395,.0802,.2747);" : ""}
float bw=dot(reflectedLight.directDiffuse,vec3(.2126,.7152,.0722))+.18,l=dot(b,vec3(.2126,.7152,.0722));
gl_FragColor=vec4(mix(b*mix(vec3(.402,.352,.604),vec3(.716,.624,.791),smoothstep(.10,.45,l)),b,smoothstep(.33,.40,bw)),diffuseColor.a);`);
  };
  m.customProgramCacheKey = () => "tint" + blueBack; return m;
}
const PIVOTS = { tail: [-.12, .63, -1.24], earL: [-1, 2.85, 1.05], earR: [1, 2.85, 1.05], finL: [-1.1, 2, 1.05], finR: [1.1, 2, 1.05], legL: [-.66, .73, 1.25], legR: [.66, .73, 1.25], shoeL: [-.3, .15, .3], shoeR: [.3, .15, .3], eyeL: [-.5, 2.025, 1.85], eyeR: [.5, 2.025, 1.85], mouth: [.03, 1.62, 2.02], brows: [0, 2.33, 1.8], body: [0, 0, 0] };
export async function wesley(url) {
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url), whole = new T.Group(), p = {};
  g.scene.updateMatrixWorld(true);
  for (const name in PIVOTS) { p[name] = new T.Group(); p[name].position.set(...PIVOTS[name]); whole.add(p[name]); }
  g.scene.traverse((m) => {
    if (!m.isMesh) return;
    let n = m; while (n && !PIVOTS[n.name]) n = n.parent; const pivot = p[n?.name || "body"], k = m.material.name, geo = m.geometry;
    for (const a of ["position", "normal"]) { const v = geo.getAttribute(a); if (!v) continue; const f = new Float32Array(v.count * 3); for (let i = 0; i < v.count; i++) { f[i * 3] = v.getX(i); f[i * 3 + 1] = v.getY(i); f[i * 3 + 2] = v.getZ(i); } geo.setAttribute(a, new T.BufferAttribute(f, 3)); }
    geo.applyMatrix4(m.matrixWorld).translate(...PIVOTS[n?.name || "body"].map((x) => -x));
    const o = { map: m.material.map, vertexColors: !!geo.getAttribute("color"), side: T.DoubleSide };
    const mat = k === "Outline" ? new T.MeshBasicMaterial({ color: INK }) : k === "Flat" || k === "Eyes" ? new T.MeshBasicMaterial(o) : toon(o, k === "Body");
    pivot.add(new T.Mesh(geo, mat));
  });
  return { whole, p };
}
