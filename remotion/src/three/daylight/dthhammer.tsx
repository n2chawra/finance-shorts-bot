// A down-the-hole (DTH) hammer and its button bit at the bottom of a borewell, in section (first made for v-20261224-72).
// Built in metres from the 6-inch class hammers used for Indian borewells (Wikipedia "Down-the-hole drill" and maker
// cut-away drawings, looked at, never copied): a hammer about 1.2 m long and 138 mm across, a 165 mm button bit, a
// 114 mm drill pipe above it, in a 170 mm hole through layered rock. Bottom of the hole at y = 0, the hole's axis on y.
//
// Parts, bottom to top: the button bit (head with four exhaust flutes, face and gauge carbide buttons, two flushing
// holes with their face grooves, splined shank, retaining collar, the white nylon foot valve on its strike face); the
// drive sub (chuck) threaded into the casing; the split retaining ring; the guide bush; the free piston; the cylinder
// liner with its port gaps and the air passage behind it; the feed tube (air distributor tube) and the distributor;
// the check valve (poppet, spring, valve body, seat); the top sub threaded into the casing, with its box thread; the
// drill pipe's pin and tool joint. Every round part is turned (lathe) from a chamfered profile and, when `cut`, shows
// its section faces hatched (red for steel, gold for the piston).
//
// `scale` (default 10, so one stage unit is 10 cm) puts the metre-sized model in the stage's working range; every
// piece inside is in metres. Pure functions of their props (`t` in seconds drives the particles); no figure is typed.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { finish } from "../materials";
import { paintedIron } from "./materials";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const frac = (x: number) => x - Math.floor(x);
type P = [number, number]; // (radius, y) in metres

/** the hammer's and hole's numbers (metres) */
export const DTH = {
  /** hole radius, the rock column around it (radius, bottom, top) */
  hole: 0.085, rockR: 0.3, rockBottom: -0.16, rockTop: 1.42,
  /** bit: face y, head top, head radius, shank top (strike face) */
  face: 0.012, headTop: 0.097, headR: 0.0825, strike: 0.33,
  /** casing (wear sleeve): bottom, top, outer and inner radius */
  caseBottom: 0.2, caseTop: 1.18, caseR: 0.069, caseIn: 0.059,
  /** piston: bottom at the strike, its length and stroke */
  pistonLen: 0.3, stroke: 0.085,
  /** drill pipe radius and top of the drawn string */
  pipeR: 0.057, pipeTop: 1.72,
  /** the water-bearing layer (fractured zone) */
  wetY: [0.62, 0.95] as P,
};
export const DTH_SCALE = 10;
/** the piston's bottom face for `piston` 0 (on the bit) .. 1 (top of its stroke) */
export const pistonY = (piston: number) => DTH.strike + 0.001 + DTH.stroke * clamp01(piston);
/** the outer radius of the drill string at height y: the annulus runs from here to the hole wall */
export function stringR(y: number): number {
  if (y < DTH.headTop) return DTH.headR;
  if (y < DTH.caseBottom) return DTH.caseR;
  if (y < 1.34) return DTH.caseR;
  return DTH.pipeR;
}

// ---- geometry helpers --------------------------------------------------------------------------------------------

/** cut every corner of a closed profile by `b` (at most a third of either edge), so lathe normals read as a bevel */
function chamfer(pts: P[], b: number): P[] {
  const out: P[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i]!, a = pts[(i - 1 + n) % n]!, c = pts[(i + 1) % n]!;
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lc = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const ba = Math.min(b, la / 3), bc = Math.min(b, lc / 3);
    if (la < 1e-7 || lc < 1e-7) { out.push(p); continue; }
    out.push([p[0] + ((a[0] - p[0]) / la) * ba, p[1] + ((a[1] - p[1]) / la) * ba]);
    out.push([p[0] + ((c[0] - p[0]) / lc) * bc, p[1] + ((c[1] - p[1]) / lc) * bc]);
  }
  return out;
}
/** a thread's teeth along a face from y0 to y1, radius r (crest) and r - depth*dir (root) */
function thread(r: number, y0: number, y1: number, pitch: number, depth: number, dir = 1, taper = 0): P[] {
  const out: P[] = [];
  const n = Math.max(1, Math.round(Math.abs(y1 - y0) / pitch));
  for (let i = 0; i <= n * 2; i++) {
    const u = i / (n * 2), y = y0 + (y1 - y0) * u, rr = r + taper * u;
    out.push([i % 2 ? rr - depth * dir : rr, y]);
  }
  return out;
}
type UV = (r: number, y: number, phi: number, face: boolean) => [number, number];
function setUV(g: THREE.BufferGeometry, fn: UV, phiFace?: number) {
  const p = g.attributes.position!;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const [u, v] = phiFace === undefined ? fn(Math.hypot(x, z), y, Math.atan2(x, z), false) : fn(x, y, phiFace, true);
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

/** A turned part: `prof` (a closed (r, y) outline) revolved about y. `open` 0..π is the angle cut away toward the
 * viewer (+z); its two section faces are drawn in `sec`. */
const Turned: React.FC<{ prof: P[]; open?: number; mat: THREE.Material; sec?: THREE.Material; segs?: number; bev?: number; uv?: UV; shadow?: boolean }> = ({
  prof, open = 0, mat, sec, segs = 64, bev = 0.0012, uv, shadow = true,
}) => {
  const a = Math.round(Math.min(Math.PI, Math.max(0, open)) * 40) / 40;
  const { lathe, faces } = useMemo(() => {
    const pts = bev > 0 ? chamfer(prof, bev) : prof;
    const closed = [...pts, pts[0]!].map(([r, y]) => new THREE.Vector2(Math.max(0, r), y));
    const lathe = new THREE.LatheGeometry(closed, segs, a / 2, TAU - a);
    if (uv) setUV(lathe, uv);
    const faces: { g: THREE.BufferGeometry; rot: number }[] = [];
    if (a > 0.001) {
      for (const phi of [a / 2, TAU - a / 2]) {
        const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([r, y]) => new THREE.Vector2(r, y))));
        if (uv) setUV(g, uv, phi);
        faces.push({ g, rot: phi - Math.PI / 2 });
      }
    }
    return { lathe, faces };
  }, [prof, a, segs, bev, uv]);
  useLayoutEffect(() => () => { lathe.dispose(); faces.forEach((f) => f.g.dispose()); }, [lathe, faces]);
  return (
    <group>
      <mesh geometry={lathe} material={mat} castShadow={shadow} receiveShadow />
      {faces.map((f, i) => <mesh key={i} geometry={f.g} rotation-y={f.rot} material={sec ?? mat} receiveShadow />)}
    </group>
  );
};

