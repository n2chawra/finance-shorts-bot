// The Kedarnath temple (first made for v-20261226-72), in metres, modelled from the Wikipedia article and Commons
// photographs: a grey stone shrine of large, evenly cut slabs standing on a raised rectangular platform at the head
// of the Mandakini valley. From the back (-x, where the 2013 flood came from and Bhim Shila lodged) to the front (+x):
// the square sanctum (garbhagriha) with walls about 3.6 m thick of large, evenly cut slabs laid in courses, carrying
// the broad, squat tiered shikhara (stepped plan, corner amalakas on every tier) that ends in a ribbed amalaka, a lotus
// lid and the gilded canopy (chhatra) on four posts with its bells and the kalash on top, a saffron flag beside it;
// the mandapa (assembly hall) in front with its stepped pyramidal roof and the big triangular stone gable over the
// entrance with its coping, a band of carved figures in niches and a round window; the
// entrance porch with its carved wooden door in a brass frame, marigold garlands; the open canopy on four stone
// pillars in front, timber beams under a copper-sheathed roof, a row of small bells and the big bronze bell on its
// chain; wide stone steps down to the courtyard paving; the stone Nandi on its pedestal facing the door.
// Grey granite with rain streaks, lichen and a dark damp foot; `wet` for the flood night, `snow` for winter.
// Pure functions of their props and the frame (no clocks, no Math.random; seeded random only); no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random, useCurrentFrame } from "remotion";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { bevelBoxGeometry, bevelExtrude } from "../Bevel";

const TAU = Math.PI * 2;
type P2 = [number, number];
const rnd = (s: string, i: number) => random(`ked${s}:${i}`);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- the temple's numbers (metres; courtyard y = 0; axis along x, the door at +x, the back wall at -x) -------------

const PH = 1.8; // the platform (6 ft)
const PL = { x0: -17.5, x1: 17, z: 10 };
const CH = 0.72; // one slab course
const WT = 3.6; // sanctum wall thickness (12 ft)
const G = { x0: -15, x1: -3, z: 6, h: 0.5 + CH * 9 }; // the sanctum, outer faces
const MD = { x0: -3, x1: 9.5, z: 6.6, h: 0.5 + CH * 8 }; // the mandapa
const PO = { x0: 9.5, x1: 12.6, z: 3.4, h: 0.5 + CH * 6 }; // the entrance porch
const DOOR = { w: 2.3, h: 3.5 };
const CAN = { x0: 12.6, x1: 16.2, z: 3.1, h: 3.9 }; // the open canopy on four pillars
const STEP = { n: 6, rise: PH / 6, tread: 0.62, z: 4.6 };
const G_TOP = PH + G.h, CORN = 0.9;
const SH = { y0: G_TOP + CORN, y1: 20.2, w0: 6.35, w1: 3.0, tiers: 7 };
const AMR = SH.w1 * 0.82; // the crowning amalaka's radius
const GCX = (G.x0 + G.x1) / 2, MCX = (MD.x0 + MD.x1) / 2;
const NANDI_X = 24;

/** where the lit slab is: course 4 of the near (+z) face, behind the middle niche's left */
const LIT = { course: 4, s: 3.4 };

/** the temple's dimensions for the beats (metres; scale the whole temple, e.g. by 0.25, to fit the daylight stage).
 * The door faces +x; the near side wall that `see` opens is the sanctum's +z face. */
export const KT = {
  platformH: PH,
  platform: { x0: PL.x0, x1: PL.x1, z: PL.z },
  /** the sanctum's back wall: the face the flood and Bhim Shila struck */
  backX: G.x0,
  backWall: { x: G.x0, z0: -G.z, z1: G.z, y0: PH, y1: G_TOP },
  /** the sanctum's outer width (z) and the mandapa's */
  width: 2 * G.z,
  hallWidth: 2 * MD.z,
  length: PL.x1 - PL.x0,
  wallThick: WT,
  course: CH,
  sanctum: { x0: G.x0, x1: G.x1, z: G.z, top: G_TOP },
  hall: { x0: MD.x0, x1: MD.x1, z: MD.z, top: PH + MD.h },
  doorX: PO.x1,
  stepsTo: PL.x1 + STEP.n * STEP.tread,
  nandiX: NANDI_X,
  /** the gilded kalash's tip */
  height: SH.y1 + 7.05,
  /** the middle of the glowing slab's outer face (`lit`) */
  get litAt(): V3 { const p = new THREE.Vector3().setFromMatrixPosition(lists().litM!); return [p.x, p.y, G.z]; },
};

// ---- textures -------------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}
function blobs(g: CanvasRenderingContext2D, seed: string, n: number, cols: string[], r0: number, r1: number, a: number, W = 512, Hh = 512) {
  for (let i = 0; i < n; i++) {
    const x = rnd(seed + "x", i) * W, y = rnd(seed + "y", i) * Hh, r = r0 + rnd(seed + "r", i) * (r1 - r0);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, cols[Math.floor(rnd(seed + "c", i) * cols.length)]!); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = a; g.fillStyle = gr;
    for (const dx of [-W, 0, W]) for (const dy of [-Hh, 0, Hh]) g.fillRect(x - r + dx, y - r + dy, 2 * r, 2 * r);
  }
  g.globalAlpha = 1;
}
function grain(g: CanvasRenderingContext2D, seed: string, n: number, cols: string[], s0: number, s1: number, W = 512, Hh = 512) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(rnd(seed + "c", i) * cols.length)]!;
    const s = s0 + rnd(seed + "s", i) * (s1 - s0);
    g.fillRect(rnd(seed + "x", i) * W, rnd(seed + "y", i) * Hh, s, s);
  }
}
function streaks(g: CanvasRenderingContext2D, seed: string, n: number, a: number, W = 512, Hh = 512) {
  for (let i = 0; i < n; i++) {
    const x = rnd(seed + "x", i) * W, y = rnd(seed + "y", i) * Hh, l = 50 + rnd(seed + "l", i) * 220;
    const gr = g.createLinearGradient(0, y, 0, y + l);
    gr.addColorStop(0, `rgba(30,30,28,${a * (0.4 + rnd(seed + "a", i) * 0.6)})`); gr.addColorStop(1, "rgba(30,30,28,0)");
    g.fillStyle = gr;
    const w = 2 + rnd(seed + "w", i) * 10;
    for (const dy of [-Hh, 0]) { g.fillRect(x, y + dy, w, l); if (x + w > W) g.fillRect(x - W, y + dy, w, l); }
  }
}
/** grey Himalayan granite: salt-and-pepper grain, cloudy tones, a few lichen spots, rain streaks (tile 2.4 m) */
function graniteTex() {
  return canvasTex("ked-granite", 512, 512, (g) => {
    g.fillStyle = "#8d8a84"; g.fillRect(0, 0, 512, 512);
    blobs(g, "gm", 120, ["#77746f", "#a19d95", "#6c6964", "#96928a", "#857f76"], 20, 100, 0.3);
    grain(g, "gd", 14000, ["rgba(20,20,22,0.45)", "rgba(40,38,36,0.35)", "rgba(240,238,232,0.4)", "rgba(180,170,160,0.3)"], 0.8, 2.2);
    grain(g, "gb", 900, ["rgba(15,15,18,0.6)"], 1.5, 3.5); // biotite flecks
    streaks(g, "gs", 34, 0.32);
    blobs(g, "gl", 26, ["rgba(170,168,110,1)", "rgba(130,140,90,1)", "rgba(200,196,160,1)"], 3, 12, 0.35);
  });
}
/** coursed slab masonry (tile 4.32 m: six 0.72 m courses of slabs 1-2 m long), for the sweeps (shikhara, roofs) */
function coursesTex() {
  return canvasTex("ked-courses", 512, 512, (g) => {
    g.fillStyle = "#8a8781"; g.fillRect(0, 0, 512, 512);
    const rowH = 512 / 6;
    for (let r = 0; r < 6; r++) {
      let x = -rnd("co", r) * 120;
      let k = 0;
      while (x < 512) {
        const len = 118 + rnd("cl", r * 50 + k) * 118;
        const t = rnd("ct", r * 50 + k);
        const l = 120 + Math.floor(t * 34), wt = rnd("cw", r * 50 + k) > 0.5 ? 4 : -3;
        g.fillStyle = `rgb(${l + wt},${l + 1},${l - wt - 2})`;
        for (const dx of [0, -512, 512]) g.fillRect(x + dx, r * rowH, len, rowH);
        x += len; k++;
      }
    }
    blobs(g, "cm", 90, ["#6f6c67", "#a39f97", "#7b766f"], 20, 80, 0.25);
    grain(g, "cd", 12000, ["rgba(20,20,22,0.4)", "rgba(240,238,232,0.35)", "rgba(60,58,55,0.3)"], 0.8, 2);
    // joints: a dark mortar line and a lit lip under it
    for (let r = 0; r < 6; r++) {
      g.fillStyle = "rgba(38,36,34,0.95)"; g.fillRect(0, r * rowH, 512, 3);
      g.fillStyle = "rgba(230,226,215,0.25)"; g.fillRect(0, r * rowH + 3, 512, 2);
      let x = -rnd("co", r) * 120, k = 0;
      while (x < 512) {
        const len = 118 + rnd("cl", r * 50 + k) * 118;
        g.fillStyle = "rgba(38,36,34,0.9)";
        for (const dx of [0, -512, 512]) g.fillRect(x + dx, r * rowH, 3, rowH);
        x += len; k++;
      }
    }
    streaks(g, "cs", 46, 0.38);
    blobs(g, "cl", 30, ["rgba(170,168,110,1)", "rgba(120,130,84,1)"], 3, 10, 0.3);
  });
}
/** big worn flagstones (tile 6 m) */
function pavingTex() {
  return canvasTex("ked-paving", 512, 512, (g) => {
    g.fillStyle = "#5e5b56"; g.fillRect(0, 0, 512, 512);
    const rows = 5;
    for (let r = 0; r < rows; r++) {
      let x = -rnd("po", r) * 90, k = 0;
      const y0 = (r * 512) / rows;
      while (x < 512) {
        const len = 70 + rnd("pl", r * 40 + k) * 90, l = 118 + Math.floor(rnd("pt", r * 40 + k) * 22);
        g.fillStyle = `rgb(${l},${l - 1},${l - 4})`;
        for (const dx of [0, -512, 512]) g.fillRect(x + dx + 2, y0 + 2, len - 4, 512 / rows - 4);
        x += len; k++;
      }
    }
    blobs(g, "pm", 80, ["#6b6863", "#8e8a82", "#5e5b57"], 20, 90, 0.18);
    grain(g, "pd", 10000, ["rgba(20,20,22,0.4)", "rgba(230,228,220,0.3)"], 0.8, 2);
    blobs(g, "pw", 14, ["rgba(40,40,38,1)"], 30, 80, 0.12); // worn damp patches
  });
}
/** dark deodar planks with grain and three carved panels a leaf */
function woodTex() {
  return canvasTex("ked-wood", 256, 512, (g) => {
    g.fillStyle = "#4a2e1c"; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 260; i++) {
      const x = rnd("wx", i) * 256;
      g.strokeStyle = rnd("wc", i) > 0.5 ? "rgba(25,14,8,0.5)" : "rgba(120,80,50,0.35)";
      g.lineWidth = 0.6 + rnd("ww", i) * 1.6;
      g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y * 0.02 + i) * 3, y);
      g.stroke();
    }
    for (let p = 0; p < 3; p++) {
      const y = 24 + p * 162;
      g.strokeStyle = "rgba(20,10,5,0.85)"; g.lineWidth = 6; g.strokeRect(26, y, 204, 140);
      g.strokeStyle = "rgba(150,105,65,0.5)"; g.lineWidth = 2; g.strokeRect(34, y + 8, 188, 124);
      g.fillStyle = "rgba(20,10,5,0.5)"; g.beginPath(); g.arc(128, y + 70, 34, 0, TAU); g.fill();
      g.strokeStyle = "rgba(150,105,65,0.45)"; for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; g.beginPath(); g.moveTo(128, y + 70); g.lineTo(128 + Math.cos(a) * 30, y + 70 + Math.sin(a) * 30); g.stroke(); }
    }
  });
}
/** saffron cloth with a darker border and an Om-like white mark left out (no letters): plain sun disc */
function flagTex() {
  return canvasTex("ked-flag", 256, 128, (g) => {
    g.fillStyle = "#f08a1c"; g.fillRect(0, 0, 256, 128);
    blobs(g, "fl", 30, ["#d8701a", "#ff9e3a"], 10, 40, 0.4, 256, 128);
    g.fillStyle = "#c45d12"; g.fillRect(0, 0, 256, 8); g.fillRect(0, 120, 256, 8);
    g.fillStyle = "rgba(255,240,200,0.9)"; g.beginPath(); g.arc(70, 64, 18, 0, TAU); g.fill();
  });
}

