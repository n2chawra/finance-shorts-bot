// An ONGC Mumbai High offshore production platform in the open Arabian Sea, first made for v-20261231-72 (why the
// waves pass through the platform instead of knocking it over). Everything in metres at scale 1, y up, the sea's
// surface at y = 0, the seabed at y = -75, the platform's centre on x = z = 0 (its long side along x):
// - the jacket: eight battered tubular legs (1.9 m) in two rows of four, leaning inward to the deck, with joint cans,
//   five horizontal brace levels, X-braces on every face and frame, plan diagonals, conductor guides and the six well
//   conductors, sacrificial anodes on the underwater members, two caissons, the riser bundle clamped up a leg inside
//   its splash-zone guard and the boat landing (bumper tubes, rubber fenders, grating, ladder up to the cellar deck);
//   paint, rust streaks in the splash zone and marine growth below the water are drawn from the world height
//   (`marine` shader), the water under the surface darkens with depth;
// - the topsides on two decks (cellar deck at y = 21, main deck at y = 30) on I-beam girders and columns: the wellbay
//   with six christmas trees and their bolted flanges, pig launchers, pumps and tanks on the cellar deck; separators,
//   a scrubber, the flare knock-out drum, the pipe rack and the compressor house on the main deck; two pedestal cranes
//   with lattice booms; the living quarters with windows and walkways, the helideck on top (markings as shapes, net,
//   perimeter lights), a radio mast, a windsock; the flare boom angled out with its flame; orange lifeboats in davits;
//   stairs and railings everywhere;
// - `OffshoreSea`: the rolling monsoon swell (nature.tsx `RiverSurface`), foam on the legs, a breaking wave crest
//   (`breakAt`) that runs through the open frame with spray bursting off each leg as it passes, and `cutSea` to cut the
//   near water away so the legs show down to the seabed in darkening blue.
// `MumbaiHigh` is all of it; `MH` its size, centre and the places other pieces line up with. Pure functions of their
// props (`t` seconds); no randomness, no clocks, no figures or words.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { RiverSurface, WaterBurst, burstSeconds } from "./nature";
import { paintedIron, galvanised } from "./materials";
import { canvasTexture } from "../textures";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { glowTexture } from "../core";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const k = clamp01((x - a) / (b - a || 1)); return k * k * (3 - 2 * k); };

// ---- the numbers of the structure (metres) ----------------------------------------------------------------------

/** water depth */
export const DEPTH = 75;
/** top of the jacket (working point), the cellar deck and the main deck (tops of their plates) */
export const JT = 12, CD = 21, MD = 30;
const XS = [-18, -6, 6, 18], ZS = [-10, 10];
/** brace levels, top to the mudline */
const LV = [JT, -6, -26, -48, -DEPTH];
const LEG_R = 0.95;
/** deck plan */
const DX: [number, number] = [-26, 26], DZ: [number, number] = [-17, 17];

/** where leg `i` (0..7: row z−, x from − to +, then row z+) is at height `y`: outer legs lean 1 in 10 both ways, inner ones 1 in 10 across */
export function legAt(i: number, y: number): V3 {
  const X = XS[i % 4]!, Z = ZS[Math.floor(i / 4) % 2]!, d = JT - y;
  return [X + Math.sign(X) * (Math.abs(X) > 10 ? 0.1 : 0) * d, y, Z + Math.sign(Z) * 0.1 * d];
}
const BOAT_LEG = 5, RISER_LEG = 6;
const CONDUCTORS: [number, number][] = [[-3, -2.2], [0, -2.2], [3, -2.2], [-3, 2.2], [0, 2.2], [3, 2.2]];
/** the flare boom: from the main deck's east edge, 45° up and out */
const FLARE_BASE: V3 = [26, MD + 1.5, -3], FLARE_LEN = 38, FLARE_UP = Math.PI / 4;
const FLARE_DIR: V3 = [Math.cos(FLARE_UP), Math.sin(FLARE_UP), 0];
const FLARE_TIP: V3 = [FLARE_BASE[0] + FLARE_DIR[0] * FLARE_LEN, FLARE_BASE[1] + FLARE_DIR[1] * FLARE_LEN, FLARE_BASE[2]];
const LQ = { x: [-26, -13] as [number, number], z: [-13, 7] as [number, number], storey: 3.2, storeys: 4 };
const LQ_ROOF = MD + LQ.storey * LQ.storeys;
const HELI = { at: [-26, LQ_ROOF + 2.6, -3] as V3, r: 11 };
const SEA_CUT_Z = 23;

/** the model's box for the turntable, and where things are */
export const MH = {
  size: [92, 72, 52] as V3,
  centre: [8, -14, 0] as V3,
  depth: DEPTH,
  jacketTop: JT, cellarDeck: CD, mainDeck: MD,
  /** each leg where it meets the sea */
  legs: Array.from({ length: 8 }, (_, i) => legAt(i, 0)),
  /** each leg on the seabed */
  feet: Array.from({ length: 8 }, (_, i) => legAt(i, -DEPTH)),
  conductors: CONDUCTORS,
  boatLanding: [legAt(BOAT_LEG, 0)[0], 1, legAt(BOAT_LEG, 0)[2] + 2.6] as V3,
  risers: legAt(RISER_LEG, 0),
  flareTip: FLARE_TIP,
  helideck: HELI.at,
  lifeboats: [[-22, MD - 1.8, -19.3], [-15, MD - 1.8, -19.3]] as V3[],
  /** the near water is cut away in front of this z when `cutSea` is 1 */
  cutZ: SEA_CUT_Z,
  /** speed of the breaking crest along +x, m/s, and where it starts */
  crest: { speed: 9, from: -50 },
};

// ---- small vector helpers -----------------------------------------------------------------------------------------

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const len3 = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => mul(a, 1 / (len3(a) || 1));
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp3 = (a: V3, b: V3, k: number): V3 => add(a, mul(sub(b, a), k));

/** a tube from a to b of radius r */
type Seg = [V3, V3, number];
const UPV = new THREE.Vector3(0, 1, 0);
function tubeM([a, b, r]: Seg): THREE.Matrix4 {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va), l = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UPV, l > 1e-6 ? d.divideScalar(l) : UPV.clone());
  return new THREE.Matrix4().compose(va.add(vb).multiplyScalar(0.5), q, new THREE.Vector3(r, l, r));
}
/** a box at c of size s, turned `ry` about y */
function boxM(c: V3, s: V3, ry = 0): THREE.Matrix4 {
  return new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion().setFromAxisAngle(UPV, ry), new THREE.Vector3(...s));
}
/** a box stretched along a→b (its y), w × d across */
function barM(a: V3, b: V3, w: number, d: number): THREE.Matrix4 {
  const m = tubeM([a, b, 1]);
  return m.multiply(new THREE.Matrix4().makeScale(w, 1, d));
}

/** an I-beam (G.ibeam) from a to b, its web upright: `w` flange width, `h` depth */
function beamM(a: V3, b: V3, w: number, h: number): THREE.Matrix4 {
  const y = norm(sub(b, a)), l = len3(sub(b, a));
  let z: V3 = Math.abs(y[1]) > 0.95 ? [1, 0, 0] : [0, -1, 0];
  const x = norm(cross(y, z)); z = cross(x, y);
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z));
  m.scale(new THREE.Vector3(w, l, h));
  m.setPosition(...lerp3(a, b, 0.5));
  return m;
}

/** one draw call for many copies of a shape */
const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; m: THREE.Matrix4[]; shadow?: boolean }> = ({ geo, mat, m, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    m.forEach((x, i) => im.setMatrixAt(i, x));
    im.count = m.length;
    im.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh key={m.length} ref={ref} args={[geo, mat, Math.max(1, m.length)]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const Tubes: React.FC<{ segs: Seg[]; mat: THREE.Material; lo?: boolean; shadow?: boolean }> = ({ segs, mat, lo, shadow }) => {
  const m = useMemo(() => segs.map(tubeM), [segs]);
  return <Inst geo={lo ? G.cyl8() : G.cyl()} mat={mat} m={m} shadow={shadow} />;
};

// ---- geometry made once ---------------------------------------------------------------------------------------------

const geos = new Map<string, THREE.BufferGeometry>();
const g1 = (k: string, make: () => THREE.BufferGeometry) => { const h = geos.get(k); if (h) return h; const x = make(); geos.set(k, x); return x; };
const G = {
  cyl: () => g1("cyl", () => new THREE.CylinderGeometry(1, 1, 1, 22, 1)),
  cyl8: () => g1("cyl8", () => new THREE.CylinderGeometry(1, 1, 1, 8, 1)),
  box: () => g1("box", () => new THREE.BoxGeometry(1, 1, 1)),
  /** an I-beam 1 × 1 across, 1 long along y */
  ibeam: () => g1("ibeam", () => {
    const s = new THREE.Shape(), f = 0.14, w = 0.09;
    s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, -0.5 + f); s.lineTo(w, -0.5 + f); s.lineTo(w, 0.5 - f); s.lineTo(0.5, 0.5 - f);
    s.lineTo(0.5, 0.5); s.lineTo(-0.5, 0.5); s.lineTo(-0.5, 0.5 - f); s.lineTo(-w, 0.5 - f); s.lineTo(-w, -0.5 + f); s.lineTo(-0.5, -0.5 + f); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5); g.rotateX(-Math.PI / 2);   // length along y
    return g;
  }),
  /** a pressure vessel along y: a shell `len` long of radius `r` with 2:1 elliptical heads (r/2 deep) on both ends */
  vessel: (len: number, r: number) => g1(`vessel${len}|${r}`, () => {
    const p: THREE.Vector2[] = [];
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * (Math.PI / 2); p.push(new THREE.Vector2(r * Math.sin(a), -len / 2 - (r / 2) * Math.cos(a))); }
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * (Math.PI / 2); p.push(new THREE.Vector2(r * Math.cos(a), len / 2 + (r / 2) * Math.sin(a))); }
    p[0]!.x = 0.001; p[p.length - 1]!.x = 0.001;
    return new THREE.LatheGeometry(p, 36);
  }),
  sphere: () => g1("sphere", () => new THREE.SphereGeometry(1, 16, 10)),
  torus: () => g1("torus", () => new THREE.TorusGeometry(1, 0.12, 8, 28)),
  wheel: () => g1("wheel", () => new THREE.TorusGeometry(1, 0.1, 6, 20)),
};

// ---- materials ------------------------------------------------------------------------------------------------------

const mats = new Map<string, THREE.Material>();
const cached = <T extends THREE.Material>(k: string, make: () => T): T => { const h = mats.get(k); if (h) return h as T; const m = make(); mats.set(k, m); return m; };
const texs = new Map<string, THREE.Texture>();
function rep(key: string, t: THREE.Texture, x: number, y: number): THREE.Texture {
  const k = `${key}|${x}|${y}`, h = texs.get(k);
  if (h) return h;
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true;
  texs.set(k, c);
  return c;
}

/** shared by every jacket material: how strongly the water under the surface tints what is in it */
const MARINE = {
  uMarFog: { value: 1 },
  uMarDeep: { value: new THREE.Color("#052230") },
  uMarShallow: { value: new THREE.Color("#2e7377") },
};
const MAR_NOISE = `
  float marH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float marN(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(marH(i), marH(i + vec3(1,0,0)), f.x), mix(marH(i + vec3(0,1,0)), marH(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(marH(i + vec3(0,0,1)), marH(i + vec3(1,0,1)), f.x), mix(marH(i + vec3(0,1,1)), marH(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`;