type M4 = THREE.Matrix4;
const m4 = (p: [number, number, number], q: THREE.Quaternion = new THREE.Quaternion(), s: [number, number, number] = [1, 1, 1]) =>
  new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(...s));
const qE = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
/** instanced copies (one draw), with an optional colour per copy */
const Inst: React.FC<{ mats: M4[]; material: THREE.Material; children: React.ReactNode; shadow?: boolean; colors?: THREE.Color[] }> = ({ mats: ms, material, children, shadow = true, colors }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    ms.forEach((x, i) => m.setMatrixAt(i, x));
    colors?.forEach((c, i) => m.setColorAt(i, c));
    m.count = ms.length; m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!ms.length) return null;
  return <instancedMesh key={ms.length} ref={ref} args={[undefined, undefined, ms.length]} material={material} castShadow={shadow} receiveShadow frustumCulled={false}>{children}</instancedMesh>;
};

// ---- materials ---------------------------------------------------------------------------------------------------

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1]) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
/** a section hatch: the cut colour with thin diagonal lines, one tile = 3 cm */
const hatch = (base: string, line: string, dir: number) => canvasTex(128, 128, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = line; g.lineWidth = 5;
  for (let k = -1; k <= 1; k++) { g.beginPath(); if (dir > 0) { g.moveTo(k * 128, 128); g.lineTo(k * 128 + 128, 0); } else { g.moveTo(k * 128, 0); g.lineTo(k * 128 + 128, 128); } g.stroke(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = random(`h${base}${i}`) > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)"; g.fillRect(random(`hx${i}`) * 128, random(`hy${i}`) * 128, 2, 2); }
}, [1 / 0.03, 1 / 0.03]);

/** the rock column, top (canvas top) to bottom: weathered rock (murram), fractured basalt, the water-bearing fractured
 * zone, hard granite; v = 0 at the column's bottom */
const ROCK_H = DTH.rockTop - DTH.rockBottom;
const vOf = (y: number) => (y - DTH.rockBottom) / ROCK_H;
const rockTex = () => canvasTex(512, 2048, (g) => {
  const H = 2048, Y = (y: number) => (1 - vOf(y)) * H;
  const layers: { top: number; bottom: number; col: string; dots: string[]; big?: string[] }[] = [
    { top: DTH.rockTop, bottom: 1.2, col: "#8a6646", dots: ["#6e4f34", "#a37c58", "#5d4029", "#b89068"], big: ["#9a8f80", "#6b6358"] },
    { top: 1.2, bottom: DTH.wetY[1], col: "#55524f", dots: ["#3f3d3b", "#6a6662", "#2f2d2c", "#77716a"] },
    { top: DTH.wetY[1], bottom: DTH.wetY[0], col: "#8a7552", dots: ["#6b5636", "#a68f66", "#584530", "#c2ab7e"], big: ["#9c8f7a", "#5c5244", "#b7aa92", "#706252"] },
    { top: DTH.wetY[0], bottom: DTH.rockBottom, col: "#a2948c", dots: ["#2d2a2a", "#d9cfc6", "#c49a8a", "#6e6560", "#e8e2da"] },
  ];
  layers.forEach((l, i) => {
    const y0 = Y(l.top), y1 = Y(l.bottom);
    g.fillStyle = l.col; g.fillRect(0, y0, 512, y1 - y0 + 2);
    g.save(); g.beginPath(); g.rect(0, y0, 512, y1 - y0); g.clip();
    for (let k = 0; k < 30; k++) { // broad tonal patches
      const x = random(`rp${i}${k}`) * 512, y = y0 + random(`rq${i}${k}`) * (y1 - y0), r = 40 + random(`rr${i}${k}`) * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, random(`rc${i}${k}`) > 0.5 ? "rgba(255,250,240,0.12)" : "rgba(20,15,10,0.14)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    const n = Math.round((y1 - y0) * 14);
    for (let k = 0; k < n; k++) {
      g.fillStyle = l.dots[k % l.dots.length]!; g.globalAlpha = 0.55 + random(`ra${i}${k}`) * 0.45;
      const s = i === 3 ? 1.5 + random(`rs${i}${k}`) * 3.5 : 1 + random(`rs${i}${k}`) * 2.5;
      g.beginPath(); g.ellipse(random(`rx${i}${k}`) * 512, y0 + random(`ry${i}${k}`) * (y1 - y0), s * (i === 3 ? 0.9 : 0.6), s * 0.55, random(`ro${i}${k}`) * 3, 0, TAU); g.fill();
    }
    if (l.big) for (let k = 0; k < (y1 - y0) / 6; k++) { // gravel and fragments
      const x = random(`bx${i}${k}`) * 512, y = y0 + random(`by${i}${k}`) * (y1 - y0), r = 4 + random(`br${i}${k}`) * 11;
      g.globalAlpha = 0.9; g.fillStyle = l.big[k % l.big.length]!;
      g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r * 0.2, y - r * 0.8); g.lineTo(x + r, y - r * 0.3); g.lineTo(x + r * 0.6, y + r * 0.7); g.lineTo(x - r * 0.5, y + r * 0.6); g.closePath(); g.fill();
      g.strokeStyle = "rgba(20,15,10,0.45)"; g.lineWidth = 1.5; g.stroke();
    }
    g.globalAlpha = 1;
    if (i === 1 || i === 2) { // joints and fractures
      g.strokeStyle = "rgba(15,12,10,0.6)"; g.lineWidth = i === 2 ? 3 : 2;
      for (let k = 0; k < (i === 2 ? 22 : 10); k++) {
        let x = random(`jx${i}${k}`) * 512, y = y0 + random(`jy${i}${k}`) * (y1 - y0);
        g.beginPath(); g.moveTo(x, y);
        for (let s = 0; s < 6; s++) { x += 15 + random(`js${i}${k}${s}`) * 30; y += (random(`jt${i}${k}${s}`) - 0.5) * 26; g.lineTo(x, y); }
        g.stroke();
      }
    }
    g.restore();
    // the wavy contact between layers
    g.strokeStyle = "rgba(15,10,5,0.55)"; g.lineWidth = 3; g.beginPath();
    for (let x = 0; x <= 512; x += 12) g.lineTo(x, y1 + Math.sin(x * 0.025 + i * 2) * 9 + (random(`ct${i}${x}`) - 0.5) * 5);
    g.stroke();
  });
}, [1, 1]);