// ---- materials ------------------------------------------------------------------------------------------------------

type U = { wet: { value: number }; snow: { value: number }; inv: { value: THREE.Matrix4 } };

/** smooth 3D value noise for the stone shader (lichen, snow patches) */
const NOISE = `
float kHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float kNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(kHash(i), kHash(i + vec3(1, 0, 0)), f.x), mix(kHash(i + vec3(0, 1, 0)), kHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(kHash(i + vec3(0, 0, 1)), kHash(i + vec3(1, 0, 1)), f.x), mix(kHash(i + vec3(0, 1, 1)), kHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
`;
/** stone that samples its texture in temple metres (triplanar), so slabs never repeat; darkens and glazes when
 * `wet`, takes snow on every upward face when `snow`; a damp, lichened foot near the ground */
function stoneMat(u: U, map: THREE.Texture, tile: number, color = "#ffffff", rough = 0.9, opts: { foot?: boolean; key?: string } = {}) {
  const m = new THREE.MeshStandardMaterial({ map, color, roughness: rough });
  const tileU = { value: tile };
  const foot = opts.foot === false ? 0 : 1;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uWet: u.wet, uSnow: u.snow, uInv: u.inv, uTile: tileU });
    s.vertexShader = "varying vec3 vTP;\nuniform mat4 uInv;\n" + s.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
  vec4 kp = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  kp = instanceMatrix * kp;
  #endif
  vTP = (uInv * modelMatrix * kp).xyz;`);
    s.fragmentShader = "varying vec3 vTP;\nuniform mat4 uInv;\nuniform float uWet;\nuniform float uSnow;\nuniform float uTile;\n" + NOISE + s.fragmentShader
      .replace("#include <map_fragment>", `
  vec3 kwn = normalize(mat3(uInv) * (vec4(normalize(vNormal), 0.0) * viewMatrix).xyz);
  vec3 kw = pow(abs(kwn), vec3(4.0)); kw /= (kw.x + kw.y + kw.z);
  vec4 ktx = texture2D(map, vTP.zy / uTile) * kw.x + texture2D(map, vTP.xz / uTile) * kw.y + texture2D(map, vTP.xy / uTile) * kw.z;
  diffuseColor *= ktx;
  // rain streaks running down the walls in columns, lichen on some slabs
  float kh = kw.x > kw.z ? vTP.z : vTP.x;
  float kc = fract(sin(floor(kh * 2.6) * 127.1 + 3.7) * 43758.5453);
  float kfr = fract(kh * 2.6);
  float kstr = step(0.7, kc) * smoothstep(0.0, 0.25, kfr) * smoothstep(1.0, 0.6, kfr) * (0.55 + 0.45 * sin(vTP.y * 0.8 + kc * 30.0)) * (1.0 - kw.y);
  diffuseColor.rgb *= 1.0 - 0.32 * kstr;
  float kli = kNoise(vTP * 1.3) * 0.65 + kNoise(vTP * 5.1 + 7.0) * 0.35;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.6, 0.42), smoothstep(0.74, 0.84, kli) * 0.35);
  float kfoot = ${foot.toFixed(1)} * (1.0 - smoothstep(0.0, 1.3, vTP.y - (vTP.x > ${(PL.x0 - 0.5).toFixed(2)} && vTP.x < ${(PL.x1 + 0.5).toFixed(2)} && abs(vTP.z) < ${(PL.z + 0.5).toFixed(2)} ? ${PH.toFixed(2)} : 0.0)));
  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.66, 0.55), kfoot * 0.8);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  vec3 kn = normalize(mat3(uInv) * (vec4(normal, 0.0) * viewMatrix).xyz);
  float kup = smoothstep(0.45, 0.85, kn.y);
  float kno = kNoise(vTP * 1.1) * 0.6 + kNoise(vTP * 4.3 + 3.0) * 0.4;
  float ksn = smoothstep(1.0 - uSnow * 1.3, 1.08 - uSnow * 1.3, kno) * kup;
  diffuseColor.rgb *= mix(1.0, 0.48, uWet);
  roughnessFactor = mix(roughnessFactor, roughnessFactor * 0.28, uWet);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.97), ksn);
  roughnessFactor = mix(roughnessFactor, 0.7, ksn);`);
  };
  m.customProgramCacheKey = () => `ked-stone-${foot}`;
  return finish(m, "concrete");
}

function makeMats(u: U) {
  const gran = graniteTex(), cour = coursesTex();
  const glow = (m: THREE.MeshStandardMaterial) => { m.emissive = new THREE.Color("#ff9a3c"); m.emissiveIntensity = 0; return m; };
  const fade = (m: THREE.MeshStandardMaterial) => { m.transparent = true; return m; };
  const gold = finish(new THREE.MeshPhysicalMaterial({ color: "#d9a640", metalness: 1, roughness: 0.26, clearcoat: 0.3 }), "metal");
  const brass = finish(new THREE.MeshPhysicalMaterial({ color: "#b8893e", metalness: 1, roughness: 0.38 }), "metal");
  const bronze = finish(new THREE.MeshPhysicalMaterial({ color: "#8a6232", metalness: 1, roughness: 0.45 }), "metal");
  const copper = finish(new THREE.MeshPhysicalMaterial({ color: "#a8673f", metalness: 0.9, roughness: 0.48 }), "metal");
  const iron = finish(new THREE.MeshStandardMaterial({ color: "#4a3a30", metalness: 0.7, roughness: 0.7 }), "metal");
  return {
    block: stoneMat(u, gran, 2.4, "#ffffff", 0.88),
    near: fade(stoneMat(u, gran, 2.4, "#ffffff", 0.88)),
    inner: stoneMat(u, gran, 2.4, "#e4e1db", 0.88),
    lit: (() => { const m = stoneMat(u, gran, 2.4, "#ffffff", 0.88); m.emissive = new THREE.Color("#ff9a40"); m.emissiveIntensity = 0; return m; })(),
    course: stoneMat(u, cour, 4.32, "#ffffff", 0.9),
    plinth: glow(stoneMat(u, cour, 4.32, "#e6e3dd", 0.9)),
    paving: stoneMat(u, pavingTex(), 6, "#ffffff", 0.92, { foot: false }),
    dark: new THREE.MeshStandardMaterial({ color: "#1a1816", roughness: 1 }),
    nandi: stoneMat(u, gran, 4.5, "#a39e95", 0.6, { foot: false }),
    wood: finish(new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.72 }), "paint"),
    beam: finish(new THREE.MeshStandardMaterial({ color: "#5a3a24", roughness: 0.85 }), "clay"),
    gold, brass, bronze, copper, iron,
    chain: iron,
    marigold: finish(new THREE.MeshStandardMaterial({ color: "#f39a1e", roughness: 0.8 }), "clay"),
    marigoldRed: finish(new THREE.MeshStandardMaterial({ color: "#d9541c", roughness: 0.8 }), "clay"),
    leaf: finish(new THREE.MeshStandardMaterial({ color: "#3f6b2a", roughness: 0.8 }), "clay"),
    flag: new THREE.MeshStandardMaterial({ map: flagTex(), roughness: 0.9, side: THREE.DoubleSide }),
    pole: finish(new THREE.MeshStandardMaterial({ color: "#9aa0a6", metalness: 0.9, roughness: 0.35 }), "metal"),
  };
}
type Mats = ReturnType<typeof makeMats>;

// ---- geometry helpers -----------------------------------------------------------------------------------------------

const ni = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);
function merge(list: THREE.BufferGeometry[]) {
  const parts = list.map((g) => {
    const x = ni(g);
    if (!x.getAttribute("uv")) x.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(x.getAttribute("position").count * 2), 2));
    if (!x.getAttribute("normal")) x.computeVertexNormals();
    for (const k of Object.keys(x.attributes)) if (!["position", "normal", "uv"].includes(k)) x.deleteAttribute(k);
    return x;
  });
  return mergeGeometries(parts, false) ?? new THREE.BufferGeometry();
}
const M = (x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0, rx = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

/** a rectangle grown by d, in the order the sweep wants (faces outward) */
const rectCorners = (hx: number, hz: number) => (d: number): P2[] => [[hx + d, hz + d], [hx + d, -hz - d], [-hx - d, -hz - d], [-hx - d, hz + d]];

/** the shikhara's plan: a stepped square (a projecting middle on each face, recessed corners), unit half width */
const PLAN: P2[] = (() => {
  const b = 0.36, p = 0.07, n = 0.09;
  const q: P2[] = [[1, 0], [1, b], [1 - p, b], [1 - p, 1 - p - n], [1 - p - n, 1 - p - n], [1 - p - n, 1 - p], [b, 1 - p], [b, 1], [0, 1]];
  const full: P2[] = [];
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a);
    for (let i = 0; i < q.length - 1; i++) { const [x, z] = q[i]!; full.push([x * c - z * s, x * s + z * c]); }
  }
  return full.reverse();
})();
const planCorners = (d: number): P2[] => PLAN.map(([x, z]) => [x * d, z * d]);

/** sweep a (d, y) profile round a polygon; hard turns in the profile split the shading */
function sweep(corners: (d: number) => P2[], prof: P2[], cap = false) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const runs: number[][] = [[0]];
  for (let j = 1; j < prof.length; j++) {
    runs[runs.length - 1]!.push(j);
    if (j < prof.length - 1) {
      const a = prof[j - 1]!, b = prof[j]!, c = prof[j + 1]!;
      let da = Math.abs(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]));
      if (da > Math.PI) da = TAU - da;
      if (da > 0.61) runs.push([j]);
    }
  }
  const n = corners(1).length;
  for (const run of runs) {
    for (let k = 0; k < n; k++) {
      const start = pos.length / 3;
      for (const j of run) {
        const [d, y] = prof[j]!;
        const cs = corners(d);
        const p0 = cs[k]!, p1 = cs[(k + 1) % n]!;
        pos.push(p0[0], y, p0[1], p1[0], y, p1[1]);
        uv.push(0, y, 1, y);
      }
      for (let q = 0; q + 1 < run.length; q++) { const a = start + q * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    }
  }
  if (cap) {
    const [d, y] = prof[prof.length - 1]!;
    const cs = corners(d), start = pos.length / 3;
    for (const c of cs) { pos.push(c[0], y, c[1]); uv.push(c[0], c[1]); }
    for (let k = 1; k + 1 < n; k++) idx.push(start, start + k, start + k + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const lathe = (pts: P2[], seg = 24) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), seg);
/** a quarter-round cornice roll from the wall (d0, y0) out by `out` and back up to y1 */
function kapota(d0: number, y0: number, y1: number, out: number): P2[] {
  const pts: P2[] = [[d0, y0], [d0 + out * 0.75, y0 + 0.03], [d0 + out, y0 + (y1 - y0) * 0.2]];
  for (let i = 1; i <= 5; i++) { const a = (i / 5) * (Math.PI / 2); pts.push([d0 + out * Math.cos(a), y0 + (y1 - y0) * (0.2 + 0.8 * Math.sin(a))]); }
  return pts;
}
function kumuda(d0: number, y0: number, y1: number, out: number): P2[] {
  const pts: P2[] = [];
  for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * Math.PI; pts.push([d0 + out * Math.cos(a), (y0 + y1) / 2 + ((y1 - y0) / 2) * Math.sin(a)]); }
  return pts;
}
/** a ribbed disc (amalaka): a squashed round with n vertical ribs */
function amalaka(r: number, h: number, ribs: number, seg = 128) {
  const pts: P2[] = [];
  for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + (i / 14) * Math.PI; pts.push([r * (0.55 + 0.45 * Math.cos(a)), h / 2 + (h / 2) * Math.sin(a)]); }
  const g = lathe(pts, seg);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x);
    const k = 1 - 0.085 * Math.pow(Math.abs(Math.sin((a * ribs) / 2)), 0.6);
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

// ---- the masonry: every slab of every wall as one instance -----------------------------------------------------------

type Blocks = { m: THREE.Matrix4[]; c: THREE.Color[] };
const blocks = (): Blocks => ({ m: [], c: [] });
function slabColor(seed: string, i: number) {
  const t = rnd(seed + "t", i), w = rnd(seed + "w", i);
  const l = 0.8 + t * 0.3 - (rnd(seed + "d", i) > 0.9 ? 0.16 : 0);
  return new THREE.Color(l * (w > 0.6 ? 1.03 : 0.99), l, l * (w > 0.6 ? 0.96 : 1.02));
}
/** lay one face of slabs: from (x0, z0) along (ax, az) for len, the outward normal (nx, nz), courses from y0;
 * `hole(s, y)` leaves an opening; returns the course/position of each slab */
function face(out: Blocks, seed: string, x0: number, z0: number, ax: number, az: number, len: number, y0: number, courses: number,
  depth: number, hole?: (s: number, y: number) => boolean, note?: (course: number, s: number, l: number, m: THREE.Matrix4) => void) {
  const nx = -az, nz = ax; // outward
  const ry = Math.atan2(-az, ax);
  for (let c = 0; c < courses; c++) {
    let s = c % 2 ? -rnd(seed + "o", c) * 0.9 : 0;
    let k = 0;
    while (s < len - 0.05) {
      let l = 1.05 + rnd(seed + "l", c * 97 + k) * 1.05;
      const a = Math.max(0, s), b = Math.min(len, s + l);
      l = b - a;
      const sm = (a + b) / 2, y = y0 + (c + 0.5) * CH;
      if (l > 0.2 && !(hole && hole(sm, y))) {
        const x = x0 + ax * sm - nx * depth / 2, z = z0 + az * sm - nz * depth / 2;
        const bulge = (rnd(seed + "b", c * 97 + k) - 0.5) * 0.03;
        const m = M(x + nx * bulge, y, z + nz * bulge, l - 0.04, CH - 0.04, depth, ry);
        out.m.push(m); out.c.push(slabColor(seed, c * 97 + k));
        note?.(c, a, l, m);
      }
      s += l + (l > 0 ? 0 : 0.5); k++;
    }
  }
}

type Lists = {
  wall: Blocks; near: Blocks; inner: Blocks; litM: THREE.Matrix4 | null;
  pil: THREE.Matrix4[]; pilNear: THREE.Matrix4[]; niche: THREE.Matrix4[]; nicheNear: THREE.Matrix4[]; fig: THREE.Matrix4[]; figNear: THREE.Matrix4[];
  bhumi: THREE.Matrix4[]; steps: Blocks; stud: THREE.Matrix4[]; bell: THREE.Matrix4[]; flower: THREE.Matrix4[]; flowerRed: THREE.Matrix4[];
};
function buildLists(): Lists {
  const L: Lists = {
    wall: blocks(), near: blocks(), inner: blocks(), litM: null, pil: [], pilNear: [], niche: [], nicheNear: [],
    fig: [], figNear: [], bhumi: [], steps: blocks(), stud: [], bell: [], flower: [], flowerRed: [],
  };
  const D = 1.25; // outer slab depth
  // the sanctum: back (-x), far side (-z), near side (+z; its own list, it can turn see-through)
  face(L.wall, "gb", G.x0, -G.z, 0, 1, 2 * G.z, PH + 0.5, 9, D); // back face, from -z to +z, outward -x
  face(L.wall, "gf", G.x1, -G.z, -1, 0, G.x1 - G.x0, PH + 0.5, 9, D); // far face (-z), x1 → x0
  let litRef: THREE.Matrix4 | null = null;
  face(L.near, "gn", G.x0, G.z, 1, 0, G.x1 - G.x0, PH + 0.5, 9, D, undefined, (c, s, l, m) => {
    if (c === LIT.course && !litRef && s + l / 2 > LIT.s) litRef = m;
  });
  // the glowing slab is drawn on its own, in its place in the outer leaf
  if (litRef) {
    const i = L.near.m.indexOf(litRef);
    L.litM = litRef; L.near.m.splice(i, 1); L.near.c.splice(i, 1);
  } else L.litM = M(G.x0 + LIT.s + 0.8, PH + 0.5 + (LIT.course + 0.5) * CH, G.z - D / 2, 1.6, CH - 0.04, D);
  // the near wall's second leaf, right behind the outer one: more large slabs in courses, joints staggered against it
  face(L.inner, "gi", G.x0 + 0.6, G.z - D - 0.02, 1, 0, G.x1 - G.x0 - 1.2, PH + 0.5, 9, 1.2);
  // a base course under the walls (bigger plinth slabs) on the three outer sanctum faces
  // the mandapa: far side, near side
  face(L.wall, "mf", MD.x1, -MD.z, -1, 0, MD.x1 - G.x1, PH + 0.5, 8, D);
  face(L.wall, "mn", G.x1, MD.z, 1, 0, MD.x1 - G.x1, PH + 0.5, 8, D);
  // its front face either side of the porch
  face(L.wall, "mr", MD.x1, MD.z, 0, -1, MD.z - PO.z, PH + 0.5, 8, D);
  face(L.wall, "ml", MD.x1, -PO.z, 0, -1, MD.z - PO.z, PH + 0.5, 8, D);
  // the sanctum's shoulders where it meets the wider mandapa
  face(L.wall, "ms", G.x1, MD.z, 0, -1, MD.z - G.z, PH + 0.5, 8, 0.6);
  face(L.wall, "mt", G.x1, -G.z, 0, -1, MD.z - G.z, PH + 0.5, 8, 0.6);
  // the porch: sides and front with the door
  face(L.wall, "pf", PO.x1, -PO.z, -1, 0, PO.x1 - PO.x0, PH + 0.5, 6, D);
  face(L.wall, "pn", PO.x0, PO.z, 1, 0, PO.x1 - PO.x0, PH + 0.5, 6, D);
  face(L.wall, "pd", PO.x1, PO.z, 0, -1, 2 * PO.z, PH + 0.5, 6, 0.9, (s, y) => Math.abs(s - PO.z) < DOOR.w / 2 + 0.45 && y < PH + DOOR.h + 0.8);

  // pilasters and niches: the sanctum's three faces (a middle niche with a figure, pilasters between), the mandapa's sides
  const wallItems = (cx: number, cz: number, ax: number, az: number, len: number, h: number, near: boolean, nichesAt: number[]) => {
    const nx = -az, nz = ax, ry = Math.atan2(-az, ax);
    const pil = near ? L.pilNear : L.pil, nic = near ? L.nicheNear : L.niche, fig = near ? L.figNear : L.fig;
    for (const s of [0.35, len - 0.35]) pil.push(M(cx + ax * s + nx * 0.08, PH + 0.5 + h / 2, cz + az * s + nz * 0.08, 0.6, h, 0.3, ry));
    for (const t of nichesAt) {
      const s = t * len;
      const x = cx + ax * s, z = cz + az * s;
      pil.push(M(x + nx * 0.1, PH + 0.5 + 2.5, z + nz * 0.1, 2.0, 3.7, 0.36, ry));
      nic.push(M(x + nx * 0.29, PH + 0.5 + 2.45, z + nz * 0.29, 1.5, 3.0, 0.04, ry));
      fig.push(M(x + nx * 0.31, PH + 0.5 + 1.05, z + nz * 0.31, 1.5, 1.5, 1.5, ry));
      for (const e of [-1.15, 1.15]) pil.push(M(x + ax * e + nx * 0.06, PH + 0.5 + h / 2, z + az * e + nz * 0.06, 0.38, h, 0.24, ry));
    }
  };
  wallItems(G.x0, -G.z, 0, 1, 2 * G.z, G.h - 0.5, false, [0.5]);
  wallItems(G.x1, -G.z, -1, 0, G.x1 - G.x0, G.h - 0.5, false, [0.5]);
  wallItems(G.x0, G.z, 1, 0, G.x1 - G.x0, G.h - 0.5, true, [0.5]);
  wallItems(MD.x1, -MD.z, -1, 0, MD.x1 - G.x1, MD.h - 0.5, false, [0.33, 0.7]);
  wallItems(G.x1, MD.z, 1, 0, MD.x1 - G.x1, MD.h - 0.5, false, [0.3, 0.67]);

  // the corner amalakas of every shikhara tier
  for (let i = 1; i < SH.tiers; i++) {
    const t = i / SH.tiers, y = lerp(SH.y0, SH.y1, t), w = shW(t);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as P2[]) {
      const k = (1 - 0.07 - 0.045) * w;
      L.bhumi.push(M(GCX + sx * k, y - 0.46, sz * k, (w * 0.16) / AMR, 0.4, (w * 0.16) / AMR));
    }
  }

  // the steps: each tread two or three long slabs
  for (let i = 0; i < STEP.n; i++) {
    const x = PL.x1 + (i + 0.5) * STEP.tread, top = PH - (i + 1) * STEP.rise;
    const parts = 3;
    for (let k = 0; k < parts; k++) {
      const w = (2 * STEP.z) / parts, z = -STEP.z + (k + 0.5) * w + (i % 2 ? 0.4 : 0) * (k === 0 ? 1 : k === parts - 1 ? -1 : 0);
      L.steps.m.push(M(x - 0.05, top - STEP.rise / 2, z, STEP.tread + 0.12, STEP.rise - 0.02, w - 0.03));
      L.steps.c.push(slabColor("st", i * 7 + k).multiplyScalar(0.95));
    }
  }
  // door studs: a grid on both leaves
  for (const side of [-1, 1]) for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) {
    L.stud.push(M(PO.x1 - 0.55, PH + 0.3 + r * 0.38, side * (0.16 + c * 0.25), 1, 1, 1));
  }
  // small bells along the canopy's eave
  for (const sz of [-1, 1]) for (let i = 0; i < 6; i++) L.bell.push(M(CAN.x0 + 0.4 + i * 0.6, PH + CAN.h + 0.6, sz * (CAN.z + 0.32), 1, 1, 1));
  for (let i = 0; i < 4; i++) L.bell.push(M(CAN.x1 + 0.3, PH + CAN.h + 0.6, -1.5 + i, 1, 1, 1));
  // marigold garlands: festoons across the door lintel and down its sides
  const garland = (x: number, a: V3, b: V3, sag: number, n: number, seed: string) => {
    for (let i = 0; i <= n; i++) {
      const t = i / n, y = lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), z = lerp(a[2], b[2], t);
      (rnd(seed, i) > 0.82 ? L.flowerRed : L.flower).push(M(x, y, z, 1, 1, 1, rnd(seed + "r", i) * TAU, rnd(seed + "q", i) * TAU));
    }
  };
  const xg = PO.x1 + 0.42, ly = PH + DOOR.h + 0.35;
  for (let k = 0; k < 3; k++) garland(xg, [0, ly, -DOOR.w / 2 - 0.2 + k * 0.85], [0, ly, -DOOR.w / 2 - 0.2 + (k + 1) * 0.85], 0.3, 14, `g${k}`);
  for (const s of [-1, 1]) garland(xg, [0, ly, s * (DOOR.w / 2 + 0.25)], [0, PH + 1.4, s * (DOOR.w / 2 + 0.28)], 0.02, 30, `gs${s}`);
  return L;
}
let _lists: Lists | null = null;
const lists = () => (_lists ??= buildLists());

/** the shikhara's half width at height fraction t: straight at first, curving in toward the top */
function shW(t: number) { return SH.w0 - (SH.w0 - SH.w1) * Math.pow(t, 1.15); }

// ---- geometry built once ---------------------------------------------------------------------------------------------

function buildGeos() {
  const unit = bevelBoxGeometry([1, 1, 1], 0.035, 2);
  // the platform: a moulded base, a half-round, a recess and a top lip; its top is the paving
  const plinth = sweep(rectCorners((PL.x1 - PL.x0) / 2, PL.z), [
    [0.35, 0], [0.35, 0.28], [0.2, 0.32], ...kumuda(0.2, 0.32, 0.76, 0.18), [0.05, 0.8], [0, 0.84], [0, PH - 0.32], ...kapota(0, PH - 0.32, PH - 0.04, 0.2), [0.18, PH], [-0.5, PH],
  ], true);
  // wall foot mouldings round the sanctum and the mandapa
  const footProf: P2[] = [[0.4, PH], [0.4, PH + 0.22], [0.28, PH + 0.26], ...kumuda(0.24, PH + 0.26, PH + 0.5, 0.14), [0.02, PH + 0.52]];
  const gFoot = sweep(rectCorners((G.x1 - G.x0) / 2, G.z), footProf);
  const mFoot = sweep(rectCorners((MD.x1 - G.x1) / 2, MD.z), footProf);
  // cornices: a deep kapota roll over a flat band
  const cProf = (y: number): P2[] => [[-0.02, y], [0.12, y], [0.12, y + 0.22], ...kapota(0.12, y + 0.22, y + CORN - 0.2, 0.45), [0.42, y + CORN - 0.2], [0.42, y + CORN - 0.02], [0.3, y + CORN]];
  const gCorn = sweep(rectCorners((G.x1 - G.x0) / 2, G.z), [...cProf(G_TOP), [-0.5, G_TOP + CORN]]);
  const mTop = PH + MD.h;
  const mCorn = sweep(rectCorners((MD.x1 - G.x1) / 2, MD.z), [...cProf(mTop), [-0.3, mTop + CORN]]);
  const pTop = PH + PO.h;
  const pCorn = sweep(rectCorners((PO.x1 - PO.x0) / 2 + 0.3, PO.z), [...cProf(pTop), [0.3, pTop + CORN], [-0.4, pTop + CORN + 0.5], [-0.9, pTop + CORN + 0.6]], true);
  // the shikhara: tiers over the stepped plan, each ending in a projecting band
  const prof: P2[] = [];
  for (let i = 0; i < SH.tiers; i++) {
    const t0 = i / SH.tiers, t1 = (i + 1) / SH.tiers;
    const y0 = lerp(SH.y0, SH.y1, t0), y1 = lerp(SH.y0, SH.y1, t1);
    const w0 = shW(t0), w1 = shW(t1);
    prof.push([w0 - 0.04, y0 + 0.02]);
    for (let k = 1; k <= 3; k++) { const f = k / 4; prof.push([shW(lerp(t0, t1, f * 0.8)) - 0.04, lerp(y0, y1 - 0.42, f)]); }
    prof.push([w1 - 0.02, y1 - 0.46], [w1 + 0.26, y1 - 0.42], [w1 + 0.32, y1 - 0.18], [w1 + 0.14, y1 - 0.06], [w1 - 0.03, y1]);
  }
  prof.push([SH.w1 * 0.78, SH.y1 + 0.02]);
  const shikhara = sweep(planCorners, prof, true);
  // the crown: neck, the big ribbed amalaka, a lotus lid, the gilded kalash and its bud
  const neck = lathe([[SH.w1 * 0.8, 0], [SH.w1 * 0.62, 0.15], [SH.w1 * 0.6, 0.55], [SH.w1 * 0.72, 0.65], [0, 0.66]], 32);
  const amal = amalaka(AMR, 1.2, 40);
  const lid = lathe([[1.6, 0], [1.75, 0.1], [1.4, 0.32], [0.9, 0.48], [0.55, 0.55], [0.5, 0.75], [0, 0.78]], 40);
  const kalash = lathe([
    [0.75, 0], [0.82, 0.08], [0.6, 0.2], [0.55, 0.26], [0.78, 0.45], [0.92, 0.72], [0.88, 1.0], [0.66, 1.22], [0.38, 1.36], [0.3, 1.5], [0.48, 1.6],
    [0.5, 1.68], [0.3, 1.76], [0.36, 1.9], [0.42, 2.1], [0.32, 2.35], [0.16, 2.62], [0.05, 2.9], [0, 3.0],
  ], 48);
  // the mandapa's stepped pyramidal roof
  const mr: P2[] = [];
  const mt0 = mTop + CORN, tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const d0 = 0.15 - i * 0.95, y0 = mt0 + i * 0.95;
    mr.push([d0, y0 + 0.02], [d0 - 0.18, y0 + 0.6], [d0 - 0.25, y0 + 0.64], [d0 - 0.2, y0 + 0.78], [d0 - 0.95 + 0.25, y0 + 0.95]);
  }
  const mRoof = sweep(rectCorners((MD.x1 - G.x1) / 2, MD.z), mr, true);
  const mApexY = mt0 + tiers * 0.95;
  const mNeck = lathe([[1.2, 0], [0.9, 0.2], [0.88, 0.5], [1.0, 0.6], [0, 0.62]], 32);
  const mAmal = amalaka(1.15, 0.6, 28, 96);
  const mKalash = lathe([[0.32, 0], [0.42, 0.25], [0.38, 0.5], [0.2, 0.62], [0.24, 0.72], [0.14, 0.95], [0.04, 1.2], [0, 1.25]], 32);
  // the big triangular stone gable over the entrance, with a raised coping along its two slopes
  const peak = 7.6, base = mTop + 0.1;
  const hwG = MD.z - 0.3;
  const tri = (hw: number, pk: number, y0 = 0) => { const t = new THREE.Shape(); t.moveTo(-hw, y0); t.lineTo(hw, y0); t.lineTo(0, y0 + pk); t.lineTo(-hw, y0); return t; };
  const ped = (() => {
    const g = bevelExtrude(tri(hwG, peak), 1.1, 0.05);
    g.rotateY(Math.PI / 2); g.translate(MD.x1 - 0.35, base, 0);
    return g;
  })();
  const coping = (() => {
    const o = tri(hwG + 0.35, peak + 0.55, -0.15);
    const k = 0.62, h = new THREE.Path();
    const iw = hwG - k * 1.6, ip = peak - k * 1.9;
    h.moveTo(-iw, 0.25); h.lineTo(0, 0.25 + ip); h.lineTo(iw, 0.25); h.lineTo(-iw, 0.25);
    o.holes.push(h);
    const g = bevelExtrude(o, 1.5, 0.08);
    g.rotateY(Math.PI / 2); g.translate(MD.x1 - 0.25, base, 0);
    return g;
  })();
  const pedBand = (() => {
    const s = new THREE.Shape();
    const hw = MD.z - 0.3;
    s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(hw, 0.3); s.lineTo(-hw, 0.3); s.lineTo(-hw, 0);
    const g = bevelExtrude(s, 1.4, 0.06); g.rotateY(Math.PI / 2); g.translate(MD.x1 - 0.35, base, 0);
    return g;
  })();
  // the figure niches (arched, recessed) on the pediment, and its round window
  const archNiche = (() => {
    const s = new THREE.Shape();
    s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.5, 1.0); s.absarc(0, 1.0, 0.5, 0, Math.PI, false); s.lineTo(-0.5, 0);
    const g = bevelExtrude(s, 0.2, 0.03); return g;
  })();
  const archFrame = (() => {
    const s = new THREE.Shape();
    s.moveTo(-0.66, -0.1); s.lineTo(0.66, -0.1); s.lineTo(0.66, 1.0); s.absarc(0, 1.0, 0.66, 0, Math.PI, false); s.lineTo(-0.66, -0.1);
    const h = new THREE.Path(); h.moveTo(-0.5, 0); h.lineTo(-0.5, 1.0); h.absarc(0, 1.0, 0.5, Math.PI, 0, true); h.lineTo(0.5, 0); h.lineTo(-0.5, 0);
    s.holes.push(h);
    return bevelExtrude(s, 0.16, 0.03);
  })();
  const ring = new THREE.TorusGeometry(0.95, 0.16, 12, 48);
  // a deity relief: seated figure with a crown, for the niches (unit ~1 m tall)
  const figure = (() => {
    const p: THREE.BufferGeometry[] = [];
    const body = new THREE.CapsuleGeometry(0.17, 0.32, 4, 10); body.scale(1, 1, 0.55); body.translate(0, 0.52, 0); p.push(body);
    const lap = new THREE.SphereGeometry(0.3, 12, 8); lap.scale(1, 0.38, 0.6); lap.translate(0, 0.2, 0.04); p.push(lap);
    const head = new THREE.SphereGeometry(0.12, 12, 10); head.translate(0, 0.92, 0.02); p.push(head);
    const crown = new THREE.ConeGeometry(0.1, 0.22, 10); crown.translate(0, 1.12, 0.0); p.push(crown);
    for (const s of [-1, 1]) {
      const arm = new THREE.CapsuleGeometry(0.045, 0.3, 3, 6); arm.rotateZ(s * 0.45); arm.translate(s * 0.24, 0.55, 0.03); p.push(arm);
      const arm2 = new THREE.CapsuleGeometry(0.04, 0.26, 3, 6); arm2.rotateZ(-s * 0.9); arm2.translate(s * 0.3, 0.78, 0.0); p.push(arm2);
    }
    const halo = new THREE.TorusGeometry(0.22, 0.03, 6, 20); halo.translate(0, 0.92, -0.05); p.push(halo);
    const seat = bevelBoxGeometry([0.7, 0.1, 0.3], 0.02); seat.translate(0, 0.04, 0); p.push(seat);
    return merge(p);
  })();
  // a pillar of the open canopy: moulded base, square shaft with a turned band, a bracket capital
  const pillar = sweep(rectCorners(0, 0), [
    [0.34, 0], [0.34, 0.22], [0.27, 0.28], [0.27, 0.45], [0.22, 0.5], [0.22, 1.6], [0.27, 1.66], [0.27, 1.9], [0.22, 1.96], [0.22, CAN.h - 0.75],
    [0.26, CAN.h - 0.7], [0.26, CAN.h - 0.55], [0.36, CAN.h - 0.4], [0.42, CAN.h - 0.18], [0.42, CAN.h],
  ], true);
  // the canopy's copper-sheathed hip roof over timber
  const canRoof = sweep(rectCorners((CAN.x1 - CAN.x0) / 2 + 0.2, CAN.z + 0.2), [[0.25, 0], [0.25, 0.12], [0.2, 0.16], [-0.6, 0.62], [-1.2, 0.95], [-1.45, 1.05], [-1.55, 1.12]], true);
  const canSheet = (() => {
    // standing seams of the copper sheet: thin ribs down the four slopes
    const p: THREE.BufferGeometry[] = [];
    const hx = (CAN.x1 - CAN.x0) / 2 + 0.2, hz = CAN.z + 0.2;
    for (let i = -6; i <= 6; i++) {
      const u = i / 6.5;
      const r = new THREE.CylinderGeometry(0.022, 0.022, 1.0, 5);
      for (const s of [-1, 1]) {
        const a = new THREE.Vector3(u * hx * 0.98, 0.14, s * (hz + 0.24)), b = new THREE.Vector3(u * Math.min(hx - 1.45, hx * 0.5), 1.1, s * (hz - 1.4));
        const mid = a.clone().add(b).multiplyScalar(0.5), dir = b.clone().sub(a), len = dir.length();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        const g = r.clone(); g.scale(1, len, 1); g.applyQuaternion(q); g.translate(mid.x, mid.y, mid.z); p.push(g);
      }
    }
    return merge(p);
  })();
  // a small brass bell (unit) and the big bronze bell
  const bellGeo = lathe([[0, 0], [0.11, 0], [0.12, 0.02], [0.095, 0.08], [0.07, 0.16], [0.05, 0.2], [0.02, 0.22], [0, 0.22]], 20);
  bellGeo.translate(0, -0.22, 0);
  const bigBell = lathe([[0, 0], [0.5, 0], [0.56, 0.05], [0.5, 0.12], [0.42, 0.35], [0.34, 0.62], [0.3, 0.8], [0.24, 0.9], [0.12, 0.95], [0.1, 1.08], [0.13, 1.16], [0, 1.2]], 48);
  bigBell.translate(0, -1.2, 0);
  const clapper = lathe([[0, 0], [0.08, 0.05], [0.1, 0.12], [0.05, 0.2], [0.02, 0.9], [0, 0.95]], 12);
  clapper.translate(0, -1.15, 0);
  const link = new THREE.TorusGeometry(0.06, 0.016, 6, 12);
  const stud = new THREE.SphereGeometry(0.045, 10, 6, 0, TAU, 0, Math.PI / 2); stud.rotateZ(-Math.PI / 2);
  const flower = new THREE.IcosahedronGeometry(0.07, 1);
  return {
    unit, plinth, gFoot, mFoot, gCorn, mCorn, pCorn, shikhara, neck, amal, lid, kalash, mRoof, mApexY, mNeck, mAmal, mKalash, ped, pedBand,
    archNiche, archFrame, ring, figure, pillar, canRoof, canSheet, bellGeo, bigBell, clapper, link, stud, flower,
    coping, pedTop: base + peak + 0.4, pedBase: base,
  };
}
let _geos: ReturnType<typeof buildGeos> | null = null;
const geos = () => (_geos ??= buildGeos());

// ---- instancing -----------------------------------------------------------------------------------------------------

const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; colors?: THREE.Color[]; shadow?: boolean }> = ({ geo, mat, mats, colors, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const done = useRef<unknown>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m || done.current === mats) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
    done.current = mats;
  });
  if (!mats.length) return null;
  return <instancedMesh key={mats.length} ref={ref} args={[geo, mat, mats.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const Box: React.FC<{ mat: THREE.Material; p: V3; s: V3; r?: V3 }> = ({ mat, p, s, r }) => (
  <mesh geometry={geos().unit} material={mat} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow receiveShadow />
);

// ---- the components -------------------------------------------------------------------------------------------------

function useTempleMats(group: React.RefObject<THREE.Group | null>, wet: number, snow: number) {
  const set = useMemo(() => {
    const u: U = { wet: { value: 0 }, snow: { value: 0 }, inv: { value: new THREE.Matrix4() } };
    return { u, m: makeMats(u) };
  }, []);
  set.u.wet.value = clamp01(wet);
  set.u.snow.value = clamp01(snow);
  useLayoutEffect(() => {
    const g = group.current;
    if (!g) return;
    g.updateWorldMatrix(true, false);
    set.u.inv.value.copy(g.matrixWorld).invert();
  });
  return set.m;
}

/** the stone Nandi on its moulded pedestal, facing -x (toward the door when it stands at KT.nandiX), seated with
 * its right foreleg raised; a brass collar with bells and a marigold garland. Stands on y = 0 at its own origin. */
export const Nandi: React.FC<{ mats?: Mats; wet?: number; snow?: number }> = ({ mats, wet = 0, snow = 0 }) => {
  const group = useRef<THREE.Group>(null);
  const own = useTempleMats(group, wet, snow);
  const m = mats ?? own;
  const g = useMemo(() => nandiGeo(), []);
  return (
    <group ref={group}>
      <mesh geometry={g.pedestal} material={m.course} castShadow receiveShadow />
      <group position={[0, 1.15, 0]} rotation-y={Math.PI}>
        <mesh geometry={g.body} material={m.nandi} castShadow receiveShadow />
        <mesh geometry={g.collar} material={m.brass} castShadow />
        <Inst geo={geos().bellGeo} mat={m.brass} mats={g.bells} />
        <Inst geo={geos().flower} mat={m.marigold} mats={g.garland} />
      </group>
    </group>
  );
};
let _nandi: ReturnType<typeof buildNandi> | null = null;
const nandiGeo = () => (_nandi ??= buildNandi());
function buildNandi() {
  const p: THREE.BufferGeometry[] = [];
  const sph = (x: number, y: number, z: number, sx: number, sy: number, sz: number) => { const s = new THREE.SphereGeometry(1, 28, 18); s.scale(sx, sy, sz); s.translate(x, y, z); p.push(s); };
  const cap = (a: V3, b: V3, r: number) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const c = new THREE.CapsuleGeometry(r, Math.max(0.01, len), 6, 14);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    const mid = A.add(B).multiplyScalar(0.5); c.translate(mid.x, mid.y, mid.z); p.push(c);
  };
  const tube = (pts: V3[], r: number) => { p.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 24, r, 8, false)); };
  // body, haunch, chest, hump, dewlap
  sph(0, 0.62, 0, 1.2, 0.6, 0.6);
  sph(-0.82, 0.55, 0, 0.55, 0.52, 0.62);
  sph(0.72, 0.72, 0, 0.6, 0.62, 0.56);
  sph(0.58, 1.18, 0, 0.42, 0.32, 0.3);
  sph(1.08, 0.72, 0, 0.32, 0.5, 0.26);
  // neck and head (tilted down toward the muzzle), muzzle, eyes' brows
  cap([0.95, 1.05, 0], [1.3, 1.22, 0], 0.32);
  cap([1.38, 1.3, 0], [1.68, 0.92, 0], 0.22);
  sph(1.73, 0.86, 0, 0.19, 0.16, 0.2);
  for (const s of [-1, 1]) {
    sph(1.52, 1.2, s * 0.17, 0.07, 0.05, 0.06);
    // horns curving up and out, ears out to the side
    tube([[1.44, 1.42, s * 0.12], [1.42, 1.58, s * 0.26], [1.5, 1.72, s * 0.3], [1.58, 1.78, s * 0.24]], 0.045);
    const ear = new THREE.ConeGeometry(0.08, 0.32, 10); ear.scale(1, 1, 0.4); ear.rotateX(s * 1.75); ear.translate(1.4, 1.32, s * 0.36); p.push(ear);
    // folded hind leg under the haunch, the hoof showing
    cap([-0.5, 0.14, s * 0.5], [0.15, 0.12, s * 0.48], 0.14);
    sph(0.22, 0.09, s * 0.48, 0.1, 0.08, 0.1);
  }
  // forelegs: the left folded under the chest, the right raised forward
  cap([0.7, 0.15, -0.28], [1.25, 0.12, -0.28], 0.13);
  sph(1.32, 0.08, -0.28, 0.1, 0.08, 0.1);
  cap([0.85, 0.3, 0.3], [1.2, 0.5, 0.3], 0.14);
  cap([1.2, 0.5, 0.3], [1.3, 0.1, 0.32], 0.11);
  sph(1.34, 0.06, 0.32, 0.1, 0.08, 0.1);
  // tail over the haunch to the ground
  tube([[-1.3, 0.85, 0], [-1.42, 0.55, 0.15], [-1.25, 0.2, 0.45], [-0.95, 0.08, 0.6]], 0.05);
  const body = merge(p);
  const collar = new THREE.TorusGeometry(0.4, 0.045, 8, 32); collar.rotateY(Math.PI / 2); collar.rotateZ(-0.5); collar.translate(1.12, 0.98, 0);
  const bells: THREE.Matrix4[] = [];
  for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3; bells.push(M(1.12 + 0.2 + Math.sin(a) * 0.02, 0.98 - 0.37 * Math.cos(a) - 0.04, 0.4 * Math.sin(a), 0.9, 0.9, 0.9)); }
  const garland: THREE.Matrix4[] = [];
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU; garland.push(M(1.02 + 0.2 * Math.cos(a) * 0.4, 1.05 - 0.36 * Math.cos(a), 0.42 * Math.sin(a), 1, 1, 1, i, i * 0.7)); }
  const pedestal = sweep(rectCorners(1.55, 0.8), [
    [0.25, 0], [0.25, 0.2], [0.15, 0.24], ...kumuda(0.12, 0.24, 0.5, 0.1), [0, 0.52], [0, 0.88], ...kapota(0, 0.88, 1.1, 0.14), [0.14, 1.15], [-0.4, 1.15],
  ], true);
  return { body, collar, bells, garland, pedestal };
}

/** the flag on the kalash: a saffron triangle on a steel pole, waving with the frame */
const Flag: React.FC<{ m: Mats; x: number; y: number; z: number; wet: number }> = ({ m, x, y, z, wet }) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => new THREE.PlaneGeometry(2.6, 1.3, 16, 6), []);
  const base = useMemo(() => Float32Array.from(geo.getAttribute("position").array as ArrayLike<number>), [geo]);
  useLayoutEffect(() => {
    const p = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const bx = base[i * 3]!, by = base[i * 3 + 1]!;
      const u = (bx + 1.3) / 2.6;
      const taper = 1 - u * 0.85;
      const droop = wet * u * 0.8;
      p.setXYZ(i, bx, by * taper - u * 0.25 - droop, Math.sin(u * 5 - f * 0.22) * 0.22 * u * (1 - wet * 0.6) + Math.sin(by * 3 + f * 0.13) * 0.04 * u);
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <group position={[x, y, z]}>
      <mesh material={m.pole} position={[0, 2.2, 0]} castShadow><cylinderGeometry args={[0.04, 0.06, 4.4, 10]} /></mesh>
      <mesh material={m.gold} position={[0, 4.45, 0]} castShadow><sphereGeometry args={[0.09, 12, 8]} /></mesh>
      <mesh geometry={geo} material={m.flag} position={[1.32, 3.6, 0]} castShadow />
    </group>
  );
};

/** the Kedarnath temple on its platform, the courtyard paving round it and the Nandi in front.
 * `see` 0..1: the sanctum's near (+z) wall opens: its outer slabs clear to ghosts and show the next leaf of large,
 * evenly cut slabs behind them, laid in courses with tight joints staggered against the outer ones.
 * `lit` 0..1: one slab of that wall glows (KT.litAt). `plinthLit` 0..1: the platform glows warm.
 * `wet` 0..1: dark wet stone with a sheen (the flood night). `snow` 0..1: snow on every ledge, tier and the paving.
 * `nandi` false leaves the bull out; `paving` false the courtyard; `flag` false the flag. */
export const KedarnathTemple: React.FC<{
  see?: number; lit?: number; plinthLit?: number; wet?: number; snow?: number; nandi?: boolean; paving?: boolean; flag?: boolean;
}> = ({ see = 0, lit = 0, plinthLit = 0, wet = 0, snow = 0, nandi = true, paving = true, flag = true }) => {
  const group = useRef<THREE.Group>(null);
  const m = useTempleMats(group, wet, snow);
  const gs = geos(), ls = lists();
  const sv = clamp01(see);
  // materials that change with the props
  m.near.opacity = 1 - 0.85 * sv; m.near.depthWrite = sv < 0.5;
  m.near.emissive = new THREE.Color("#8fb6d8"); m.near.emissiveIntensity = 0.1 * sv;
  m.plinth.emissiveIntensity = 0.75 * clamp01(plinthLit);
  m.lit.emissiveIntensity = 0.22 * clamp01(lit);
  const mt = PH + MD.h, ped = gs.pedTop;
  const crownY = SH.y1 + 0.02;
  return (
    <group ref={group}>
      {paving && (
        <mesh rotation-x={-Math.PI / 2} position={[2, 0.005, 0]} material={m.paving} receiveShadow>
          <planeGeometry args={[78, 52]} />
        </mesh>
      )}
      {/* the platform, its top paving and the steps */}
      <mesh geometry={gs.plinth} position={[(PL.x0 + PL.x1) / 2, 0, 0]} material={m.plinth} castShadow receiveShadow />
      <mesh rotation-x={-Math.PI / 2} position={[(PL.x0 + PL.x1) / 2, PH + 0.004, 0]} material={m.paving} receiveShadow>
        <planeGeometry args={[PL.x1 - PL.x0 + 0.5, 2 * PL.z + 0.5]} />
      </mesh>
      <Inst geo={gs.unit} mat={m.block} mats={ls.steps.m} colors={ls.steps.c} />
      {[-1, 1].map((s) => (
        <group key={s}>
          {Array.from({ length: STEP.n }, (_, i) => (
            <Box key={i} mat={m.block} p={[PL.x1 + (i + 0.5) * STEP.tread, (PH - i * STEP.rise) / 2 + 0.12, s * (STEP.z + 0.35)]} s={[STEP.tread + 0.02, PH - i * STEP.rise + 0.24, 0.7]} />
          ))}
        </group>
      ))}
      {/* wall feet, the slab courses of every wall, the cores behind them */}
      <mesh geometry={gs.gFoot} position={[GCX, 0, 0]} material={m.course} castShadow receiveShadow />
      <mesh geometry={gs.mFoot} position={[(MD.x1 + G.x1) / 2, 0, 0]} material={m.course} castShadow receiveShadow />
      <Inst geo={gs.unit} mat={m.block} mats={ls.wall.m} colors={ls.wall.c} />
      <Inst geo={gs.unit} mat={m.near} mats={ls.near.m} colors={ls.near.c} shadow={sv < 0.5} />
      <Inst geo={gs.unit} mat={m.inner} mats={ls.inner.m} colors={ls.inner.c} />
      {ls.litM && <LitSlab m={m} mat={ls.litM} />}
      {/* the sanctum's core: back, front and far walls round the dark chamber; the room inside with the lingam */}
      <Box mat={m.course} p={[G.x0 + WT / 2 + 0.02, PH + 0.5 + G.h / 2 - 0.25, -0.62]} s={[WT - 1.25, G.h - 0.5, 2 * G.z - 1.3]} />
      <Box mat={m.course} p={[G.x1 - WT / 2, PH + 0.5 + G.h / 2 - 0.25, -0.62]} s={[WT - 0.1, G.h - 0.5, 2 * G.z - 1.3]} />
      <Box mat={m.course} p={[GCX, PH + 0.5 + G.h / 2 - 0.25, -G.z + WT / 2 + 0.6]} s={[G.x1 - G.x0 - 2 * WT, G.h - 0.5, WT - 1.2]} />
      <Box mat={m.course} p={[GCX, PH + G.h - 0.1, 0]} s={[G.x1 - G.x0 - 0.6, 0.7, 2 * G.z - 0.6]} />
      {/* the mandapa's and porch's cores */}
      <Box mat={m.course} p={[(MD.x1 + G.x1) / 2, PH + 0.5 + (MD.h - 0.5) / 2, 0]} s={[MD.x1 - G.x1 - 2.2, MD.h - 0.5, 2 * MD.z - 2.2]} />
      <Box mat={m.course} p={[(PO.x0 - 0.2 + PO.x1 - 1.0) / 2, PH + 0.5 + (PO.h - 0.5) / 2, 0]} s={[PO.x1 - 1.0 - PO.x0 + 0.2, PO.h - 0.5, 2 * PO.z - 2.2]} />
      {/* pilasters, niches and their figures */}
      <Inst geo={gs.unit} mat={m.block} mats={ls.pil} />
      <Inst geo={gs.unit} mat={m.near} mats={ls.pilNear} shadow={sv < 0.5} />
      <Inst geo={gs.unit} mat={m.dark} mats={ls.niche} />
      <Inst geo={gs.unit} mat={m.near} mats={ls.nicheNear} shadow={false} />
      <Inst geo={gs.figure} mat={m.block} mats={ls.fig} />
      <Inst geo={gs.figure} mat={m.near} mats={ls.figNear} shadow={false} />
      {/* cornices */}
      <mesh geometry={gs.gCorn} position={[GCX, 0, 0]} material={m.course} castShadow receiveShadow />
      <mesh geometry={gs.mCorn} position={[(MD.x1 + G.x1) / 2, 0, 0]} material={m.course} castShadow receiveShadow />
      <mesh geometry={gs.pCorn} position={[(PO.x0 + PO.x1) / 2 - 0.3, 0, 0]} material={m.course} castShadow receiveShadow />
      {/* the shikhara, its corner amalakas and the crown */}
      <mesh geometry={gs.shikhara} position={[GCX, 0, 0]} material={m.course} castShadow receiveShadow />
      <Inst geo={gs.amal} mat={m.course} mats={ls.bhumi} />
      <group position={[GCX, crownY, 0]}>
        <mesh geometry={gs.neck} material={m.course} castShadow receiveShadow />
        <mesh geometry={gs.amal} material={m.course} position={[0, 0.6, 0]} castShadow receiveShadow />
        <mesh geometry={gs.lid} material={m.course} position={[0, 1.78, 0]} castShadow receiveShadow />
        <CrownCanopy m={m} y={2.54} />
        {flag && <Flag m={m} x={1.45} y={2.6} z={1.2} wet={wet} />}
      </group>
      {/* the mandapa's stepped roof, its crown and the pediment with its niches */}
      <mesh geometry={gs.mRoof} position={[(MD.x1 + G.x1) / 2, 0, 0]} material={m.course} castShadow receiveShadow />
      <group position={[(MD.x1 + G.x1) / 2, gs.mApexY, 0]}>
        <mesh geometry={gs.mNeck} material={m.course} castShadow />
        <mesh geometry={gs.mAmal} material={m.course} position={[0, 0.58, 0]} castShadow />
        <mesh geometry={gs.mKalash} material={m.gold} position={[0, 1.15, 0]} castShadow />
      </group>
      <mesh geometry={gs.ped} material={m.course} castShadow receiveShadow />
      <mesh geometry={gs.pedBand} material={m.course} castShadow receiveShadow />
      <mesh geometry={gs.coping} material={m.course} castShadow receiveShadow />
      <mesh geometry={gs.mKalash} material={m.gold} position={[MD.x1 - 0.35, ped, 0]} scale={0.8} castShadow />
      <Pediment m={m} y0={gs.pedBase} />
      {/* the porch front: door frame, leaves, studs, lintel and garlands */}
      <Door m={m} />
      {/* the open canopy */}
      <Canopy m={m} />
      {nandi && (
        <group position={[NANDI_X, 0, 0]}>
          <group scale={1.7}><Nandi mats={m} /></group>
        </group>
      )}
    </group>
  );
};

/** the gilded canopy (chhatra) on the shikhara: four posts on the lotus lid, a hipped gilded roof with a drip edge, a
 * bell hanging under it and the kalash on its apex */
const CrownCanopy: React.FC<{ m: Mats; y: number }> = ({ m, y }) => {
  const gs = geos();
  const ph = 1.55, r = 0.78;
  return (
    <group position={[0, y, 0]}>
      {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => (
        <group key={`${sx}${sz}`} position={[sx! * r, 0, sz! * r]}>
          <mesh material={m.gold} position={[0, ph / 2, 0]} castShadow><cylinderGeometry args={[0.07, 0.08, ph, 10]} /></mesh>
          <mesh material={m.gold} position={[0, 0.06, 0]} castShadow><cylinderGeometry args={[0.13, 0.15, 0.12, 10]} /></mesh>
          <mesh material={m.gold} position={[0, ph - 0.08, 0]} castShadow><sphereGeometry args={[0.11, 10, 8]} /></mesh>
        </group>
      ))}
      <mesh geometry={gs.unit} material={m.gold} position={[0, ph + 0.05, 0]} scale={[2.15, 0.12, 2.15]} castShadow />
      <mesh material={m.gold} position={[0, ph + 0.11 + 0.62, 0]} rotation-y={Math.PI / 4} castShadow><coneGeometry args={[1.5, 1.24, 4, 1]} /></mesh>
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} geometry={gs.bellGeo} material={m.brass} position={[Math.cos((k * Math.PI) / 2) * 1.0, ph, Math.sin((k * Math.PI) / 2) * 1.0]} scale={1.3} castShadow />
      ))}
      <mesh material={m.chain} position={[0, ph - 0.15, 0]}><cylinderGeometry args={[0.02, 0.02, 0.3, 6]} /></mesh>
      <mesh geometry={gs.bellGeo} material={m.bronze} position={[0, ph - 0.28, 0]} scale={2.6} castShadow />
      <mesh geometry={gs.kalash} material={m.gold} position={[0, ph + 1.2, 0]} scale={0.55} castShadow />
    </group>
  );
};

const LitSlab: React.FC<{ m: Mats; mat: THREE.Matrix4 }> = ({ m, mat }) => {
  const { p, s, q } = useMemo(() => {
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    mat.decompose(p, q, s);
    return { p, q, s };
  }, [mat]);
  return <mesh geometry={geos().unit} material={m.lit} position={p} quaternion={q} scale={s} castShadow receiveShadow />;
};

const Pediment: React.FC<{ m: Mats; y0: number }> = ({ m, y0 }) => {
  const gs = geos();
  const x = MD.x1 + 0.22;
  const ry = Math.PI / 2;
  const row = [-2.6, -1.3, 0, 1.3, 2.6];
  return (
    <group>
      {row.map((z, i) => (
        <group key={i} position={[x, y0 + 1.05, z]} rotation-y={ry} scale={0.85}>
          <mesh geometry={gs.archNiche} material={m.dark} position={[0, 0, -0.06]} />
          <mesh geometry={gs.archFrame} material={m.course} position={[0, 0, 0.02]} castShadow />
          <mesh geometry={gs.figure} material={m.block} position={[0, 0.02, 0.02]} scale={1.1} castShadow />
        </group>
      ))}
      {/* the round window high in the gable */}
      <group position={[x + 0.02, y0 + 3.7, 0]} rotation-y={ry}>
        <mesh material={m.dark}><circleGeometry args={[0.85, 32]} /></mesh>
        <mesh geometry={gs.ring} material={m.course} castShadow />
        {Array.from({ length: 8 }, (_, k) => (
          <mesh key={k} geometry={gs.unit} material={m.course} rotation-z={(k * Math.PI) / 8} scale={[1.7, 0.07, 0.08]} />
        ))}
      </group>
    </group>
  );
};

const Door: React.FC<{ m: Mats }> = ({ m }) => {
  const gs = geos(), ls = lists();
  const x = PO.x1;
  return (
    <group>
      {/* the recess behind the door, stone jambs, the brass outer frame, the carved lintel */}
      <Box mat={m.dark} p={[x - 0.95, PH + DOOR.h / 2, 0]} s={[0.1, DOOR.h, DOOR.w + 0.2]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box mat={m.block} p={[x - 0.35, PH + (DOOR.h + 0.6) / 2, s * (DOOR.w / 2 + 0.3)]} s={[1.1, DOOR.h + 0.6, 0.55]} />
          <Box mat={m.brass} p={[x + 0.24, PH + DOOR.h / 2 + 0.05, s * (DOOR.w / 2 + 0.09)]} s={[0.08, DOOR.h + 0.1, 0.16]} />
          {/* the two leaves, a little open */}
          <group position={[x - 0.6, PH, s * DOOR.w / 2]}>
            <mesh geometry={gs.unit} material={m.wood} position={[0, DOOR.h / 2, -s * DOOR.w / 4]} scale={[0.12, DOOR.h - 0.05, DOOR.w / 2 - 0.03]} castShadow receiveShadow />
            <mesh geometry={gs.unit} material={m.brass} position={[0.08, 1.5, -s * (DOOR.w / 2 - 0.12)]} scale={[0.06, 0.4, 0.05]} />
          </group>
        </group>
      ))}
      <Inst geo={gs.stud} mat={m.brass} mats={ls.stud} shadow={false} />
      <Box mat={m.course} p={[x - 0.3, PH + DOOR.h + 0.35, 0]} s={[1.2, 0.7, DOOR.w + 1.2]} />
      <Box mat={m.brass} p={[x + 0.24, PH + DOOR.h + 0.08, 0]} s={[0.08, 0.16, DOOR.w + 0.34]} />
      {/* the threshold step */}
      <Box mat={m.block} p={[x + 0.1, PH + 0.1, 0]} s={[0.7, 0.2, DOOR.w + 0.5]} />
      <Inst geo={gs.flower} mat={m.marigold} mats={ls.flower} shadow={false} />
      <Inst geo={gs.flower} mat={m.marigoldRed} mats={ls.flowerRed} shadow={false} />
    </group>
  );
};

const Canopy: React.FC<{ m: Mats }> = ({ m }) => {
  const gs = geos(), ls = lists();
  const top = PH + CAN.h;
  const px = [CAN.x0 + 0.55, CAN.x1 - 0.35], pz = [-CAN.z + 0.35, CAN.z - 0.35];
  const bx = (CAN.x0 + CAN.x1) / 2 + 0.2;
  return (
    <group>
      {px.map((x) => pz.map((z) => <mesh key={`${x}${z}`} geometry={gs.pillar} material={m.block} position={[x, PH, z]} castShadow receiveShadow />))}
      {/* timber beams on the capitals, rafters ends, then the copper roof with its seams */}
      {pz.map((z) => <Box key={`b${z}`} mat={m.beam} p={[(CAN.x0 + CAN.x1) / 2, top + 0.14, z]} s={[CAN.x1 - CAN.x0 + 0.3, 0.28, 0.34]} />)}
      {px.map((x) => <Box key={`c${x}`} mat={m.beam} p={[x, top + 0.38, 0]} s={[0.32, 0.24, 2 * CAN.z + 0.3]} />)}
      {Array.from({ length: 9 }, (_, i) => (
        <Box key={`r${i}`} mat={m.beam} p={[CAN.x0 + 0.1 + i * 0.47, top + 0.55, 0]} s={[0.12, 0.12, 2 * CAN.z + 0.5]} />
      ))}
      <group position={[(CAN.x0 + CAN.x1) / 2, top + 0.6, 0]}>
        <mesh geometry={gs.canRoof} material={m.copper} castShadow receiveShadow />
        <mesh geometry={gs.canSheet} material={m.copper} castShadow />
        <mesh geometry={gs.mKalash} material={m.gold} position={[0, 1.1, 0]} scale={0.55} castShadow />
      </group>
      <Inst geo={gs.bellGeo} mat={m.brass} mats={ls.bell} />
      {/* the big bronze bell on its chain under the middle */}
      <Box mat={m.iron} p={[bx, top + 0.06, 0]} s={[0.12, 0.12, 2 * CAN.z - 0.4]} />
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={`l${i}`} geometry={gs.link} material={m.chain} position={[bx, top - 0.04 - i * 0.1, 0]} rotation-y={i % 2 ? Math.PI / 2 : 0} castShadow />
      ))}
      <mesh geometry={gs.bigBell} material={m.bronze} position={[bx, top - 0.62, 0]} scale={0.62} castShadow />
      <mesh geometry={gs.clapper} material={m.iron} position={[bx, top - 0.62, 0]} scale={0.62} />
      {/* a brass trident on a stand by the steps */}
      <group position={[PL.x1 - 0.6, PH, -STEP.z + 0.4]}>
        <mesh material={m.block} position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.28, 0.34, 0.5, 16]} /></mesh>
        <mesh material={m.brass} position={[0, 1.6, 0]} castShadow><cylinderGeometry args={[0.035, 0.04, 2.3, 10]} /></mesh>
        <mesh material={m.brass} position={[0, 2.8, 0]} castShadow><coneGeometry args={[0.06, 0.4, 8]} /></mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} material={m.brass} position={[0, 2.62, s * 0.2]} rotation-x={s * -0.25} castShadow><coneGeometry args={[0.045, 0.45, 8]} /></mesh>
        ))}
        <mesh material={m.brass} position={[0, 2.42, 0]} rotation-x={Math.PI / 2} castShadow><torusGeometry args={[0.2, 0.025, 6, 16, Math.PI]} /></mesh>
        <mesh material={m.bronze} position={[0, 2.3, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.12, 12]} /></mesh>
      </group>
    </group>
  );
};

export default {};