/**
 * Steel in the sea: rust streaks running down through the splash zone (about −1 to +5 m), weed and barnacle growth below
 * the waterline, and under the surface the water's own colour closing in with depth. `growth` false: only the water.
 */
function marine<T extends THREE.MeshStandardMaterial>(m: T, growth = true, rust = 1): T {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, MARINE);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMarP;")
      .replace("#include <project_vertex>", `#include <project_vertex>
        { vec4 mp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mp = instanceMatrix * mp;
        #endif
          vMarP = (modelMatrix * mp).xyz; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vMarP;\nuniform float uMarFog;\nuniform vec3 uMarDeep, uMarShallow;\n${MAR_NOISE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float marY = vMarP.y, marA = marN(vMarP * 0.7), marB = marN(vMarP * 3.3 + 7.0);
        float marG = ${growth ? "1.0" : "0.0"} * (1.0 - smoothstep(-1.6 - 1.6 * marA, 0.4 + 1.1 * marA, marY));
        {
          float streak = marN(vec3((vMarP.x + vMarP.z) * 2.3, marY * 0.22, vMarP.z * 1.7 - vMarP.x));
          float band = smoothstep(-1.2, 0.6, marY) * (1.0 - smoothstep(2.8 + 2.4 * marA, 5.8 + 2.4 * marA, marY));
          float r = ${(growth ? rust : 0).toFixed(2)} * band * clamp(0.25 + 1.1 * streak * streak + 0.3 * marB, 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.33, 0.15, 0.06) * (0.55 + 0.7 * marB), clamp(r, 0.0, 0.88));
          vec3 gc = mix(vec3(0.12, 0.17, 0.07), vec3(0.3, 0.29, 0.19), marB);
          gc = mix(gc, vec3(0.56, 0.54, 0.47), smoothstep(0.6, 0.78, marN(vMarP * 5.5)));   // barnacle crust
          diffuseColor.rgb = mix(diffuseColor.rgb, gc, marG * 0.94);
        }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.97, marG * 0.85);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.0, marG);")
      .replace("#include <fog_fragment>", `#include <fog_fragment>
        {
          float d = max(0.0, -marY);
          float k = smoothstep(0.3, -0.6, marY) * (0.18 + 0.5 * smoothstep(0.0, 90.0, d));
          gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(uMarShallow, uMarDeep, smoothstep(0.0, 75.0, d)), k * uMarFog);
        }`);
  };
  m.customProgramCacheKey = () => `offshore|marine|${growth ? 1 : 0}|${rust}`;
  return m;
}

const std = (o: THREE.MeshStandardMaterialParameters, kind?: Parameters<typeof finish>[1]) => finish(new THREE.MeshStandardMaterial(o), kind);

function deckTex() {
  return canvasTexture("osDeckPlate", 512, 512, (g) => {
    g.fillStyle = "#7a7d7b"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3000; i++) { const x = (i * 97.13) % 512, y = (i * 53.71 + (i % 7) * 31) % 512; g.fillStyle = i % 3 ? "rgba(40,40,40,0.18)" : "rgba(220,220,210,0.12)"; g.fillRect(x, y, 2, 2); }
    g.strokeStyle = "#5a5d5b"; g.lineWidth = 3;
    for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 512); g.stroke(); g.beginPath(); g.moveTo(0, k * 128 + 64); g.lineTo(512, k * 128 + 64); g.stroke(); }
    // rust and oil stains
    for (let i = 0; i < 9; i++) {
      const x = (i * 173) % 512, y = (i * 311) % 512, rg = g.createRadialGradient(x, y, 2, x, y, 50);
      rg.addColorStop(0, i % 2 ? "rgba(90,55,30,0.35)" : "rgba(30,30,30,0.3)"); rg.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = rg; g.fillRect(x - 50, y - 50, 100, 100);
    }
  });
}
function lqTex() {
  return canvasTexture("osLQWin", 512, 128, (g) => {
    g.fillStyle = "#ecebe5"; g.fillRect(0, 0, 512, 128);
    g.fillStyle = "#2f5f8f"; g.fillRect(0, 112, 512, 10);
    g.fillStyle = "#cfcdc6"; g.fillRect(0, 0, 512, 4);
    for (let i = 0; i < 8; i++) {
      const x = 14 + i * 64;
      g.fillStyle = "#9aa1a4"; g.fillRect(x - 3, 30, 42, 52);
      const gr = g.createLinearGradient(x, 33, x + 36, 79);
      gr.addColorStop(0, "#5e7e92"); gr.addColorStop(0.5, "#1c2a35"); gr.addColorStop(1, "#33495a");
      g.fillStyle = gr; g.fillRect(x, 33, 36, 46);
      g.fillStyle = "#9aa1a4"; g.fillRect(x + 17, 33, 2, 46);
    }
    for (let i = 0; i < 20; i++) { g.fillStyle = "rgba(120,90,60,0.12)"; g.fillRect((i * 151) % 512, 82, 2, 20 + (i % 4) * 6); }
  });
}
function louvreTex() {
  return canvasTexture("osLouvre", 256, 256, (g) => {
    g.fillStyle = "#b8bab4"; g.fillRect(0, 0, 256, 256);
    for (let y = 20; y < 236; y += 9) { g.fillStyle = "#7f827d"; g.fillRect(16, y, 224, 4); g.fillStyle = "#d4d6d0"; g.fillRect(16, y + 4, 224, 1); }
    g.strokeStyle = "#8d908a"; g.lineWidth = 6; g.strokeRect(12, 14, 232, 228);
    g.strokeRect(124, 14, 8, 228);
  });
}
function netTex() {
  return canvasTexture("osNet", 128, 128, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#fff"; g.lineWidth = 3;
    for (let k = 0; k <= 128; k += 16) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 128); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(128, k); g.stroke(); }
  }, false);
}
function gratingTex() {
  return canvasTexture("osGrating", 128, 128, (g) => {
    g.fillStyle = "#4c4f4d"; g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#8b8e8a";
    for (let x = 0; x < 128; x += 8) g.fillRect(x, 0, 3, 128);
    for (let y = 0; y < 128; y += 32) g.fillRect(0, y, 128, 2);
  });
}

const M = {
  jacketLeg: () => cached("osLeg", () => marine(std({ color: "#ffffff", map: rep("leg", paintedIron("#d9a41f", "osj"), 2, 18), roughness: 0.55, metalness: 0.2 }, "paint"))),
  brace: () => cached("osBrace", () => marine(std({ color: "#ffffff", map: rep("brace", paintedIron("#d4a024", "osb"), 1, 6), roughness: 0.58, metalness: 0.2 }, "paint"))),
  riser: () => cached("osRiser", () => marine(std({ color: "#ffffff", map: rep("riser", paintedIron("#5b6164", "osr"), 1, 10), roughness: 0.5, metalness: 0.3 }, "paint"))),
  guard: () => cached("osGuard", () => marine(std({ color: "#ffffff", map: rep("guard", paintedIron("#d9a41f", "osg"), 1, 3), roughness: 0.55, metalness: 0.2 }, "paint"), true, 1.3)),
  fender: () => cached("osFender", () => marine(std({ color: "#1d1d1c", roughness: 0.85 }, "rubber"), true, 0.4)),
  anode: () => cached("osAnode", () => marine(std({ color: "#b8bbbb", roughness: 0.6, metalness: 0.55 }, "metal"), true, 0.2)),
  conductor: () => cached("osCond", () => marine(std({ color: "#ffffff", map: rep("cond", paintedIron("#8e918c", "osc"), 1, 12), roughness: 0.5, metalness: 0.4 }, "paint"))),
  clamp: () => cached("osClamp", () => marine(std({ color: "#ffffff", map: paintedIron("#2f3336", "osk"), roughness: 0.5, metalness: 0.4 }, "paint"))),
  seabed: () => cached("osBed", () => marine(std({ color: "#6f6857", roughness: 0.98 }, "clay"), false)),
  deck: () => cached("osDeck", () => std({ color: "#ffffff", map: rep("deck", deckTex(), 6, 4), roughness: 0.7, metalness: 0.3 }, "paint")),
  grating: () => cached("osGrate", () => std({ color: "#ffffff", map: rep("grate", gratingTex(), 4, 2), roughness: 0.6, metalness: 0.5 }, "metal")),
  girder: () => cached("osGirder", () => std({ color: "#ffffff", map: rep("gird", paintedIron("#bdbcb4", "osd"), 1, 4), roughness: 0.55, metalness: 0.25 }, "paint")),
  column: () => cached("osColumn", () => std({ color: "#ffffff", map: rep("col", paintedIron("#d9a41f", "osm"), 1, 2), roughness: 0.55, metalness: 0.2 }, "paint")),
  white: () => cached("osWhite", () => std({ color: "#e6e4dd", roughness: 0.6 }, "paint")),
  vessel: () => cached("osVessel", () => std({ color: "#ffffff", map: paintedIron("#dcdad2", "osv"), roughness: 0.45, metalness: 0.2 }, "paint")),
  vesselGreen: () => cached("osVesselG", () => std({ color: "#ffffff", map: paintedIron("#6f8c74", "osvg"), roughness: 0.5, metalness: 0.2 }, "paint")),
  seam: () => cached("osSeam", () => std({ color: "#a8a69e", roughness: 0.5, metalness: 0.4 }, "metal")),
  pipeGrey: () => cached("osPipeG", () => std({ color: "#9ea3a3", roughness: 0.45, metalness: 0.5 }, "metal")),
  pipeYellow: () => cached("osPipeY", () => std({ color: "#d8b02a", roughness: 0.5, metalness: 0.2 }, "paint")),
  pipeGreen: () => cached("osPipeGr", () => std({ color: "#4f7a55", roughness: 0.5, metalness: 0.2 }, "paint")),
  pipeRed: () => cached("osPipeR", () => std({ color: "#a8322a", roughness: 0.5, metalness: 0.2 }, "paint")),
  pipeBlue: () => cached("osPipeB", () => std({ color: "#3d6a92", roughness: 0.5, metalness: 0.2 }, "paint")),
  valve: () => cached("osValve", () => std({ color: "#b7302a", roughness: 0.45, metalness: 0.3 }, "paint")),
  bare: () => cached("osBare", () => std({ color: "#ffffff", map: galvanised(), roughness: 0.42, metalness: 0.85 }, "metal")),
  dark: () => cached("osDark", () => std({ color: "#2d3133", roughness: 0.6, metalness: 0.4 }, "metal")),
  rail: () => cached("osRail", () => std({ color: "#e2b72a", roughness: 0.5, metalness: 0.2 }, "paint")),
  orange: () => cached("osOrange", () => std({ color: "#f0661b", roughness: 0.38 }, "gloss")),
  crane: () => cached("osCrane", () => std({ color: "#ffffff", map: paintedIron("#e3ad18", "oscr"), roughness: 0.45, metalness: 0.25 }, "paint")),
  glass: () => cached("osGlass", () => std({ color: "#243744", roughness: 0.08, metalness: 0.6, envMapIntensity: 1.4 }, "glass")),
  lq: () => cached("osLQ", () => std({ color: "#ffffff", map: rep("lq", lqTex(), 2, 1), roughness: 0.6 }, "paint")),
  louvre: () => cached("osLouv", () => std({ color: "#ffffff", map: rep("louv", louvreTex(), 3, 1), roughness: 0.6, metalness: 0.3 }, "paint")),
  heli: () => cached("osHeli", () => std({ color: "#3d4f40", roughness: 0.85 }, "concrete")),
  markW: () => cached("osMarkW", () => std({ color: "#f2f1ea", roughness: 0.7 }, "paint")),
  markY: () => cached("osMarkY", () => std({ color: "#f2c21d", roughness: 0.7 }, "paint")),
  net: () => cached("osNetM", () => new THREE.MeshStandardMaterial({ color: "#2a2b2a", alphaMap: rep("net", netTex(), 24, 1), transparent: true, side: THREE.DoubleSide, roughness: 0.9, depthWrite: false })),
  lamp: () => cached("osLamp", () => new THREE.MeshStandardMaterial({ color: "#9cf2a8", emissive: "#5fe07a", emissiveIntensity: 1.2 })),
  rope: () => cached("osRope", () => std({ color: "#3a3936", roughness: 0.6, metalness: 0.6 }, "metal")),
  sockOrange: () => cached("osSockO", () => new THREE.MeshStandardMaterial({ color: "#f26a1e", roughness: 0.8, side: THREE.DoubleSide })),
};

// ---- the jacket -----------------------------------------------------------------------------------------------------

type JacketData = { legs: Seg[]; cans: Seg[]; braces: Seg[]; conductors: Seg[]; guides: Seg[]; anodes: THREE.Matrix4[]; standoffs: Seg[] };
function jacketData(): JacketData {
  const legs: Seg[] = [], cans: Seg[] = [], braces: Seg[] = [], conductors: Seg[] = [], guides: Seg[] = [], standoffs: Seg[] = [];
  const anodes: THREE.Matrix4[] = [];
  for (let i = 0; i < 8; i++) {
    legs.push([legAt(i, -DEPTH - 1), legAt(i, CD - 0.9), LEG_R]);
    for (const y of LV) if (y > -DEPTH) cans.push([legAt(i, y - 1.7), legAt(i, y + 1.7), LEG_R * 1.09]);
    cans.push([legAt(i, -DEPTH + 0.2), legAt(i, -DEPTH + 3.2), LEG_R * 1.09]);
  }
  const rb = (y: number, base: number) => base * (1 + 0.004 * Math.max(0, -y));
  const anodeOn = (a: V3, b: V3, r: number) => {
    if (Math.max(a[1], b[1]) > -4) return;
    for (const k of [0.3, 0.7]) {
      const p = lerp3(a, b, k), d = norm(sub(b, a));
      const off: V3 = Math.abs(d[1]) > 0.7 ? [0, 0, 0] : [0, -(r + 0.4), 0];
      const c = add(p, off);
      anodes.push(barM(add(c, mul(d, -1.2)), add(c, mul(d, 1.2)), 0.3, 0.3));
      standoffs.push([add(p, mul(d, -0.9)), add(c, mul(d, -0.9)), 0.05], [add(p, mul(d, 0.9)), add(c, mul(d, 0.9)), 0.05]);
    }
  };
  const member = (a: V3, b: V3, r: number) => { braces.push([a, b, r]); anodeOn(a, b, r); };
  for (let k = 0; k < LV.length; k++) {
    const y = LV[k]!;
    // horizontals along each row, across each frame
    for (let iz = 0; iz < 2; iz++) for (let ix = 0; ix < 3; ix++) member(legAt(iz * 4 + ix, y), legAt(iz * 4 + ix + 1, y), rb(y, 0.5));
    for (let ix = 0; ix < 4; ix++) member(legAt(ix, y), legAt(4 + ix, y), rb(y, 0.5));
    // plan diagonals
    for (const ix of [0, 2]) member(legAt(ix === 0 ? 1 : 2, y), legAt(4 + (ix === 0 ? 0 : 3), y), rb(y, 0.36));
    if (k === LV.length - 1) continue;
    const y2 = LV[k + 1]!;
    // X-braces on the two long faces, then on the four cross frames
    for (let iz = 0; iz < 2; iz++) for (let ix = 0; ix < 3; ix++) {
      const a = iz * 4 + ix, b = a + 1;
      member(legAt(a, y), legAt(b, y2), rb(y2, 0.44));
      member(legAt(b, y), legAt(a, y2), rb(y2, 0.44));
    }
    for (let ix = 0; ix < 4; ix++) {
      member(legAt(ix, y), legAt(4 + ix, y2), rb(y2, 0.42));
      member(legAt(4 + ix, y), legAt(ix, y2), rb(y2, 0.42));
    }
    // conductor guide frames at each level (between the inner cross frames)
  }
  for (const y of LV.slice(0, -1)) {
    for (const z of [-2.2, 2.2]) guides.push([[-6, y, z], [6, y, z], 0.32]);
    for (const x of [-3, 0, 3]) guides.push([[x, y, -2.2], [x, y, 2.2], 0.26]);
  }
  for (const [x, z] of CONDUCTORS) conductors.push([[x, -DEPTH - 2, z], [x, CD + 0.6, z], 0.38]);
  return { legs, cans, braces, conductors, guides, anodes, standoffs };
}

/** the riser bundle on its leg, the riser guard, the clamps, two caissons, and the boat landing with its ladder */
type ExtrasData = { risers: Seg[]; clamps: THREE.Matrix4[]; clampArms: Seg[]; guard: Seg[]; landing: Seg[]; fenders: Seg[]; ladder: Seg[]; caissons: Seg[]; bends: THREE.TubeGeometry[] };
function extrasData(): ExtrasData {
  const risers: Seg[] = [], clamps: THREE.Matrix4[] = [], clampArms: Seg[] = [], guard: Seg[] = [], landing: Seg[] = [], fenders: Seg[] = [], ladder: Seg[] = [], caissons: Seg[] = [];
  const bends: THREE.TubeGeometry[] = [];
  // risers: three pipes 2.4 m outside leg 6's outer face, following its lean, from the seabed up through the cellar deck
  const rs: [number, number][] = [[-1.3, 0.34], [0, 0.3], [1.3, 0.24]];
  const at = (dx: number, y: number): V3 => add(legAt(RISER_LEG, y), [dx, 0, 2.4]);
  for (const [dx, r] of rs) {
    risers.push([at(dx, -DEPTH + 1.5), at(dx, CD + 1.2), r]);
    // the expansion bend at the foot, onto the seabed toward +z, and the top bend into the cellar deck
    const foot = at(dx, -DEPTH + 1.5);
    bends.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(...foot), new THREE.Vector3(foot[0], -DEPTH + 0.6, foot[2] + 1.4), new THREE.Vector3(foot[0], -DEPTH + r, foot[2] + 6), new THREE.Vector3(foot[0] + dx * 2, -DEPTH + r, foot[2] + 16)]), 24, r, 14, false));
    const top = at(dx, CD + 1.2);
    bends.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(...top), new THREE.Vector3(top[0], CD + 2.2, top[2] - 0.6), new THREE.Vector3(top[0] + 0.6, CD + 2.5, top[2] - 2.2), new THREE.Vector3(top[0] + 2.5, CD + 2.5, top[2] - 2.4)]), 16, r, 14, false));
    for (let y = -DEPTH + 6; y < CD - 2; y += 9) {
      const p = at(dx, y);
      clamps.push(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2), new THREE.Vector3(r + 0.12, r + 0.12, 2.2)));
    }
  }
  for (let y = -DEPTH + 6; y < CD - 2; y += 9) {
    // a clamp beam across the three, and two arms back to the leg
    const l = legAt(RISER_LEG, y);
    clampArms.push([at(-1.7, y), at(1.7, y), 0.16], [add(l, [-0.6, 0, LEG_R]), at(-1.3, y), 0.14], [add(l, [0.6, 0, LEG_R]), at(1.3, y), 0.14]);
  }
  // the riser guard through the splash zone: three vertical bumpers outside the risers, hooped
  for (const dx of [-2.2, 0, 2.2]) guard.push([add(at(dx, -5), [0, 0, 1.3]), add(at(dx, 7), [0, 0, 1.3]), 0.26]);
  for (const y of [-4.5, -0.5, 3.5, 6.5]) {
    guard.push([add(at(-2.2, y), [0, 0, 1.3]), add(at(2.2, y), [0, 0, 1.3]), 0.2]);
    guard.push([add(legAt(RISER_LEG, y), [-1.6, 0, LEG_R * 0.8]), add(at(-2.2, y), [0, 0, 1.3]), 0.18], [add(legAt(RISER_LEG, y), [1.6, 0, LEG_R * 0.8]), add(at(2.2, y), [0, 0, 1.3]), 0.18]);
  }
  // the boat landing on leg 5's outer face: two bumper tubes 2.6 m out, struts back to the leg, fenders, a grating, a ladder
  const L = (y: number) => legAt(BOAT_LEG, y);
  const bz = L(0)[2] + 2.6;
  const bump = (dx: number, y: number): V3 => [L(0)[0] + dx, y, bz];
  for (const dx of [-2.3, 2.3]) {
    landing.push([bump(dx, -4.5), bump(dx, 6.8), 0.34]);
    for (const y of [-4, 1.2, 6.3]) landing.push([add(L(y), [dx * 0.25, 0, LEG_R * 0.9]), bump(dx, y), 0.24]);
    fenders.push([bump(dx, -2.6), bump(dx, 4.6), 0.5]);
    for (const y of [-2.6, -1.1, 0.4, 1.9, 3.4]) fenders.push([bump(dx, y), bump(dx, y + 1.2), 0.56]);
  }
  for (const y of [-4, 1.2, 6.3]) landing.push([bump(-2.3, y), bump(2.3, y), 0.22]);
  // ladder: two stringers and rungs from the landing grating up the leg to the cellar deck, with a cage of hoops
  const lz = (y: number) => L(y)[2] + LEG_R + 0.9;
  for (const dx of [-0.32, 0.32]) ladder.push([[L(0)[0] + dx, 7, lz(7)], [L(0)[0] + dx, CD, lz(CD)], 0.04]);
  for (let y = 7.3; y < CD; y += 0.3) ladder.push([[L(0)[0] - 0.32, y, lz(y)], [L(0)[0] + 0.32, y, lz(y)], 0.022]);
  for (let y = 9.5; y < CD; y += 1.1) {
    const c: V3 = [L(0)[0], y, lz(y) + 0.45];
    for (let s = 0; s < 6; s++) {
      const a0 = Math.PI * (s / 6), a1 = Math.PI * ((s + 1) / 6);
      ladder.push([add(c, [-0.55 * Math.cos(a0), 0, 0.5 * Math.sin(a0) - 0.1]), add(c, [-0.55 * Math.cos(a1), 0, 0.5 * Math.sin(a1) - 0.1]), 0.02]);
    }
  }
  for (const dz of [-0.5, 0.5]) for (const dx of [-0.55, 0.55]) ladder.push([[L(0)[0] + dx, 9.5, lz(9.5) + 0.45 + dz * 0.6], [L(0)[0] + dx, CD, lz(CD) + 0.45 + dz * 0.6], 0.02]);
  // two caissons (sump and fire-water) hung outside the south face, braced to it at the top two levels
  for (const x of [-12, 12]) {
    caissons.push([[x, -18, -13.8], [x, CD, -13.8], 0.55]);
    for (const y of [JT, -6]) caissons.push([[x, y, -13.8], [x, y, -(10 + 0.1 * (JT - y))], 0.24]);
  }
  return { risers, clamps, clampArms, guard, landing, fenders, ladder, caissons, bends };
}

export const Jacket: React.FC = () => {
  const j = useMemo(jacketData, []);
  const e = useMemo(extrasData, []);
  useLayoutEffect(() => () => e.bends.forEach((b) => b.dispose()), [e]);
  const L = legAt(BOAT_LEG, 6.6);
  return (
    <group>
      <Tubes segs={j.legs} mat={M.jacketLeg()} />
      <Tubes segs={j.cans} mat={M.jacketLeg()} />
      <Tubes segs={j.braces} mat={M.brace()} />
      <Tubes segs={j.guides} mat={M.brace()} />
      <Tubes segs={j.conductors} mat={M.conductor()} />
      <Inst geo={G.box()} mat={M.anode()} m={j.anodes} />
      <Tubes segs={j.standoffs} mat={M.anode()} lo />
      <Tubes segs={e.risers} mat={M.riser()} />
      {e.bends.map((b, i) => <mesh key={i} geometry={b} material={M.riser()} castShadow receiveShadow />)}
      <Inst geo={G.torus()} mat={M.clamp()} m={e.clamps} />
      <Tubes segs={e.clampArms} mat={M.clamp()} />
      <Tubes segs={e.guard} mat={M.guard()} />
      <Tubes segs={e.landing} mat={M.guard()} />
      <Tubes segs={e.fenders} mat={M.fender()} />
      <Tubes segs={e.ladder} mat={M.rail()} lo />
      <Tubes segs={e.caissons} mat={M.brace()} />
      {/* the boat landing's grating and its railing */}
      <mesh position={[L[0], 6.75, (L[2] + LEG_R + MH.boatLanding[2]) / 2]} material={M.grating()} receiveShadow castShadow>
        <boxGeometry args={[5.2, 0.12, MH.boatLanding[2] - L[2] - LEG_R + 0.5]} />
      </mesh>
      <Tubes lo mat={M.rail()} segs={railPath([[L[0] - 2.6, L[2] + 1], [L[0] - 2.6, MH.boatLanding[2] + 0.2], [L[0] + 2.6, MH.boatLanding[2] + 0.2], [L[0] + 2.6, L[2] + 1]], 6.8)} />
      {/* pile tops and grout lines at the leg heads */}
      {Array.from({ length: 8 }, (_, i) => {
        const p = legAt(i, CD - 0.7);
        return <mesh key={i} position={p} material={M.dark()} castShadow><cylinderGeometry args={[LEG_R * 1.12, LEG_R * 1.12, 0.5, 24]} /></mesh>;
      })}
    </group>
  );
};

// ---- railings, stairs, lattices --------------------------------------------------------------------------------------

/** a handrail along a path of [x, z] points at deck height y: posts, a knee rail and a top rail */
function railPath(pts: [number, number][], y: number, closed = false, h = 1.1): Seg[] {
  const out: Seg[] = [];
  const P = closed ? [...pts, pts[0]!] : pts;
  for (let i = 0; i + 1 < P.length; i++) {
    const [x0, z0] = P[i]!, [x1, z1] = P[i + 1]!;
    const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(l / 1.6));
    for (let k = 0; k <= n; k++) { const x = x0 + ((x1 - x0) * k) / n, z = z0 + ((z1 - z0) * k) / n; out.push([[x, y, z], [x, y + h, z], 0.03]); }
    out.push([[x0, y + h, z0], [x1, y + h, z1], 0.032], [[x0, y + h * 0.5, z0], [x1, y + h * 0.5, z1], 0.025]);
  }
  return out;
}
const rect = (x0: number, x1: number, z0: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** a straight stair flight from (x0, y0) up to (x0 + run, y0 + rise) at z, `w` wide: stringers, treads, handrails */
function stairs(x0: number, y0: number, z: number, run: number, rise: number, w = 1.1): { treads: THREE.Matrix4[]; segs: Seg[] } {
  const n = Math.round(rise / 0.2), treads: THREE.Matrix4[] = [], segs: Seg[] = [];
  for (let k = 1; k <= n; k++) treads.push(boxM([x0 + (run * (k - 0.5)) / n, y0 + (rise * k) / n - 0.03, z], [Math.abs(run) / n + 0.04, 0.05, w]));
  for (const dz of [-w / 2, w / 2]) {
    segs.push([[x0, y0, z + dz], [x0 + run, y0 + rise, z + dz], 0.07]);
    segs.push([[x0, y0 + 1, z + dz * 1.05], [x0 + run, y0 + rise + 1, z + dz * 1.05], 0.03]);
    for (let k = 0; k <= 4; k++) { const s = k / 4; segs.push([[x0 + run * s, y0 + rise * s, z + dz * 1.05], [x0 + run * s, y0 + rise * s + 1, z + dz * 1.05], 0.025]); }
  }
  return { treads, segs };
}

/** a lattice boom from `base` along `dir`, `n` chords (3 or 4) tapering from w0 to w1, laced in `bays` */
function lattice(base: V3, dir: V3, len: number, w0: number, w1: number, n: 3 | 4, bays: number, rc: number, rl: number): { chords: Seg[]; lace: Seg[] } {
  const d = norm(dir);
  const side = Math.abs(d[1]) > 0.98 ? ([1, 0, 0] as V3) : norm(cross(d, [0, 1, 0]));
  const up = cross(side, d);
  const off = n === 4 ? [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] : [[0, 0.577], [-0.5, -0.289], [0.5, -0.289]];
  const corner = (k: number, s: number): V3 => {
    const w = w0 + (w1 - w0) * s, [a, b] = off[k % n]!;
    return add(add(base, mul(d, s * len)), add(mul(side, a! * w), mul(up, b! * w)));
  };
  const chords: Seg[] = [], lace: Seg[] = [];
  for (let k = 0; k < n; k++) chords.push([corner(k, 0), corner(k, 1), rc]);
  for (let j = 0; j < bays; j++) {
    const s0 = j / bays, s1 = (j + 1) / bays;
    for (let k = 0; k < n; k++) {
      lace.push(j % 2 ? [corner(k + 1, s0), corner(k, s1), rl] : [corner(k, s0), corner(k + 1, s1), rl]);
      lace.push([corner(k, s0), corner(k + 1, s0), rl * 0.9]);
    }
  }
  for (let k = 0; k < n; k++) lace.push([corner(k, 1), corner(k + 1, 1), rl]);
  return { chords, lace };
}

// ---- the decks -------------------------------------------------------------------------------------------------------

function deckData() {
  const beams: THREE.Matrix4[] = [], cols: Seg[] = [], braces: Seg[] = [];
  const beamX = (y: number, z: number, x0: number, x1: number, h: number) => beams.push(beamM([x0, y, z], [x1, y, z], 0.55, h));
  const beamZ = (y: number, x: number, z0: number, z1: number, h: number) => beams.push(beamM([x, y, z0], [x, y, z1], 0.55, h));
  const zr = [DZ[0], -9.1, 0, 9.1, DZ[1]], xr = [DX[0], -17.1, -6, 6, 17.1, DX[1]];
  for (const [top, h] of [[CD, 1.5], [MD, 1.3]] as [number, number][]) {
    const y = top - 0.25 - h / 2;
    for (const z of zr) beamX(y, z, DX[0], DX[1], h);
    for (const x of xr) beamZ(y, x, DZ[0], DZ[1], h);
    // secondary beams
    for (let x = -22; x <= 22; x += 4) if (!xr.includes(x)) beamZ(top - 0.25 - 0.3, x, DZ[0], DZ[1], 0.6);
  }
  // columns from the leg tops to the main deck, and round the edge
  const colAt: [number, number][] = [];
  for (let i = 0; i < 8; i++) { const p = legAt(i, CD); colAt.push([p[0], p[2]]); }
  for (const x of [DX[0], -6, 6, DX[1]]) for (const z of DZ) colAt.push([x, z]);
  for (const [x, z] of colAt) cols.push([[x, CD - 0.2, z], [x, MD - 1.5, z], 0.42]);
  // cross bracing in the end bays of the long faces and on the end faces
  for (const z of DZ) {
    braces.push([[DX[0], CD, z], [-6, MD - 1.6, z], 0.2], [[DX[1], CD, z], [6, MD - 1.6, z], 0.2]);
  }
  for (const x of DX) braces.push([[x, CD, DZ[0]], [x, MD - 1.6, 0], 0.2], [[x, CD, DZ[1]], [x, MD - 1.6, 0], 0.2]);
  // knee braces from the legs out to the overhanging deck edge
  for (let i = 0; i < 8; i++) {
    const p = legAt(i, JT + 2.5), q = legAt(i, CD - 1.8);
    const ex: V3 = [Math.abs(q[0]) > 10 ? Math.sign(q[0]) * (DX[1] - 0.5) : q[0], CD - 1.6, Math.sign(q[2]) * (DZ[1] - 0.5)];
    braces.push([p, [ex[0], ex[1], q[2]], 0.3], [p, [q[0], ex[1], ex[2]], 0.3]);
  }
  return { beams, cols, braces };
}

const Decks: React.FC = () => {
  const d = useMemo(deckData, []);
  const w = DX[1] - DX[0], dd = DZ[1] - DZ[0];
  const rails = useMemo(() => [
    ...railPath(rect(DX[0], DX[1], DZ[0], DZ[1]), CD, true),
    ...railPath([[LQ.x[1], DZ[0]], [DX[1], DZ[0]], [DX[1], DZ[1]], [DX[0], DZ[1]], [DX[0], LQ.z[1] + 0.5]], MD),
  ], []);
  return (
    <group>
      {[CD, MD].map((y) => (
        <mesh key={y} position={[0, y - 0.125, 0]} material={M.deck()} castShadow receiveShadow><boxGeometry args={[w, 0.25, dd]} /></mesh>
      ))}
      <Inst geo={G.ibeam()} mat={M.girder()} m={d.beams} />
      <Tubes segs={d.cols} mat={M.column()} />
      <Tubes segs={d.braces} mat={M.column()} />
      <Tubes segs={rails} mat={M.rail()} lo />
      {/* toe plates round the main deck */}
      {([[0, DZ[0], w, 0.04], [0, DZ[1], w, 0.04], [DX[1], 0, 0.04, dd]] as [number, number, number, number][]).map(([x, z, sx, sz], i) => (
        <mesh key={i} position={[x, MD + 0.08, z]} material={M.markY()}><boxGeometry args={[sx, 0.16, sz]} /></mesh>
      ))}
    </group>
  );
};

// ---- process equipment -----------------------------------------------------------------------------------------------

/** a horizontal vessel (separator, drum): shell `len` long, radius `r`, along x, centre at `at` (its axis), on two saddles */
const HVessel: React.FC<{ at: V3; len: number; r: number; mat?: THREE.Material; nozzles?: number }> = ({ at, len, r, mat, nozzles = 3 }) => {
  const seams = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let k = 1; k < Math.round(len / 2.2); k++) out.push(new THREE.Matrix4().compose(new THREE.Vector3(-len / 2 + (k * len) / Math.round(len / 2.2), 0, 0), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2), new THREE.Vector3(r * 1.012, 0.05, r * 1.012)));
    return out;
  }, [len, r]);
  return (
    <group position={at}>
      <mesh rotation-z={Math.PI / 2} geometry={G.vessel(len, r)} material={mat ?? M.vessel()} castShadow receiveShadow />
      <Inst geo={G.cyl()} mat={M.seam()} m={seams} shadow={false} />
      {[-0.32, 0.32].map((s) => (
        <group key={s} position={[s * len, -r * 0.75, 0]}>
          <mesh material={M.girder()} castShadow><BevelGeometry args={[0.45, r * 0.9, r * 1.7]} radius={0.06} /></mesh>
          <mesh position={[0, -r * 0.45 + 0.05, 0]} material={M.dark()}><boxGeometry args={[0.9, 0.1, r * 1.9]} /></mesh>
        </group>
      ))}
      {Array.from({ length: nozzles }, (_, i) => {
        const x = -len * 0.35 + (i * len * 0.7) / Math.max(1, nozzles - 1);
        const nr = i === 0 ? 0.32 : 0.22;
        return (
          <group key={i} position={[x, r, 0]}>
            <mesh position={[0, 0.35, 0]} material={mat ?? M.vessel()} castShadow><cylinderGeometry args={[nr, nr, 0.9, 16]} /></mesh>
            <mesh position={[0, 0.82, 0]} material={M.seam()} castShadow><cylinderGeometry args={[nr + 0.12, nr + 0.12, 0.12, 20]} /></mesh>
          </group>
        );
      })}
      {/* manway on one head, a level bridle down the side */}
      <group position={[len / 2 + r * 0.5, 0, 0]} rotation-z={Math.PI / 2}>
        <mesh material={M.seam()} castShadow><cylinderGeometry args={[0.42, 0.42, 0.25, 20]} /></mesh>
      </group>
      <mesh position={[len * 0.2, 0, r + 0.35]} material={M.pipeGrey()} castShadow><cylinderGeometry args={[0.09, 0.09, r * 2.2, 10]} /></mesh>
      {[-0.6, 0.6].map((y) => <mesh key={y} position={[len * 0.2, y * r, r * 0.7 + 0.2]} rotation-x={Math.PI / 2} material={M.pipeGrey()}><cylinderGeometry args={[0.06, 0.06, 0.6, 8]} /></mesh>)}
      {/* a walkway along the top with its rail */}
      <mesh position={[0, r + 1.0, -r * 0.55]} material={M.grating()} castShadow receiveShadow><boxGeometry args={[len * 0.8, 0.08, 0.9]} /></mesh>
      <Tubes lo mat={M.rail()} segs={railPath([[-len * 0.4, -r * 0.55 - 0.45], [len * 0.4, -r * 0.55 - 0.45]], r + 1.0)} />
    </group>
  );
};

/** a christmas tree on a well's conductor: casing and tubing heads, master and swab valves with handwheels, a wing valve, bolted flanges */
const XmasTree: React.FC<{ at: V3; wing: number }> = ({ at, wing }) => {
  const bolts = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (const [y, r] of [[0.45, 0.52], [1.05, 0.44], [1.95, 0.36], [2.8, 0.34]] as [number, number][])
      for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; out.push(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), new THREE.Quaternion(), new THREE.Vector3(0.035, 0.22, 0.035))); }
    return out;
  }, []);
  return (
    <group position={at}>
      <mesh position={[0, 0.25, 0]} material={M.seam()} castShadow><cylinderGeometry args={[0.55, 0.6, 0.5, 24]} /></mesh>
      <mesh position={[0, 0.8, 0]} material={M.pipeGrey()} castShadow><cylinderGeometry args={[0.42, 0.42, 0.6, 20]} /></mesh>
      <mesh position={[0, 1.5, 0]} material={M.valve()} castShadow><BevelGeometry args={[0.55, 0.75, 0.55]} radius={0.06} /></mesh>
      <mesh position={[0, 2.4, 0]} material={M.valve()} castShadow><BevelGeometry args={[0.5, 0.7, 0.5]} radius={0.06} /></mesh>
      <mesh position={[0, 3.15, 0]} material={M.pipeGrey()} castShadow><cylinderGeometry args={[0.22, 0.3, 0.5, 16]} /></mesh>
      <mesh position={[0, 3.45, 0]} material={M.seam()} castShadow><cylinderGeometry args={[0.32, 0.32, 0.12, 16]} /></mesh>
      {[1.5, 2.4].map((y) => (
        <group key={y}>
          <mesh position={[0.42, y, 0]} rotation-z={Math.PI / 2} material={M.dark()}><cylinderGeometry args={[0.04, 0.04, 0.35, 6]} /></mesh>
          <mesh position={[0.62, y, 0]} rotation-y={Math.PI / 2} scale={0.3} geometry={G.wheel()} material={M.markY()} />
        </group>
      ))}
      <group rotation-y={wing}>
        <mesh position={[0, 2.4, 0.75]} rotation-x={Math.PI / 2} material={M.pipeGrey()} castShadow><cylinderGeometry args={[0.15, 0.15, 1.0, 12]} /></mesh>
        <mesh position={[0, 2.4, 1.35]} material={M.valve()} castShadow><BevelGeometry args={[0.38, 0.45, 0.38]} radius={0.05} /></mesh>
        <mesh position={[0, 2.82, 1.35]} rotation-x={-Math.PI / 2} scale={0.24} geometry={G.wheel()} material={M.markY()} />
        <mesh position={[0, 2.4, 2.4]} rotation-x={Math.PI / 2} material={M.pipeYellow()} castShadow><cylinderGeometry args={[0.13, 0.13, 1.7, 12]} /></mesh>
      </group>
      <Inst geo={G.cyl8()} mat={M.dark()} m={bolts} shadow={false} />
    </group>
  );
};

/** the pipe rack along x on the main deck: steel bents, two tiers of pipes */
const PipeRack: React.FC<{ x0: number; x1: number; z: number }> = ({ x0, x1, z }) => {
  const d = useMemo(() => {
    const beams: THREE.Matrix4[] = [], pipes: { s: Seg; m: number }[] = [];
    for (let x = x0; x <= x1 + 0.01; x += 4) {
      for (const dz of [-1.6, 1.6]) beams.push(beamM([x, MD, z + dz], [x, MD + 4.6, z + dz], 0.3, 0.3));
      for (const y of [MD + 2.6, MD + 4.5]) beams.push(beamM([x, y, z - 1.75], [x, y, z + 1.75], 0.28, 0.3));
    }
    const tier = (y: number, list: [number, number, number][]) => list.forEach(([dz, r, m]) => pipes.push({ s: [[x0 - 1, y + r + 0.14, z + dz], [x1 + 1, y + r + 0.14, z + dz], r], m }));
    tier(MD + 2.6, [[-1.25, 0.3, 0], [-0.5, 0.2, 1], [0.2, 0.25, 2], [0.85, 0.14, 3], [1.3, 0.12, 0]]);
    tier(MD + 4.5, [[-1.2, 0.22, 4], [-0.45, 0.35, 0], [0.45, 0.18, 2], [1.15, 0.24, 1]]);
    return { beams, pipes };
  }, [x0, x1, z]);
  const pm = [M.pipeGrey(), M.pipeYellow(), M.pipeGreen(), M.pipeRed(), M.pipeBlue()];
  return (
    <group>
      <Inst geo={G.ibeam()} mat={M.girder()} m={d.beams} />
      {pm.map((m, i) => <Tubes key={i} segs={d.pipes.filter((p) => p.m === i).map((p) => p.s)} mat={m} />)}
    </group>
  );
};

/** the gas compressor house: a louvred enclosure with doors, exhaust stacks and coolers on the roof */
const Compressor: React.FC<{ at: V3; size: V3 }> = ({ at, size }) => (
  <group position={at}>
    <mesh position={[0, size[1] / 2, 0]} material={M.louvre()} castShadow receiveShadow><BevelGeometry args={size} radius={0.12} /></mesh>
    <mesh position={[0, size[1] + 0.15, 0]} material={M.girder()} castShadow><BevelGeometry args={[size[0] + 0.3, 0.3, size[2] + 0.3]} radius={0.06} /></mesh>
    {[-0.3, 0.25].map((s) => <mesh key={s} position={[s * size[0], 1.1, size[2] / 2 + 0.03]} material={M.white()}><boxGeometry args={[1.0, 2.1, 0.06]} /></mesh>)}
    {[-0.3, 0.05].map((s) => (
      <group key={s} position={[s * size[0], size[1], -size[2] * 0.2]}>
        <mesh position={[0, 2.2, 0]} material={M.seam()} castShadow><cylinderGeometry args={[0.45, 0.5, 4.4, 20]} /></mesh>
        <mesh position={[0, 4.5, 0]} material={M.dark()}><cylinderGeometry args={[0.52, 0.52, 0.3, 20]} /></mesh>
      </group>
    ))}
    {/* air coolers: a raised box of fans */}
    <group position={[size[0] * 0.28, size[1] + 1.1, size[2] * 0.12]}>
      <mesh material={M.girder()} castShadow><BevelGeometry args={[size[0] * 0.38, 1.6, size[2] * 0.7]} radius={0.08} /></mesh>
      {[-0.22, 0.22].map((s) => <mesh key={s} position={[s * size[0] * 0.38 * 1.1, 0.82, 0]} rotation-x={-Math.PI / 2} material={M.dark()}><circleGeometry args={[1.0, 24]} /></mesh>)}
    </group>
  </group>
);

// ---- the living quarters and helideck ------------------------------------------------------------------------------------

const Quarters: React.FC = () => {
  const [x0, x1] = LQ.x, [z0, z1] = LQ.z;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  const helideck = useMemo(() => {
    const segs: Seg[] = [], lamps: THREE.Matrix4[] = [];
    const [hx, hy, hz] = HELI.at;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + Math.PI / 8, p: V3 = [hx + Math.cos(a) * HELI.r * 0.92, hy - 0.4, hz + Math.sin(a) * HELI.r * 0.92];
      // supports: to the roof where it is over the roof, raking to the wall where it overhangs
      const roofX = Math.min(Math.max(p[0], x0 + 0.5), x1 - 0.5), roofZ = Math.min(Math.max(p[2], z0 + 0.5), z1 - 0.5);
      if (p[0] >= x0 + 0.5) segs.push([p, [roofX, LQ_ROOF, roofZ], 0.22]);
      else segs.push([p, [x0 + 0.1, LQ_ROOF - LQ.storey * 1.5, roofZ], 0.24]);
      for (let j = 0; j < 4; j++) { const b = a + ((j + 0.5) / 4) * (TAU / 8); lamps.push(new THREE.Matrix4().compose(new THREE.Vector3(hx + Math.cos(b) * (HELI.r + 0.05), hy + 0.32, hz + Math.sin(b) * (HELI.r + 0.05)), new THREE.Quaternion(), new THREE.Vector3(0.14, 0.14, 0.14))); }
    }
    // the deck's own grid of beams underneath
    for (const o of [-6, 0, 6]) { segs.push([[hx - 10, hy - 0.5, hz + o], [hx + 10, hy - 0.5, hz + o], 0.18], [[hx + o, hy - 0.5, hz - 10], [hx + o, hy - 0.5, hz + 10], 0.18]); }
    return { segs, lamps };
  }, [x0, x1, z0, z1]);
  const lqRails = useMemo(() => [
    ...railPath(rect(x0, x1, z0, z1), LQ_ROOF, true),
    ...Array.from({ length: LQ.storeys - 1 }, (_, k) => railPath([[x0, z1 + 1.3], [x1, z1 + 1.3]], MD + LQ.storey * (k + 1))).flat(),
  ], [x0, x1, z0, z1]);
  const st = useMemo(() => {
    // zig-zag flights up the east face, along z (local x of a group turned to +z)
    const out = { treads: [] as THREE.Matrix4[], segs: [] as Seg[] };
    for (let k = 0; k < LQ.storeys; k++) {
      const s = k % 2 ? stairs(5.4, MD + k * LQ.storey, -1.2, -5.4, LQ.storey) : stairs(0, MD + k * LQ.storey, -2.5, 5.4, LQ.storey);
      out.treads.push(...s.treads); out.segs.push(...s.segs);
    }
    return out;
  }, []);
  const mast = useMemo(() => lattice([x1 - 2, LQ_ROOF, z1 - 2], [0, 1, 0], 11, 1.4, 0.5, 3, 8, 0.08, 0.04), [x1, z1]);
  const [hx, hy, hz] = HELI.at;
  return (
    <group>
      {Array.from({ length: LQ.storeys }, (_, k) => (
        <mesh key={k} position={[cx, MD + LQ.storey * (k + 0.5), cz]} material={M.lq()} castShadow receiveShadow><BevelGeometry args={[w, LQ.storey - 0.02, d]} radius={0.08} /></mesh>
      ))}
      <mesh position={[cx, LQ_ROOF + 0.1, cz]} material={M.girder()} castShadow><BevelGeometry args={[w + 0.3, 0.2, d + 0.3]} radius={0.05} /></mesh>
      {/* escape walkways along the north face */}
      {Array.from({ length: LQ.storeys - 1 }, (_, k) => (
        <mesh key={k} position={[cx, MD + LQ.storey * (k + 1) - 0.05, z1 + 0.7]} material={M.grating()} castShadow receiveShadow><boxGeometry args={[w, 0.1, 1.3]} /></mesh>
      ))}
      {/* HVAC units on the roof */}
      {[[x0 + 4, z0 + 3], [x0 + 8, z0 + 3], [x1 - 3, z0 + 6]].map(([x, z], i) => (
        <mesh key={i} position={[x!, LQ_ROOF + 0.9, z!]} material={M.louvre()} castShadow><BevelGeometry args={[2.6, 1.6, 2.0]} radius={0.1} /></mesh>
      ))}
      <Tubes segs={lqRails} mat={M.rail()} lo />
      <group position={[x1 + 0.1, 0, z0 + 2]} rotation-y={-Math.PI / 2}>
        <Inst geo={G.box()} mat={M.grating()} m={st.treads} />
        <Tubes segs={st.segs} mat={M.rail()} lo />
        {Array.from({ length: LQ.storeys }, (_, k) => <mesh key={k} position={[k % 2 ? 6.1 : -0.7, MD + LQ.storey * (k + 1) - 0.05, -1.85]} material={M.grating()} castShadow><boxGeometry args={[1.4, 0.1, 2.7]} /></mesh>)}
      </group>
      {/* the radio mast with its dishes and whips */}
      <Tubes segs={[...mast.chords, ...mast.lace]} mat={M.markW()} lo />
      <mesh position={[x1 - 2, LQ_ROOF + 8, z1 - 1.3]} rotation-x={-0.2} material={M.markW()}><sphereGeometry args={[0.9, 20, 10, 0, TAU, 0, 1.1]} /></mesh>
      <mesh position={[x1 - 2, LQ_ROOF + 12.5, z1 - 2]} material={M.dark()}><cylinderGeometry args={[0.03, 0.05, 3, 6]} /></mesh>
      <mesh position={[x1 - 2, LQ_ROOF + 14, z1 - 2]} material={M.valve()}><sphereGeometry args={[0.15, 10, 8]} /></mesh>
      {/* the windsock on its pole by the helideck */}
      <group position={[x1 - 1, LQ_ROOF, z0 + 1]}>
        <mesh position={[0, 3, 0]} material={M.bare()}><cylinderGeometry args={[0.05, 0.07, 6, 8]} /></mesh>
        <mesh position={[0.9, 5.9, 0]} rotation-z={Math.PI / 2 + 0.18} material={M.sockOrange()}><cylinderGeometry args={[0.32, 0.16, 1.8, 16, 1, true]} /></mesh>
        <mesh position={[0.9, 5.9, 0]} rotation-z={Math.PI / 2 + 0.18} material={M.markW()}><cylinderGeometry args={[0.3, 0.25, 0.5, 16, 1, true]} /></mesh>
      </group>
      {/* the helideck: an octagon on its beams, a white edge line, the yellow circle, the H, the net and the lights */}
      <group>
        <Tubes segs={helideck.segs} mat={M.column()} />
        <mesh position={[hx, hy, hz]} rotation-y={Math.PI / 8} material={M.heli()} castShadow receiveShadow><cylinderGeometry args={[HELI.r, HELI.r, 0.5, 8]} /></mesh>
        <mesh position={[hx, hy - 0.25, hz]} rotation-y={Math.PI / 8} material={M.girder()}><cylinderGeometry args={[HELI.r + 0.08, HELI.r + 0.08, 0.3, 8, 1, true]} /></mesh>
        <group position={[hx, hy + 0.26, hz]} rotation-x={-Math.PI / 2}>
          <mesh rotation-z={Math.PI / 8} material={M.markW()}><ringGeometry args={[HELI.r - 0.75, HELI.r - 0.35, 8]} /></mesh>
          <mesh material={M.markY()} position={[0, 0, 0.005]}><ringGeometry args={[3.4, 4.3, 48]} /></mesh>
          {/* the H, its bars along the deck's x */}
          {[[-1.1, 0, 0.6, 3.6], [1.1, 0, 0.6, 3.6], [0, 0, 2.2, 0.6]].map(([x, y, sx, sy], i) => (
            <mesh key={i} position={[x!, y!, 0.01]} material={M.markW()}><planeGeometry args={[sx!, sy!]} /></mesh>
          ))}
        </group>
        <mesh position={[hx, hy + 0.05, hz]} rotation-y={Math.PI / 8} material={M.net()}><cylinderGeometry args={[HELI.r + 1.5, HELI.r, 0.25, 8, 1, true]} /></mesh>
        <Inst geo={G.sphere()} mat={M.lamp()} m={helideck.lamps} shadow={false} />
      </group>
    </group>
  );
};

// ---- lifeboats, cranes, flare -------------------------------------------------------------------------------------------

/** a totally enclosed orange lifeboat hanging in its davits from the main deck edge (boat along x, outboard is −z) */
const Lifeboat: React.FC<{ at: V3 }> = ({ at }) => {
  const caps = useMemo(() => new THREE.CapsuleGeometry(1, 2.6, 10, 28).rotateZ(Math.PI / 2), []);
  useLayoutEffect(() => () => caps.dispose(), [caps]);
  const [x, y, z] = at;
  const davit = useMemo(() => {
    const out: Seg[] = [], wires: Seg[] = [];
    for (const dx of [-3.2, 3.2]) {
      const foot: V3 = [x + dx, MD, DZ[0] + 1.2], knee: V3 = [x + dx, MD + 4.2, DZ[0] + 0.4], head: V3 = [x + dx, MD + 4.6, z];
      out.push([foot, knee, 0.24], [knee, head, 0.2], [[x + dx, MD, DZ[0] + 3], knee, 0.14]);
      wires.push([head, [x + dx * 0.85, y + 1.55, z], 0.03]);
    }
    out.push([[x - 3.2, MD + 4.2, DZ[0] + 0.4], [x + 3.2, MD + 4.2, DZ[0] + 0.4], 0.12]);
    return { out, wires };
  }, [x, y, z]);
  return (
    <group>
      <group position={at}>
        <mesh geometry={caps} scale={[1.85, 1.35, 1.5]} material={M.orange()} castShadow receiveShadow />
        <mesh geometry={caps} position={[0, -0.25, 0]} scale={[1.88, 0.1, 1.54]} material={M.dark()} />
        <mesh geometry={caps} position={[0, 0.95, 0]} scale={[1.2, 0.45, 0.95]} material={M.markW()} castShadow />
        {/* coxswain's dome, hatches, windows */}
        <mesh position={[2.6, 1.45, 0]} material={M.orange()} castShadow><sphereGeometry args={[0.65, 20, 10, 0, TAU, 0, Math.PI / 2]} /></mesh>
        {[0, Math.PI / 2].map((a) => (
          <mesh key={a} position={[2.6, 1.6, 0]} rotation-y={a} material={M.glass()}><boxGeometry args={[1.32, 0.22, 0.35]} /></mesh>
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <mesh key={i} position={[-3 + (i % 5) * 1.3, 0.55, (i < 5 ? 1 : -1) * 1.36]} material={M.glass()}><boxGeometry args={[0.5, 0.32, 0.12]} /></mesh>
        ))}
        <mesh position={[-1.6, 1.5, 0]} material={M.orange()}><BevelGeometry args={[1.2, 0.2, 0.9]} radius={0.05} /></mesh>
        {[-2.72, 2.72].map((dx) => <mesh key={dx} position={[dx, 1.5, 0]} material={M.dark()}><cylinderGeometry args={[0.08, 0.08, 0.5, 8]} /></mesh>)}
      </group>
      <Tubes segs={davit.out} mat={M.markW()} />
      <Tubes segs={davit.wires} mat={M.rope()} lo shadow={false} />
    </group>
  );
};

/** a pedestal crane: pedestal, slewing ring, machinery house, cab, A-frame, lattice boom, pendants, wire and hook block.
 * `slew` turns it about y (the boom along local +x), `luff` the boom's angle up, `hook` metres of wire below the tip */
export const Crane: React.FC<{ at: V3; slew: number; luff: number; hook: number; boom?: number }> = ({ at, slew, luff, hook, boom = 30 }) => {
  const d = useMemo(() => {
    const heel: V3 = [1.6, 8.8, 0], dir: V3 = [Math.cos(luff), Math.sin(luff), 0];
    const L = lattice(heel, dir, boom, 1.8, 0.7, 4, 14, 0.15, 0.06);
    const tip = add(heel, mul(dir, boom)), apex: V3 = [-1.6, 16, 0];
    const aframe: Seg[] = [[[-2.9, 10.3, -1.3], apex, 0.16], [[-2.9, 10.3, 1.3], apex, 0.16], [[0.4, 10.3, -1.3], apex, 0.14], [[0.4, 10.3, 1.3], apex, 0.14]];
    const wires: Seg[] = [[add(apex, [0, 0, -0.3]), add(tip, [0, 0.3, -0.3]), 0.04], [add(apex, [0, 0, 0.3]), add(tip, [0, 0.3, 0.3]), 0.04], [tip, add(tip, [0, -hook, 0]), 0.035]];
    return { L, tip, aframe, wires };
  }, [luff, boom, hook]);
  return (
    <group position={at} rotation-y={slew}>
      <mesh position={[0, 3.6, 0]} material={M.crane()} castShadow receiveShadow><cylinderGeometry args={[1.05, 1.3, 7.2, 32]} /></mesh>
      <mesh position={[0, 0.25, 0]} material={M.dark()} castShadow><cylinderGeometry args={[1.7, 1.8, 0.5, 32]} /></mesh>
      <mesh position={[0, 7.35, 0]} material={M.dark()} castShadow><cylinderGeometry args={[1.6, 1.6, 0.5, 32]} /></mesh>
      <mesh position={[-1.2, 8.9, 0]} material={M.crane()} castShadow receiveShadow><BevelGeometry args={[5.4, 2.8, 3.2]} radius={0.18} /></mesh>
      <mesh position={[-1.2, 10.35, 0]} material={M.louvre()} castShadow><BevelGeometry args={[4.6, 0.3, 2.8]} radius={0.06} /></mesh>
      {/* the cab with its glazing */}
      <group position={[1.3, 9.1, 2.15]}>
        <mesh material={M.crane()} castShadow><BevelGeometry args={[1.9, 2.3, 1.2]} radius={0.12} /></mesh>
        <mesh position={[0.6, 0.25, 0]} material={M.glass()}><boxGeometry args={[0.8, 1.3, 1.24]} /></mesh>
        <mesh position={[0, 0.25, 0.61]} material={M.glass()}><boxGeometry args={[1.6, 1.3, 0.04]} /></mesh>
      </group>
      <mesh position={[-3.2, 11.3, -1.0]} material={M.dark()}><cylinderGeometry args={[0.12, 0.12, 2.4, 10]} /></mesh>
      <Tubes segs={d.aframe} mat={M.crane()} />
      <Tubes segs={d.L.chords} mat={M.crane()} />
      <Tubes segs={d.L.lace} mat={M.crane()} lo />
      <Tubes segs={d.wires} mat={M.rope()} lo shadow={false} />
      <mesh position={d.tip} rotation-x={Math.PI / 2} material={M.dark()}><cylinderGeometry args={[0.55, 0.55, 0.5, 20]} /></mesh>
      <group position={add(d.tip, [0, -hook, 0])}>
        <mesh position={[0, -0.6, 0]} material={M.crane()} castShadow><BevelGeometry args={[0.9, 1.3, 0.55]} radius={0.1} /></mesh>
        <mesh position={[0, -1.7, 0]} rotation-y={Math.PI / 2} material={M.dark()}><torusGeometry args={[0.32, 0.09, 8, 16, Math.PI * 1.4]} /></mesh>
      </group>
    </group>
  );
};

/** the flame at the flare tip: layered tongues leaning downwind (+x), flickering with `t` seconds, and its glow */
export const Flame: React.FC<{ at: V3; t: number; size?: number }> = ({ at, t, size = 9 }) => {
  const cone = useMemo(() => new THREE.ConeGeometry(1, 1, 18, 4, true).translate(0, 0.5, 0), []);
  useLayoutEffect(() => () => cone.dispose(), [cone]);
  const layers: [string, number, number, number][] = [["#ff5a12", 0.42, 1, 0.5], ["#ff8c26", 0.62, 0.78, 0.36], ["#ffc35a", 0.8, 0.55, 0.24], ["#fff1c2", 0.9, 0.3, 0.14]];
  const glow = glowTexture();
  return (
    <group position={at}>
      {layers.map(([c, o, h, w], i) => {
        const fl = 1 + 0.12 * Math.sin(t * 9.3 + i * 1.7) + 0.07 * Math.sin(t * 15.1 + i * 2.9);
        const lean = 0.75 + 0.06 * Math.sin(t * 4.1 + i);
        return (
          <mesh key={i} geometry={cone} rotation-z={-lean} scale={[w * size * 0.5, h * size * fl, w * size * 0.5]} renderOrder={3}>
            <meshBasicMaterial color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        );
      })}
      {[0, 1, 2, 3, 4].map((k) => {
        const a = (k / 5) * TAU + t * 0.7, fl = 0.6 + 0.4 * Math.abs(Math.sin(t * 7.7 + k * 2.3));
        return (
          <mesh key={k} geometry={cone} position={[Math.cos(a) * 0.5, 0.3, Math.sin(a) * 0.5]} rotation-z={-0.8 - 0.15 * Math.sin(t * 5 + k)} rotation-x={0.25 * Math.sin(a)} scale={[size * 0.12, size * 0.55 * fl, size * 0.12]} renderOrder={3}>
            <meshBasicMaterial color="#ff9a30" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        );
      })}
      <sprite position={[size * 0.3, size * 0.25, 0]} scale={[size * 1.8, size * 1.8, 1]} renderOrder={4}>
        <spriteMaterial map={glow} color="#ff9b40" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      {/* a thin haze of smoke trailing downwind */}
      {[0, 1, 2].map((k) => (
        <sprite key={k} position={[size * (0.9 + k * 0.55), size * (0.75 + k * 0.25), 0]} scale={[size * (0.8 + k * 0.5), size * (0.6 + k * 0.4), 1]}>
          <spriteMaterial map={glow} color="#5c5852" transparent opacity={0.22 - k * 0.05} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
};

const FlareBoom: React.FC<{ t: number }> = ({ t }) => {
  const d = useMemo(() => {
    const L = lattice(FLARE_BASE, FLARE_DIR, FLARE_LEN, 3.0, 1.3, 3, 16, 0.2, 0.09);
    const pipe: Seg[] = [[add(FLARE_BASE, [-6, -1, 0]), FLARE_BASE, 0.32], [FLARE_BASE, FLARE_TIP, 0.32]];
    // a catwalk along the boom's bottom face with a rail
    return { L, pipe };
  }, []);
  return (
    <group>
      <Tubes segs={d.L.chords} mat={M.girder()} />
      <Tubes segs={d.L.lace} mat={M.girder()} lo />
      <Tubes segs={d.pipe} mat={M.pipeGrey()} />
      {/* the flare tip: a red and white tip with its wind shield and the pilot line */}
      <group position={FLARE_TIP}>
        <mesh position={[0, 1.2, 0]} material={M.valve()} castShadow><cylinderGeometry args={[0.45, 0.4, 2.4, 20]} /></mesh>
        <mesh position={[0, 2.2, 0]} material={M.dark()} castShadow><cylinderGeometry args={[0.85, 0.7, 1.1, 24, 1, true]} /></mesh>
        <mesh position={[0, 0.4, 0]} material={M.markW()}><cylinderGeometry args={[0.47, 0.47, 0.6, 20]} /></mesh>
        <mesh position={[0.7, 1.2, 0.4]} material={M.pipeGrey()}><cylinderGeometry args={[0.07, 0.07, 2.4, 8]} /></mesh>
      </group>
      <Flame at={add(FLARE_TIP, [0, 2.6, 0])} t={t} size={9} />
      {/* the boom's foot: a heavy bracket on the deck edge */}
      <mesh position={add(FLARE_BASE, [-0.6, -0.8, 0])} material={M.girder()} castShadow><BevelGeometry args={[2.2, 2.0, 4.2]} radius={0.15} /></mesh>
    </group>
  );
};

// ---- the topsides ---------------------------------------------------------------------------------------------------------

export const Topsides: React.FC<{ t: number; slew?: [number, number] }> = ({ t, slew = [1.9, -1.3] }) => {
  const st = useMemo(() => {
    const a = stairs(0, CD, 15.6, 8.5, MD - CD), b = stairs(4, CD, -15.6, 8.5, MD - CD);
    return { treads: [...a.treads, ...b.treads], segs: [...a.segs, ...b.segs] };
  }, []);
  const deckPipes = useMemo((): Seg[] => [
    // risers' pipework on the cellar deck to the pig launchers, and lines up to the main deck
    [[10, CD + 2.5, 8.8], [15, CD + 2.5, 8.8], 0.3], [[15, CD + 2.5, 8.8], [15, MD - 1.4, 8.8], 0.3],
    [[-8, CD + 1.6, -6], [-8, MD - 1.4, -6], 0.22], [[8, CD + 1.6, 4], [8, MD - 1.4, 4], 0.2],
    // the wellbay's production header along the trees
    [[-4.5, CD + 2.4, 4.6], [5, CD + 2.4, 4.6], 0.24], [[-4.5, CD + 2.4, -0.2], [5, CD + 2.4, -0.2], 0.24],
    [[5, CD + 2.4, -0.2], [5, CD + 2.4, 4.6], 0.24], [[5, CD + 2.4, 2.2], [9, CD + 2.4, 2.2], 0.28], [[9, CD + 2.4, 2.2], [9, MD - 1.4, 2.2], 0.28],
  ], []);
  return (
    <group>
      <Decks />
      {/* cellar deck: the wellbay */}
      {CONDUCTORS.map(([x, z], i) => <XmasTree key={i} at={[x, CD, z]} wing={z < 0 ? Math.PI : 0} />)}
      <mesh position={[0, CD + 0.05, 0]} material={M.markY()}><boxGeometry args={[10.4, 0.04, 7.6]} /></mesh>
      <mesh position={[0, CD + 0.07, 0]} material={M.deck()}><boxGeometry args={[9.8, 0.04, 7.0]} /></mesh>
      {/* pig launchers where the risers come in, pumps and a tank */}
      {[0, 1].map((k) => (
        <group key={k} position={[11.5, CD + 1.2, 10.6 + k * 2.2]}>
          <mesh rotation-z={Math.PI / 2} material={M.pipeGrey()} castShadow><cylinderGeometry args={[0.35, 0.35, 5, 16]} /></mesh>
          <mesh position={[2.6, 0, 0]} rotation-z={Math.PI / 2} material={M.dark()} castShadow><cylinderGeometry args={[0.55, 0.55, 0.4, 20]} /></mesh>
          <mesh position={[-1.4, 0.6, 0]} material={M.valve()} castShadow><BevelGeometry args={[0.6, 0.6, 0.6]} radius={0.05} /></mesh>
          {[-1.8, 1.8].map((s) => <mesh key={s} position={[s, -0.75, 0]} material={M.girder()}><boxGeometry args={[0.3, 0.9, 0.8]} /></mesh>)}
        </group>
      ))}
      {[[-15, 12], [-15, -12], [-20, 12]].map(([x, z], i) => (
        <group key={i} position={[x!, CD, z!]}>
          <mesh position={[0, 0.2, 0]} material={M.girder()} castShadow><BevelGeometry args={[4.2, 0.4, 1.6]} radius={0.05} /></mesh>
          <mesh position={[-0.9, 1.1, 0]} rotation-z={Math.PI / 2} material={M.pipeBlue()} castShadow><cylinderGeometry args={[0.55, 0.55, 1.9, 20]} /></mesh>
          <mesh position={[1.0, 1.0, 0]} material={M.pipeBlue()} castShadow><cylinderGeometry args={[0.6, 0.6, 1.1, 20]} /></mesh>
          <mesh position={[1.0, 1.9, 0]} material={M.pipeGrey()}><cylinderGeometry args={[0.15, 0.15, 0.8, 10]} /></mesh>
        </group>
      ))}
      <HVessel at={[16, CD + 2, -11.5]} len={8} r={1.5} mat={M.vesselGreen()} nozzles={2} />
      <Tubes segs={deckPipes} mat={M.pipeYellow()} />
      {/* main deck: separators, scrubber, knock-out drum, rack, compressor */}
      <HVessel at={[1, MD + 2.5, -10]} len={12} r={1.6} />
      <HVessel at={[1, MD + 2.2, -4.6]} len={10} r={1.3} />
      <group position={[11.5, MD, -13.5]}>
        <mesh position={[0, 4.6, 0]} geometry={G.vessel(7, 1.15)} material={M.vessel()} castShadow receiveShadow />
        <mesh position={[0, 0.5, 0]} material={M.girder()} castShadow><cylinderGeometry args={[1.25, 1.35, 1, 24]} /></mesh>
        <mesh position={[0, 9.2, 0]} material={M.pipeGrey()}><cylinderGeometry args={[0.2, 0.2, 1.2, 12]} /></mesh>
        <mesh position={[0, 6, 1.45]} material={M.grating()}><boxGeometry args={[2.4, 0.08, 0.8]} /></mesh>
      </group>
      <HVessel at={[17, MD + 2.2, -11]} len={7} r={1.4} mat={M.vesselGreen()} nozzles={2} />
      <PipeRack x0={-12} x1={24} z={2} />
      <Compressor at={[11, MD, 9.5]} size={[13, 5.5, 6.5]} />
      <Quarters />
      <Inst geo={G.box()} mat={M.grating()} m={st.treads} />
      <Tubes segs={st.segs} mat={M.rail()} lo />
      {/* life-raft canisters in their cradle on the north edge */}
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={i} position={[-20 + i * 1.3, MD + 1.6, DZ[1] - 0.7]} rotation-z={Math.PI / 2} material={M.markW()} castShadow><cylinderGeometry args={[0.5, 0.5, 1.2, 16]} /></mesh>
      ))}
      {MH.lifeboats.map((p, i) => <Lifeboat key={i} at={p} />)}
      <Crane at={[-8, MD, -14.2]} slew={slew[0]} luff={0.72} hook={10} />
      <Crane at={[21.5, MD, 14.2]} slew={slew[1]} luff={0.62} hook={14} boom={26} />
      <FlareBoom t={t} />
    </group>
  );
};

// ---- the sea -------------------------------------------------------------------------------------------------------------

const WAVE = (w: number) => ({ amp: 0.55 + 1.7 * w, scale: 26 + 14 * w, foam: 0.12 + 0.18 * w, flow: [2.2 + 2 * w, 0.5] as [number, number] });

/** where the breaking crest is along x at `t` (undefined: no crest) */
export function crestX(t: number, breakAt?: number): number | undefined {
  if (breakAt === undefined) return undefined;
  const x = MH.crest.from + MH.crest.speed * (t - breakAt);
  return x > MH.crest.from - 1 && x < 70 ? x : undefined;
}

const cutPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), SEA_CUT_Z);
/** a big breaking wave crest running along +x: a heightfield hump with a steep, white, curling face */
const Breaker: React.FC<{ x: number; h: number; sink: number }> = ({ x, h, sink }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(56, 320, 100, 140).rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute, n = p.count, col = new Float32Array(n * 3);
    const back = new THREE.Color("#2c403c"), thin = new THREE.Color("#4d685e"), white = new THREE.Color("#d9e1dc"), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const s = p.getX(i) - 14, z = p.getZ(i);
      const env = smooth(160, 120, Math.abs(z)) * (0.78 + 0.22 * Math.sin(z * 0.06 + 1.3)) * (0.9 + 0.1 * Math.sin(z * 0.23));
      const prof = s < 0 ? Math.exp(-((s / 15) ** 2)) : Math.max(0, 1 - (s / 3.4) ** 1.4);
      const u = prof * env;
      const hash = Math.abs(Math.sin(i * 12.9898 + z * 0.7) * 43758.5453) % 1;
      // the lip leans forward over the face
      p.setX(i, p.getX(i) + 1.4 * u ** 5 * (s > -3 ? 1 : 0));
      p.setY(i, u);
      // foam only on the toppling lip and in streaks down the face, the rest green water lit through the thin top
      const streak = 0.5 + 0.5 * Math.sin(z * 1.7 + Math.sin(z * 0.37) * 3);
      const foam = smooth(0.72, 0.95, u) * smooth(-2.5, 0, s) + (s > 0.3 ? smooth(0.35, 0.8, u) * streak * 0.7 : 0);
      c.copy(back).lerp(thin, smooth(0.25, 0.9, u) * 0.9).lerp(white, clamp01(foam * (0.6 + 0.5 * hash)));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  useLayoutEffect(() => () => geo.dispose(), [geo]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0, transparent: true, opacity: 0.82, side: THREE.DoubleSide, clippingPlanes: [cutPlane], envMapIntensity: 1.2 }), []);
  return <mesh geometry={geo} material={mat} position={[x - 14, -sink, 0]} scale={[1, h + sink, 1]} receiveShadow />;
};

/** the water box seen when the near sea is cut away: dark walls and seabed behind the legs, a faint cut face */
const UnderWater: React.FC<{ cut: number }> = ({ cut }) => {
  const box = useMemo(() => {
    const g = new THREE.BoxGeometry(360, DEPTH, 360 + SEA_CUT_Z, 1, 24, 1);
    g.translate(0, -DEPTH / 2, (SEA_CUT_Z - 360) / 2);
    const p = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(p.count * 3), top = new THREE.Color("#2c7279"), deep = new THREE.Color("#041821"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { c.copy(top).lerp(deep, smooth(0, DEPTH, -p.getY(i))); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  useLayoutEffect(() => () => box.dispose(), [box]);
  return (
    <group>
      <mesh geometry={box} renderOrder={-1}>
        <meshBasicMaterial vertexColors side={THREE.BackSide} transparent={cut < 0.99} opacity={cut} depthWrite={cut > 0.99} fog={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, -DEPTH + 0.05, (SEA_CUT_Z - 180) / 2]} rotation-x={-Math.PI / 2} material={M.seabed()} receiveShadow>
        <planeGeometry args={[360, 180 + SEA_CUT_Z]} />
      </mesh>
      <mesh position={[0, -DEPTH / 2, SEA_CUT_Z]} renderOrder={5}>
        <planeGeometry args={[360, DEPTH]} />
        <meshBasicMaterial color="#3a8a92" transparent opacity={0.1 * cut} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.25, SEA_CUT_Z]} renderOrder={5}>
        <boxGeometry args={[360, 0.5, 0.15]} />
        <meshBasicMaterial color="#d8ecea" transparent opacity={0.6 * cut} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** The sea round the platform: `t` seconds, `wave` 0..1 swell (calm to monsoon), `breakAt` the second a breaking crest
 * starts at x = −50 and runs through the frame, `cutSea` 0..1 cuts the water in front of z = MH.cutZ away, `crest` the
 * crest's height in metres (default from `wave`). */
export const OffshoreSea: React.FC<{ t: number; wave?: number; breakAt?: number; cutSea?: number; size?: number; crest?: number }> = ({ t, wave = 0.6, breakAt, cutSea = 0, size = 1100, crest }) => {
  const W = WAVE(wave);
  const foamAt = useMemo((): [number, number, number][] => [4, 5, 6, 7, 0, 3].map((i) => { const p = legAt(i, 0); return [p[0], p[2], 2.2 + 1.6 * wave]; }), [wave]);
  const cut = clamp01(cutSea);
  cutPlane.constant = SEA_CUT_Z + (cut > 0.01 ? 0 : 5000);
  MARINE.uMarFog.value = 1;
  const cx = crestX(t, breakAt);
  // `crest` (metres) overrides the breaking crest's height (a monsoon storm wave), else it follows the swell
  const crestH = crest ?? 1.6 + 2.6 * wave;
  const sea = { t, flow: W.flow, wave: W.amp, scale: W.scale, deep: "#22403d", shallow: "#52766a", foam: W.foam, murk: 0.28, foamAt };
  const half = size / 2;
  // spray off the legs: a small burst every few seconds on each, and a big one as the crest passes
  const spots = useMemo(() => [...Array.from({ length: 8 }, (_, i) => legAt(i, 0)), add(MH.boatLanding, [0, -1, 0]), add(MH.risers, [0, 0, 3.7])], []);
  const smallLife = burstSeconds(2.2), bigSize = 4 + 6 * wave, bigLife = burstSeconds(bigSize);
  return (
    <group>
      {cut <= 0.001 ? (
        <RiverSurface size={[size, size]} at={[0, 0, 0]} {...sea} segments={[200, 200]} opacity={0.88} />
      ) : (
        <>
          <RiverSurface size={[size, half + SEA_CUT_Z]} at={[0, 0, (SEA_CUT_Z - half) / 2]} {...sea} segments={[200, 110]} opacity={0.88} />
          {cut < 0.99 && <RiverSurface size={[size, half - SEA_CUT_Z]} at={[0, 0, (SEA_CUT_Z + half) / 2]} {...sea} segments={[200, 90]} opacity={0.88 * (1 - cut)} />}
          <UnderWater cut={cut} />
        </>
      )}
      {cx !== undefined && <Breaker x={cx} h={crestH} sink={W.amp + 0.6} />}
      {spots.map((p, i) => {
        if (cut > 0.5 && p[2] > SEA_CUT_Z) return null;
        const period = 5.5 + (i % 3) * 0.9, age = (((t + i * 1.37) % period) + period) % period;
        const big = cx === undefined ? -1 : (cx - p[0]) / MH.crest.speed;
        return (
          <group key={i}>
            {age < smallLife && <WaterBurst at={[p[0] - 0.8, 0.2, p[2]]} t={age} size={1.6 + 1.6 * wave} dir={[0.5, 1, 0]} seed={i + 1} count={140} mist={0} murk={0.15} />}
            {big >= 0 && big < bigLife && <WaterBurst at={[p[0] - 0.6, crestH * 0.4, p[2]]} t={big} size={bigSize} dir={[0.9, 1, 0]} seed={40 + i} count={320} mist={0.05} murk={0.15} />}
          </group>
        );
      })}
    </group>
  );
};

// ---- all of it -----------------------------------------------------------------------------------------------------------

export type MumbaiHighProps = {
  /** seconds (waves, flame, spray) */
  t: number;
  /** 0..1 swell height: 0 a calm day, 1 the monsoon */
  wave?: number;
  /** the second a breaking crest starts at x = −50 (it runs +x at MH.crest.speed); none if left out */
  breakAt?: number;
  /** 0..1: cut the near water away to show the legs down to the seabed */
  cutSea?: number;
  /** draw the sea (false: the structure alone) */
  sea?: boolean;
  /** the two cranes' slew angles */
  slew?: [number, number];
};

export const MumbaiHigh: React.FC<MumbaiHighProps> = ({ t, wave = 0.6, breakAt, cutSea = 0, sea = true, slew }) => (
  <group>
    <Jacket />
    <Topsides t={t} slew={slew} />
    {sea && <OffshoreSea t={t} wave={wave} breakAt={breakAt} cutSea={cutSea} />}
  </group>
);

export default MumbaiHigh;