/** turned steel: fine lathe rings (v runs along the profile), a few deeper tool marks, scuffs and scratches round the
 * part, darker handling wear and, with `rust`, rust bloom and pitting; `band` paints a maker's band with stamped marks */
const turnedTex = (base: string, seed: string, o: { rust?: number; scuff?: number; band?: [number, number, string] } = {}) => canvasTex(512, 1024, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 1024);
  for (let y = 0; y < 1024; y += 2) { const v = random(`${seed}l${y}`); g.fillStyle = v > 0.5 ? `rgba(255,255,255,${0.03 + v * 0.06})` : `rgba(0,0,0,${0.03 + v * 0.07})`; g.fillRect(0, y, 512, 1 + Math.round(v)); }
  for (let i = 0; i < 14; i++) { const y = random(`${seed}t${i}`) * 1024; g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, y, 512, 2); g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(0, y + 2, 512, 1); }
  for (let i = 0; i < 26; i++) { // broad wear patches
    const x = random(`${seed}wx${i}`) * 512, y = random(`${seed}wy${i}`) * 1024, r = 30 + random(`${seed}wr${i}`) * 90;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, random(`${seed}wc${i}`) > 0.45 ? "rgba(20,18,15,0.22)" : "rgba(255,255,250,0.16)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const sc = Math.round(220 * (o.scuff ?? 1));
  for (let i = 0; i < sc; i++) { // scratches, mostly round the part (along u)
    const x = random(`${seed}sx${i}`) * 512, y = random(`${seed}sy${i}`) * 1024, l = 8 + random(`${seed}sl${i}`) * 60, a = (random(`${seed}sa${i}`) - 0.5) * 0.7;
    g.strokeStyle = random(`${seed}sc${i}`) > 0.5 ? "rgba(255,255,255,0.35)" : "rgba(10,10,10,0.3)"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  if (o.rust) for (let i = 0; i < 160 * o.rust; i++) {
    const x = random(`${seed}rx${i}`) * 512, y = random(`${seed}ry${i}`) * 1024, r = 2 + random(`${seed}rr${i}`) * 9;
    g.fillStyle = ["rgba(122,64,30,0.55)", "rgba(90,50,26,0.5)", "rgba(150,86,40,0.4)"][i % 3]!;
    g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, TAU); g.fill();
  }
  if (o.band) { const [a, b, col] = o.band; g.fillStyle = col; g.fillRect(0, a * 1024, 512, (b - a) * 1024);
    for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(20,20,20,0.55)"; g.fillRect(random(`${seed}bx${i}`) * 512, (a + random(`${seed}by${i}`) * (b - a)) * 1024, 2 + random(`${seed}bw${i}`) * 4, 3); }
    for (let x = 30; x < 512; x += 64) { g.fillStyle = "rgba(25,25,25,0.75)"; for (let k = 0; k < 5; k++) g.fillRect(x + k * 7, ((a + b) / 2) * 1024 - 5, 5, 10); }
  }
}, [1, 1]);

let _m: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const std = (o: THREE.MeshStandardMaterialParameters, hint?: Parameters<typeof finish>[1]) => finish(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o }), hint);
  const rockMap = rockTex();
  const pipeMap = paintedIron("#34373b", "dthpipe");
  return {
    casing: std({ map: turnedTex("#8c9194", "cs", { rust: 0.6, band: [0.3, 0.36, "#d4a12a"] }), metalness: 0.8, roughness: 0.4 }, "metal"),
    sub: std({ map: turnedTex("#3f4a57", "sb", { scuff: 1.4 }), metalness: 0.75, roughness: 0.38 }, "metal"),
    driveSub: std({ map: turnedTex("#4b4f55", "ds", { rust: 0.3 }), metalness: 0.8, roughness: 0.42 }, "metal"),
    bit: std({ map: turnedTex("#7a6650", "bh", { scuff: 1.6, rust: 0.2 }), metalness: 0.75, roughness: 0.42 }, "metal"),
    bitFace: std({ color: "#6a5d4c", metalness: 0.7, roughness: 0.55 }, "metal"),
    shank: std({ map: turnedTex("#aeb3b6", "sk", { scuff: 0.8 }), metalness: 0.9, roughness: 0.26 }, "metal"),
    carbide: std({ color: "#c3c6c9", metalness: 0.55, roughness: 0.2 }, "metal"),
    piston: std({ map: turnedTex("#dfe3e6", "ps", { scuff: 0.4 }), metalness: 1, roughness: 0.14 }, "chrome"),
    liner: std({ map: turnedTex("#a2a7ab", "ln", { scuff: 0.6 }), metalness: 0.9, roughness: 0.28 }, "metal"),
    bush: std({ color: "#a7aaa0", metalness: 0.85, roughness: 0.3 }, "metal"),
    bronze: std({ color: "#d08d3c", metalness: 0.9, roughness: 0.3 }, "metal"),
    nylon: std({ color: "#ece7da", metalness: 0, roughness: 0.45 }, "plastic"),
    poppet: std({ color: "#8a3220", metalness: 0, roughness: 0.65 }, "rubber"),
    spring: std({ color: "#3f4347", metalness: 0.9, roughness: 0.3 }, "metal"),
    pipe: std({ map: pipeMap, color: "#ffffff", metalness: 0.5, roughness: 0.55 }, "paint"),
    dark: new THREE.MeshStandardMaterial({ color: "#0d0d0e", roughness: 0.9 }),
    secRed: new THREE.MeshStandardMaterial({ map: hatch("#c64a33", "#8e2d1d", 1), roughness: 0.6, side: THREE.DoubleSide }),
    secRed2: new THREE.MeshStandardMaterial({ map: hatch("#b9432f", "#7f2617", -1), roughness: 0.6, side: THREE.DoubleSide }),
    secGold: new THREE.MeshStandardMaterial({ map: hatch("#e0a93c", "#a8741c", -1), roughness: 0.5, side: THREE.DoubleSide }),
    secGrey: new THREE.MeshStandardMaterial({ map: hatch("#8f9aa6", "#5d6772", 1), roughness: 0.55, side: THREE.DoubleSide }),
    secPipe: new THREE.MeshStandardMaterial({ map: hatch("#a8432f", "#6a2414", 1), roughness: 0.6, side: THREE.DoubleSide }),
    timber: finish(new THREE.MeshStandardMaterial({ map: turnedTex("#7a5636", "tb", { scuff: 2 }), roughness: 0.85 }), "clay"),
    dust: new THREE.MeshStandardMaterial({ color: "#d9d2c8", roughness: 0.9, transparent: true, opacity: 0.55, depthWrite: false }),
    rock: finish(new THREE.MeshStandardMaterial({ map: rockMap, roughness: 0.95, side: THREE.DoubleSide }), "concrete"),
    rockCut: finish(new THREE.MeshStandardMaterial({ map: rockMap, roughness: 0.9, side: THREE.DoubleSide }), "clay"),
    chip: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, flatShading: true }),
    air: new THREE.MeshStandardMaterial({ color: "#e4f6ff", emissive: "#6cc8ff", emissiveIntensity: 0.7, roughness: 0.2, transparent: true, opacity: 0.85 }),
    water: new THREE.MeshPhysicalMaterial({ color: "#3a9fe0", emissive: "#0d4f86", emissiveIntensity: 0.5, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 }),
  };
}
const useMats = () => { if (!_m) _m = makeMats(); return _m; };

// ---- profiles (metres) -------------------------------------------------------------------------------------------

const P_SHANK: P[] = [
  [0.0, DTH.headTop - 0.004], [0.05, DTH.headTop - 0.004], [0.05, 0.13], [0.048, 0.13], [0.048, 0.235], [0.046, 0.238],
  [0.046, 0.272], [0.0525, 0.276], [0.0525, DTH.strike - 0.004], [0.049, DTH.strike], [0.0, DTH.strike],
];
const P_DRIVESUB: P[] = [
  [0.054, 0.1], [DTH.caseR, 0.1], [DTH.caseR, DTH.caseBottom], [0.0595, DTH.caseBottom + 0.002],
  ...thread(0.0595, DTH.caseBottom + 0.004, 0.243, 0.008, 0.0032), [0.057, 0.245], [0.054, 0.245],
];
const P_RING: P[] = [[0.0472, 0.246], [0.0588, 0.246], [0.0588, 0.274], [0.0472, 0.274]];
const P_BUSH: P[] = [[0.0347, 0.34], [0.0588, 0.34], [0.0588, 0.46], [0.0347, 0.46]];
const P_CASING: P[] = [
  [DTH.caseIn, DTH.caseBottom], [DTH.caseR + 0.0008, DTH.caseBottom], [DTH.caseR + 0.0008, DTH.caseBottom + 0.05], [DTH.caseR, DTH.caseBottom + 0.053],
  [DTH.caseR, DTH.caseTop], [DTH.caseIn, DTH.caseTop],
];
/** the liner in three rings with the two port gaps between them; OD clear of the casing = the air passage */
const LINER: [number, number][] = [[0.46, 0.6], [0.615, 0.8], [0.815, 0.955]];
const P_LINERS: P[][] = LINER.map(([a, b]) => [[0.0545, a], [0.0565, a], [0.0565, b], [0.0545, b]]);
const P_DIST: P[] = [[0.0147, 0.955], [0.0565, 0.955], [0.0565, 1.03], [0.04, 1.03], [0.04, 1.01], [0.0147, 1.01]];
const P_VALVEBODY: P[] = [[0.04, 1.03], [0.0565, 1.03], [0.0565, 1.098], [0.04, 1.098]];
const P_FEED: P[] = [[0.0102, 0.58], [0.0145, 0.58], [0.0145, 0.995], [0.0102, 0.995]];
const P_TOPSUB: P[] = [
  [0.022, 1.1], [0.0585, 1.1], ...thread(0.0585, 1.104, 1.176, 0.008, 0.0032), [DTH.caseR, 1.18], [DTH.caseR, 1.215],
  [0.0655, 1.218], [0.0655, 1.226], [DTH.caseR, 1.229], [DTH.caseR, 1.33], [0.064, 1.34], [0.0405, 1.34],
  ...thread(0.0405, 1.334, 1.25, 0.0065, -0.0025, 1, -0.006), [0.03, 1.245], [0.022, 1.24],
];
const P_PIPE: P[] = [
  [0.025, 1.252], [0.0335, 1.252], ...thread(0.0335, 1.256, 1.336, 0.0065, -0.0025, 1, 0.006).map(([r, y]) => [r - 0.0006, y] as P),
  [0.04, 1.341], [DTH.pipeR, 1.341], [DTH.pipeR, 1.46], [0.0585, 1.463], [0.0585, 1.472], [DTH.pipeR, 1.475], [DTH.pipeR, DTH.pipeTop],
  [0.05, DTH.pipeTop], [0.05, 1.49], [0.025, 1.47],
];
const P_FOOT: P[] = [[0.0095, DTH.strike - 0.01], [0.0138, DTH.strike - 0.01], [0.0138, 0.392], [0.0125, 0.396], [0.0095, 0.396]];
/** the free piston, from its bottom face: a stem in the guide bush, the land in the liner, an upper stem; bored through */
const P_PISTON: P[] = [
  [0.0152, 0], [0.031, 0], [0.034, 0.004], [0.034, 0.128], [0.038, 0.132], [0.038, 0.15], [0.054, 0.163], [0.054, 0.188],
  [0.0515, 0.191], [0.0515, 0.199], [0.054, 0.202], [0.054, 0.226], [0.0515, 0.229], [0.0515, 0.236], [0.054, 0.239], [0.054, 0.25],
  [0.0445, 0.262], [0.0445, 0.276], [0.042, 0.279], [0.042, 0.285], [0.0445, 0.288], [0.0445, 0.296], [0.041, DTH.pistonLen], [0.0152, DTH.pistonLen],
];
const P_POPPET: P[] = [[0, 1.036], [0.008, 1.036], [0.008, 1.062], [0.026, 1.066], [0.026, 1.074], [0.02, 1.082], [0, 1.082]];
const P_SEAT: P[] = [[0.0215, 1.084], [0.04, 1.084], [0.04, 1.1], [0.0215, 1.1]];

/** the bit head's outline: a circle with four U-shaped exhaust flutes */
const FLUTES = 4, FLUTE_AT = Math.PI / 4;
function headShape(): THREE.Shape {
  const s = new THREE.Shape();
  const n = 192, R = DTH.headR - 0.004;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    let d = 0;
    for (let k = 0; k < FLUTES; k++) {
      let da = Math.abs(((a - (FLUTE_AT + (k * TAU) / FLUTES)) % TAU + TAU) % TAU);
      da = Math.min(da, TAU - da);
      const w = 0.17;
      if (da < w) d = Math.max(d, Math.sqrt(1 - (da / w) ** 2) * 0.0125);
    }
    const r = R - d;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return s;
}
/** the shank's splines: 12 trapezoid teeth */
function splineShape(): THREE.Shape {
  const s = new THREE.Shape();
  const n = 12, ro = 0.0532, ri = 0.0482;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU, w = TAU / n;
    const pts: [number, number][] = [[a, ri], [a + w * 0.18, ro], [a + w * 0.5, ro], [a + w * 0.68, ri]];
    pts.forEach(([b, r], j) => (k === 0 && j === 0 ? s.moveTo(Math.cos(b) * r, Math.sin(b) * r) : s.lineTo(Math.cos(b) * r, Math.sin(b) * r)));
  }
  s.closePath();
  return s;
}

// ---- the hammer --------------------------------------------------------------------------------------------------

/** a point on the hammer's inner air path for lane offset `u` 0..1 at `s` 0..1 along it */
type Node = [number, number, number]; // rmin, rmax, y
const FEED_PATH: Node[] = [
  [0.004, 0.044, DTH.pipeTop], [0.004, 0.044, 1.36], [0.003, 0.018, 1.3], [0.003, 0.018, 1.112], [0.028, 0.035, 1.07],
  [0.02, 0.034, 1.04], [0.003, 0.008, 0.99], [0.002, 0.008, 0.6], [0.002, 0.011, 0.52], [0.002, 0.008, DTH.strike + 0.05],
];
const DRIVE_PATH: Node[] = [
  [0.004, 0.044, DTH.pipeTop], [0.004, 0.044, 1.36], [0.003, 0.018, 1.3], [0.003, 0.018, 1.112], [0.03, 0.036, 1.075],
  [0.0572, 0.0582, 1.04], [0.0572, 0.0582, 0.82], [0.05, 0.054, 0.805], [0.046, 0.052, 0.78],
];
export const EXHAUST_PATH: Node[] = [
  [0.026, 0.034, DTH.face - 0.002], [0.07, 0.08, 0.005], [0.075, 0.0835, 0.03], [0.074, 0.0835, DTH.headTop + 0.01],
  [0.0715, 0.0835, DTH.caseBottom], [0.0715, 0.0835, 1.33], [0.06, 0.0835, 1.37], [0.06, 0.0835, DTH.rockTop], [0.06, 0.12, DTH.pipeTop],
];
function along(path: Node[], u: number, s: number): [number, number, number] {
  const pts = path.map(([a, b, y]) => [a + (b - a) * u, y] as P);
  const len: number[] = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const L = len[len.length - 1]!, d = clamp01(s) * L;
  let i = 1;
  while (i < len.length - 1 && len[i]! < d) i++;
  const k = (d - len[i - 1]!) / Math.max(1e-6, len[i]! - len[i - 1]!);
  return [pts[i - 1]![0] + (pts[i]![0] - pts[i - 1]![0]) * k, pts[i - 1]![1] + (pts[i]![1] - pts[i - 1]![1]) * k, L];
}
const pathLen = (path: Node[]) => along(path, 0.5, 1)[2];
/** streaks of round air bubbles: a head and two smaller ones behind it, back half only (seen through the cut) */
function airStreaks(path: Node[], n: number, t: number, speed: number, seed: string, size: number, fade = 1): M4[] {
  const out: M4[] = [];
  const L = pathLen(path);
  for (let i = 0; i < n; i++) {
    const u = random(`${seed}u${i}`), phi = Math.PI * (0.56 + 0.88 * random(`${seed}p${i}`));
    const v = speed * (0.8 + 0.4 * random(`${seed}v${i}`));
    const s0 = frac(random(`${seed}s${i}`) + (t * v) / L);
    for (let k = 0; k < 3; k++) {
      const s = s0 - (k * 0.012 * size) / 0.003 / L * 0.6;
      if (s < 0) continue;
      const [r, y] = along(path, u, s);
      const sc = size * (1 - k * 0.28) * (s > 0.97 ? (1 - s) / 0.03 : 1) * fade;
      out.push(m4([Math.sin(phi) * r, y, Math.cos(phi) * r], undefined, [sc, sc, sc]));
    }
  }
  return out;
}

/** The button bit alone, buttons at y = 0, shank up: the head (heat-tinted) with four exhaust flutes, the carbide face
 * buttons and the tilted gauge row, two flushing holes with rims and the grooves from them to the flutes, the bright
 * splined shank with its retaining collar and, with `foot`, the white nylon foot valve on the strike face. Lay it on
 * a bench or the ground to show its face (`rotation-x` -π/2 points the face at +z). */
export const ButtonBit: React.FC<{ spin?: number; foot?: boolean; footOpen?: number }> = ({ spin = 0, foot = true, footOpen = 0 }) => {
  const M = useMats();
  const head = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(headShape(), { depth: DTH.headTop - DTH.face - 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.0045, bevelSegments: 3, curveSegments: 4 });
    g.rotateX(Math.PI / 2); // extrude +z → -y; shape y → z
    g.translate(0, DTH.headTop - 0.01, 0);
    return g;
  }, []);
  const splines = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(splineShape(), { depth: 0.1, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0008, bevelSegments: 1 });
    g.rotateX(-Math.PI / 2); g.translate(0, 0.133, 0);
    return g;
  }, []);
  // carbide buttons: an inner ring and a middle ring on the face, and the gauge row on the chamfer, tilted out
  const buttons = useMemo(() => {
    const face: M4[] = [], gauge: M4[] = [];
    const near = (a: number, f: number, w: number) => Math.abs(Math.atan2(Math.sin(a - f), Math.cos(a - f))) < w;
    const flute = (a: number, w: number) => Array.from({ length: FLUTES }, (_, k) => FLUTE_AT + (k * TAU) / FLUTES).some((f) => near(a, f, w));
    for (let k = 0; k < 4; k++) { const a = (k / 4) * TAU + 0.4; face.push(m4([Math.cos(a) * 0.016, DTH.face, Math.sin(a) * 0.016], qE(Math.PI, 0, 0))); }
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU + 0.12; if (near(a, FLUTE_AT, 0.28) || near(a, FLUTE_AT + Math.PI, 0.28)) continue; face.push(m4([Math.cos(a) * 0.043, DTH.face, Math.sin(a) * 0.043], qE(Math.PI, 0, 0))); }
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU + 0.1;
      if (flute(a, 0.2)) continue;
      const r = DTH.headR - 0.0085, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a) * 0.7, -0.72, Math.sin(a) * 0.7).normalize());
      gauge.push(m4([Math.cos(a) * r, DTH.face + 0.0055, Math.sin(a) * r], q));
    }
    return { face, gauge };
  }, []);
  // the two flushing holes (in line with two flutes) and the grooves from them out to those flutes
  const holes = useMemo(() => [0, Math.PI].map((d) => { const a = FLUTE_AT + d; return { a, p: [Math.cos(a) * 0.03, DTH.face, Math.sin(a) * 0.03] as [number, number, number] }; }), []);
  return (
    <group>
    {/* the foot valve turns with the bit but is round, so it is drawn unturned (its cut stays toward the viewer) */}
    {foot && <Turned prof={P_FOOT} mat={M.nylon} open={footOpen} sec={M.nylon} bev={0.0006} />}
    <group rotation-y={spin}>
      <mesh geometry={head} material={[M.bitFace, M.bit]} castShadow receiveShadow />
      <Inst mats={buttons.face} material={M.carbide}><sphereGeometry args={[0.0068, 18, 9, 0, TAU, 0, Math.PI / 2]} /></Inst>
      <Inst mats={buttons.gauge} material={M.carbide}><sphereGeometry args={[0.0078, 18, 9, 0, TAU, 0, Math.PI / 2]} /></Inst>
      {holes.map((h, i) => (
        <group key={i}>
          {/* the hole: a dark bore, a raised rim round it, and the groove (a dark channel with raised lips) to the flute */}
          <mesh position={[h.p[0], DTH.face - 0.0012, h.p[2]]} rotation-x={Math.PI / 2} material={M.dark}><circleGeometry args={[0.0072, 24]} /></mesh>
          <mesh position={[h.p[0], DTH.face - 0.0008, h.p[2]]} rotation-x={Math.PI / 2} material={M.bitFace}><torusGeometry args={[0.0078, 0.0014, 8, 24]} /></mesh>
          <group position={[Math.cos(h.a) * 0.049, DTH.face, Math.sin(h.a) * 0.049]} rotation-y={-h.a}>
            <mesh position={[0, -0.0012, 0]} material={M.dark}><boxGeometry args={[0.03, 0.0006, 0.0075]} /></mesh>
            {[-1, 1].map((sd) => <mesh key={sd} position={[0, -0.0009, sd * 0.0045]} material={M.bitFace}><boxGeometry args={[0.03, 0.0018, 0.0016]} /></mesh>)}
          </group>
        </group>
      ))}
      <Turned prof={P_SHANK} mat={M.shank} bev={0.0015} />
      <mesh geometry={splines} material={M.shank} castShadow />
    </group>
    </group>
  );
};

/** A spare button bit lying on its side on the ground (y = 0), face toward +z, its shank resting on a timber block:
 * the bit's face shown plain to see. `at` is the face centre on the ground (metres); `spin` turns it on its axis. */
export const SpareBit: React.FC<{ at?: [number, number]; spin?: number }> = ({ at = [0, 0], spin = 0 }) => {
  const M = useMats();
  const h = DTH.headR - 0.053;
  return (
    <group position={[at[0], 0, at[1]]}>
      <group position={[0, DTH.headR, 0]} rotation-x={-Math.PI / 2}><ButtonBit spin={spin} /></group>
      <mesh position={[0, h / 2, -0.27]} material={M.timber} castShadow receiveShadow><boxGeometry args={[0.13, h, 0.06]} /></mesh>
    </group>
  );
};

/** The DTH hammer and its button bit, bottom of the bit's buttons at y = 0 (on the hole bottom), with the drill
 * pipe's lowest joint above it. `cut` 0..1 opens the near side of every part (0.5 a 90° window, 1 the whole near
 * half; the bit stays whole, it turns); `piston` 0 (striking the bit) .. 1 (top of the stroke); `spin` the bit's
 * turn (radians); `air` 0..1 the air in the pipe, check valve, chambers and feed tube (round bubbles; drawn when
 * cut); `t` seconds for their motion; `pipe` shows the drill pipe joint; `lift` metres the whole string is raised off
 * the hole bottom (flushing). */
export const DthHammer: React.FC<{ cut?: number; piston?: number; spin?: number; air?: number; t?: number; pipe?: boolean; lift?: number }> = ({
  cut = 1, piston = 0, spin = 0, air = 0, t = 0, pipe = true, lift = 0,
}) => {
  const M = useMats();
  const open = Math.PI * clamp01(cut);
  const y0 = pistonY(piston);
  const pistonProf = useMemo(() => P_PISTON.map(([r, y]) => [r, y + y0] as P), [y0]);
  const poppetDrop = Math.round(0.007 * clamp01(air * 1.5) * 4000) / 4000;
  const spring = useMemo(() => {
    const pts: THREE.Vector3[] = [], top = 1.064 - poppetDrop;
    for (let i = 0; i <= 160; i++) { const u = i / 160, a = u * TAU * 5.5; pts.push(new THREE.Vector3(Math.cos(a) * 0.0165, 1.0125 + u * (top - 1.0125), Math.sin(a) * 0.0165)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.0021, 8, false);
  }, [poppetDrop]);
  const poppetProf = useMemo(() => P_POPPET.map(([r, y]) => [r, y - poppetDrop] as P), [poppetDrop]);
  // the air in the two chambers: the upper one fills as the piston rises (it drives the blow), the lower one as it falls
  const landTop = y0 + 0.25, landBot = y0 + 0.15, top = y0 + DTH.pistonLen;
  const upperProf = useMemo<P[]>(() => [[0.0449, landTop + 0.012], [0.0541, landTop + 0.002], [0.0541, 0.952], [0.0148, 0.952], [0.0148, top + 0.002], [0.0449, top + 0.002]], [landTop, top]);
  const lowerProf = useMemo<P[]>(() => [[0.0385, 0.463], [0.0541, 0.463], [0.0541, landBot + 0.011], [0.0385, landBot - 0.002]], [landBot]);
  const chamberM = useMemo(() => [0, 1].map(() => new THREE.MeshBasicMaterial({ color: "#5cc0ff", transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide })), []);
  chamberM[0]!.opacity = 0.03 + 0.16 * air * clamp01(piston);
  chamberM[1]!.opacity = 0.03 + 0.16 * air * (1 - clamp01(piston));
  const showAir = air > 0.01 && cut > 0.2;
  const bubbles = useMemo(() => showAir ? [...airStreaks(FEED_PATH, Math.round(70 * air), t, 0.9, "fd", 0.0026), ...airStreaks(DRIVE_PATH, Math.round(26 * air), t, 0.7, "dv", 0.0012)] : [], [showAir, air, t]);
  return (
    <group position-y={lift}>
      <ButtonBit spin={spin} footOpen={open} />
      {/* drive sub, retaining ring, guide bush, casing (with its hardened wear band at the foot), liner rings, distributor,
          valve body, feed tube, top sub */}
      <Turned prof={P_DRIVESUB} mat={M.driveSub} open={open} sec={M.secRed2} />
      <Turned prof={P_RING} mat={M.bronze} open={open} sec={M.bronze} bev={0.0008} />
      <Turned prof={P_BUSH} mat={M.bush} open={open} sec={M.secGrey} />
      <Turned prof={P_CASING} mat={M.casing} open={open} sec={M.secRed} />
      {P_LINERS.map((p, i) => <Turned key={i} prof={p} mat={M.liner} open={open} sec={M.secGrey} bev={0.0006} />)}
      <Turned prof={P_DIST} mat={M.sub} open={open} sec={M.secRed2} />
      <Turned prof={P_VALVEBODY} mat={M.liner} open={open} sec={M.secGrey} />
      <Turned prof={P_SEAT} mat={M.bronze} open={open} sec={M.bronze} bev={0.0008} />
      <Turned prof={P_FEED} mat={M.liner} open={open} sec={M.secGrey} bev={0.0006} />
      <Turned prof={P_TOPSUB} mat={M.sub} open={open} sec={M.secRed2} />
      {/* the check valve: poppet (open with the air on) and its spring */}
      <Turned prof={poppetProf} mat={M.poppet} open={open} sec={M.poppet} bev={0.001} />
      <mesh geometry={spring} material={M.spring} castShadow />
      {/* the free piston */}
      <Turned prof={pistonProf} mat={M.piston} open={open} sec={M.secGold} bev={0.0012} />
      {/* the air in the chambers, and bubbles along the feed and drive paths */}
      {showAir && <Turned prof={upperProf} mat={chamberM[0]!} open={open} bev={0} shadow={false} />}
      {showAir && <Turned prof={lowerProf} mat={chamberM[1]!} open={open} bev={0} shadow={false} />}
      {bubbles.length > 0 && <Inst mats={bubbles} material={M.air} shadow={false}><sphereGeometry args={[1, 10, 8]} /></Inst>}
      {pipe && <Turned prof={P_PIPE} mat={M.pipe} open={open} sec={M.secPipe} />}
    </group>
  );
};

// ---- the bore -----------------------------------------------------------------------------------------------------

const P_ROCK: P[] = [
  [DTH.hole, DTH.rockTop], [DTH.rockR, DTH.rockTop], [DTH.rockR, DTH.rockBottom], [0, DTH.rockBottom], [0, -0.004],
  [0.03, -0.003], [0.06, 0.0], [0.075, 0.004], [DTH.hole - 0.002, 0.012], [DTH.hole, 0.02],
];
const rockUV: UV = (r, y, phi, face) => {
  if (face) return [r / 0.47, vOf(y)];
  // the column's flat top and bottom: mapped across, inside their own layer's band
  if (r < DTH.hole - 0.0015 && y < 0.03) { // the hole's crushed floor, mapped across in the granite
    const x = Math.sin(phi) * r, z = Math.cos(phi) * r;
    return [x / 0.47, vOf(y) + z * 0.4];
  }
  if (Math.abs(y - DTH.rockTop) < 1e-6 || Math.abs(y - DTH.rockBottom) < 1e-6) {
    const x = Math.sin(phi) * r, z = Math.cos(phi) * r;
    return [x / 0.47, y > 0 ? 0.93 + z * 0.18 : 0.06 + z * 0.15];
  }
  return [(phi / TAU) * 4, vOf(y)];
};

/** The rock around the hole, cut open toward the viewer (`cut` 0..1, default fully): a column of weathered rock,
 * fractured basalt, the water-bearing zone and hard granite, the hole's crushed floor; `chips` 0..1 rock chips blown
 * up the annulus (and lying on the floor); `air` 0..1 the exhaust air streaming up outside the hammer; `wet` 0..1
 * water seeping from the water-bearing layer, its wet sheen, and water drops carried up with the air; `t` seconds. */
export const BoreSection: React.FC<{ cut?: number; chips?: number; air?: number; wet?: number; t?: number }> = ({ cut = 1, chips = 0, air = 0, wet = 0, t = 0 }) => {
  const M = useMats();
  const open = Math.PI * clamp01(cut);
  const wetM = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#13212a", roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), []);
  wetM.opacity = 0.62 * clamp01(wet);
  const wetBand = useMemo<P[]>(() => [[DTH.hole - 0.0004, DTH.wetY[0]], [DTH.rockR + 0.0004, DTH.wetY[0]], [DTH.rockR + 0.0004, DTH.wetY[1]], [DTH.hole - 0.0004, DTH.wetY[1]]], []);
  const chipSet = useMemo(() => {
    const n = Math.round(320 * clamp01(chips)), mats: M4[] = [], cols: THREE.Color[] = [];
    const tones = ["#cfc3b9", "#9d948e", "#4a4542", "#e6ddd3", "#c4a597", "#8a7f76"];
    const L = pathLen(EXHAUST_PATH);
    for (let i = 0; i < n; i++) {
      const u = random(`cu${i}`), phi = Math.PI * (0.36 + 1.28 * random(`cp${i}`));
      const s = frac(random(`cs${i}`) + (t * 0.45 * (0.6 + 0.8 * random(`cv${i}`))) / L);
      const [r, y] = along(EXHAUST_PATH, u, s);
      const sz = 0.0028 + random(`cz${i}`) * 0.004;
      mats.push(m4([Math.sin(phi) * r, y, Math.cos(phi) * r], qE(random(`ra${i}`) * 6, random(`rb${i}`) * 6 + t * 8 * random(`rw${i}`), random(`rc${i}`) * 6), [sz, sz * (0.5 + random(`ry${i}`) * 0.5), sz * (0.6 + random(`rz${i}`) * 0.4)]));
      cols.push(new THREE.Color(tones[i % tones.length]!));
    }
    // crushed rock lying on the floor round the bit
    const m = Math.round(90 * clamp01(chips * 1.4));
    for (let i = 0; i < m; i++) {
      const phi = Math.PI * (0.5 + random(`fp${i}`)), r = 0.02 + random(`fr${i}`) * 0.064, sz = 0.0015 + random(`fz${i}`) * 0.003;
      mats.push(m4([Math.sin(phi) * r, 0.001 + r * 0.12 + sz * 0.4, Math.cos(phi) * r], qE(random(`fa${i}`) * 6, random(`fb${i}`) * 6, 0), [sz, sz * 0.6, sz]));
      cols.push(new THREE.Color(tones[(i + 2) % tones.length]!));
    }
    return { mats, cols };
  }, [chips, t]);
  // rock dust: soft round puffs riding up the annulus with the chips
  const dustSet = useMemo(() => {
    const n = Math.round(70 * clamp01(chips)), out: M4[] = [], L = pathLen(EXHAUST_PATH);
    for (let i = 0; i < n; i++) {
      const phi = Math.PI * (0.4 + 1.2 * random(`dp${i}`)), s = frac(random(`ds${i}`) + (t * 0.8) / L);
      const [r, y] = along(EXHAUST_PATH, random(`du${i}`), s);
      const sz = (0.004 + random(`dz${i}`) * 0.004) * Math.min(1, (1 - s) * 8);
      out.push(m4([Math.sin(phi) * r, y, Math.cos(phi) * r], undefined, [sz, sz * 1.6, sz]));
    }
    return out;
  }, [chips, t]);
  // water on the cut faces of the water-bearing layer: beads that glisten, and trickles running down from its joints
  const faceWater = useMemo(() => {
    if (wet < 0.01) return [];
    const out: M4[] = [];
    const faces = [open / 2 - 0.0, TAU - open / 2];
    const on = (r: number, y: number, k: number, sz: number, sy = 1) => {
      const phi = faces[k]! + (k === 0 ? -1 : 1) * (0.0016 / r);
      out.push(m4([Math.sin(phi) * r, y, Math.cos(phi) * r], undefined, [sz, sz * sy, sz]));
    };
    for (let i = 0; i < Math.round(140 * wet); i++) on(DTH.hole + 0.004 + random(`gb${i}`) * (DTH.rockR - DTH.hole - 0.01), DTH.wetY[0] + random(`gy${i}`) * (DTH.wetY[1] - DTH.wetY[0]), i % 2, 0.0011 + random(`gz${i}`) * 0.0016);
    for (let i = 0; i < Math.round(36 * wet); i++) {
      const r = DTH.hole + 0.006 + random(`tr${i}`) * (DTH.rockR - DTH.hole - 0.02), y1 = DTH.wetY[0] + random(`ty${i}`) * (DTH.wetY[1] - DTH.wetY[0]);
      const s = frac(random(`ts${i}`) + t * 0.35), y = y1 - s * 0.16;
      for (let k = 0; k < 4; k++) on(r, y + k * 0.004, i % 2, (0.0024 - k * 0.0004) * (s > 0.9 ? (1 - s) * 10 : 1), 1.3);
    }
    return out;
  }, [wet, t, open]);
  const airSet = useMemo(() => air > 0.01 ? airStreaks(EXHAUST_PATH, Math.round(110 * air), t, 1.1, "ex", 0.0024) : [], [air, t]);
  const waterSet = useMemo(() => {
    if (wet < 0.01) return [];
    const out: M4[] = [];
    const n = Math.round(130 * wet), L = 1;
    for (let i = 0; i < n; i++) {
      const phi = Math.PI * (0.55 + 0.9 * random(`wp${i}`));
      const yStart = DTH.wetY[0] + random(`wy${i}`) * (DTH.wetY[1] - DTH.wetY[0]);
      const s = frac(random(`ws${i}`) + t * 0.5 * (0.7 + 0.6 * random(`wv${i}`)) / L);
      // a drop seeps out of the wall, then the air carries it up the annulus
      const seep = Math.min(1, s * 6);
      const r = DTH.hole - 0.0015 - seep * (0.004 + random(`wr${i}`) * 0.007);
      const y = yStart + Math.max(0, s - 0.16) * (DTH.pipeTop - yStart);
      const sz = (0.0016 + random(`wz${i}`) * 0.0018) * (s > 0.95 ? (1 - s) / 0.05 : 1);
      out.push(m4([Math.sin(phi) * r, y, Math.cos(phi) * r], undefined, [sz, sz * 1.25, sz]));
    }
    return out;
  }, [wet, t]);
  return (
    <group>
      <Turned prof={P_ROCK} mat={M.rock} open={open} sec={M.rockCut} uv={rockUV} bev={0.003} segs={72} />
      {wet > 0.01 && <Turned prof={wetBand} mat={wetM} open={open} bev={0} uv={rockUV} shadow={false} />}
      <Inst mats={chipSet.mats} colors={chipSet.cols} material={M.chip}><dodecahedronGeometry args={[1, 0]} /></Inst>
      {airSet.length > 0 && <Inst mats={airSet} material={M.air} shadow={false}><sphereGeometry args={[1, 10, 8]} /></Inst>}
      {waterSet.length > 0 && <Inst mats={waterSet} material={M.water} shadow={false}><sphereGeometry args={[1, 10, 8]} /></Inst>}
      {faceWater.length > 0 && <Inst mats={faceWater} material={M.water} shadow={false}><sphereGeometry args={[1, 10, 8]} /></Inst>}
      {dustSet.length > 0 && <Inst mats={dustSet} material={M.dust} shadow={false}><sphereGeometry args={[1, 10, 8]} /></Inst>}
    </group>
  );
};

/** The hole bottom in section, everything together, at stage scale: the rock (BoreSection) and the hammer and bit
 * working in it (DthHammer). Origin at the hole bottom; `scale` stage units per metre (default 10). */
export const DthBottom: React.FC<{ cut?: number; rockCut?: number; piston?: number; spin?: number; air?: number; chips?: number; wet?: number; t?: number; scale?: number; lift?: number }> = ({
  cut = 1, rockCut = 1, piston = 0, spin = 0, air = 0, chips = 0, wet = 0, t = 0, scale = DTH_SCALE, lift = 0,
}) => (
  <group scale={scale}>
    <BoreSection cut={rockCut} chips={chips} air={air} wet={wet} t={t} />
    <DthHammer cut={cut} piston={piston} spin={spin} air={air} t={t} lift={lift} />
  </group>
);

export default {};
