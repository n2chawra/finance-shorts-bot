// The Bada Danda (Grand Road) of Puri on Rath Yatra day, first made for v-20261230-72 (the Rath brake Short), in metres:
// the road runs along x from the Singhadwara end (x = -100, a little higher) to x = +100 (a gentle fall of about 1 in 80),
// 30 m wide between the house fronts (z = -15..15). A sandy road strewn with marigold petals and footprints, a footpath
// step and drain at each side, two- to four-storey plastered houses in faded pastels with chajjas over the windows, wooden
// shutters and grilles, balconies and roofs full of people, black water tanks, shops at the ground floor with rolled
// shutters, striped awnings and signboards (no text); concrete electric poles with crossarms, insulators and sagging
// wires, bunting strung across the road, cloth banners on the poles, devotees' saffron flags on bamboo; a bamboo railing
// down each side of the chariot lane with the crowd packed behind it (instanced people in festival clothes: dhotis,
// kurtas, saris, caps and veils, varied heights, swaying, some arms raised); four thick coir ropes in the lane with the
// pullers leaning back on them (`pull`); a police barricade line across the road ahead with constables; at the far end
// the temple's outer wall, the Singhadwara gate, the Aruna Stambha and, behind, the Jagannath temple's curved spire with
// its amalaka, Nila Chakra and flag; dust in the air. The middle lane (|z| < 6.5) is left empty for the chariot
// (rath.tsx). Pure functions of their props (`t` seconds); no figure or word is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { mergeBufferGeometries } from "three-stdlib";
import type { V3 } from "./stage";
import { canvasTexture } from "../textures";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const GRADE = 0.025;
const groundY = (x: number) => -x * GRADE;
const LANE = 6.5;      // half-width of the chariot lane (bamboo railing)
const EDGE = 14.4;     // footpath edge
const FRONT = 15;      // house fronts
const R = (k: string) => random(`bd-${k}`);

/** the set's numbers: size/centre for framing, the ground, the lane and where the chariot and ropes go */
export const BD = {
  size: [200, 16, 50] as V3,
  centre: [0, 0, 0] as V3,
  length: 200,
  width: 2 * FRONT,
  grade: GRADE,
  /** the ground's tilt about z (radians): rotate anything that sits on the road by this */
  tilt: -Math.atan(GRADE),
  groundY,
  lane: { z: [-LANE, LANE] as [number, number], from: -100, to: 100 },
  /** the lane's centre line every 10 m, on the ground (the chariot's path toward +x, downhill) */
  lanePoints: Array.from({ length: 21 }, (_, i) => [-100 + i * 10, groundY(-100 + i * 10), 0] as V3),
  /** where the chariot stands (centre of its base on the ground) */
  chariot: [-44, groundY(-44), 0] as V3,
  /** the ropes: from x ropeFrom (the chariot's front) to ropeTo, at these z */
  ropeFrom: -34,
  ropeTo: 16,
  ropeZ: [-3.9, -1.3, 1.3, 3.9],
  ropeY: 1.14,
  barricadeX: 30,
  gate: [-104, groundY(-100), 0] as V3,
  temple: [-158, groundY(-100), 0] as V3,
  spire: [-158, groundY(-100) + 72, 0] as V3,
};

// ---------------------------------------------------------------------------------------------------- materials
const mats = new Map<string, THREE.Material>();
const cached = <M extends THREE.Material>(k: string, make: () => M): M => { const h = mats.get(k); if (h) return h as M; const m = make(); mats.set(k, m); return m; };
const rep = (t: THREE.Texture, x: number, y: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
const rr = (seed: string, i: number) => random(`${seed}-${i}`);

function speck(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, a: number) {
  g.globalAlpha = a;
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(rr(seed, i * 5) * cols.length)]!;
    const rad = r0 + rr(seed, i * 5 + 1) * (r1 - r0);
    g.beginPath(); g.ellipse(rr(seed, i * 5 + 2) * w, rr(seed, i * 5 + 3) * h, rad, rad * (0.5 + rr(seed, i * 5 + 4) * 0.6), rr(seed, i * 7) * 3, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}
/** sand on the road (a tile of about 8 m): grains, footprints, faint wheel-dragged furrows, marigold petals */
function sandMap() {
  return canvasTexture("bdSand", 1024, 1024, (g) => {
    g.fillStyle = "#c9ab80"; g.fillRect(0, 0, 1024, 1024);
    speck(g, "s1", 1024, 1024, 220, ["#b8976a", "#d6bb92", "#bf9f74", "#ceb088"], 30, 110, 0.35);
    speck(g, "s2", 1024, 1024, 9000, ["#a88a60", "#e0c8a0", "#9a7e58", "#e8d4b0"], 0.8, 2.6, 0.6);
    // footprints (pairs of ovals) all over
    g.fillStyle = "#a48660";
    for (let i = 0; i < 160; i++) {
      const x = rr("fp", i) * 1024, y = rr("fp", i + 999) * 1024, a = rr("fpa", i) * TAU;
      g.globalAlpha = 0.18 + rr("fpo", i) * 0.2;
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + Math.cos(a + 1.57) * 7 * s, y + Math.sin(a + 1.57) * 7 * s, 11, 5, a, 0, TAU); g.fill(); }
    }
    // marigold petals and crushed flowers
    speck(g, "pet", 1024, 1024, 420, ["#f0a020", "#e87818", "#f6c43a", "#d8401a", "#f2e2c0"], 1.5, 5, 0.9);
    g.globalAlpha = 1;
  });
}
/** plaster with monsoon streaks from the top, patches and a dirty foot */
function plasterMap() {
  return canvasTexture("bdPlaster", 512, 512, (g) => {
    g.fillStyle = "#e6e2da"; g.fillRect(0, 0, 512, 512);
    speck(g, "pl", 512, 512, 90, ["#d4cfc4", "#efebe4", "#cbc4b6"], 20, 70, 0.4);
    for (let i = 0; i < 70; i++) {
      const x = rr("st", i) * 512, len = 40 + rr("stl", i) * 220, w = 2 + rr("stw", i) * 7;
      const gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, "rgba(70,62,52,0.32)"); gr.addColorStop(1, "rgba(70,62,52,0)");
      g.fillStyle = gr; g.fillRect(x, 0, w, len);
    }
    const foot = g.createLinearGradient(0, 400, 0, 512); foot.addColorStop(0, "rgba(90,74,56,0)"); foot.addColorStop(1, "rgba(90,74,56,0.45)");
    g.fillStyle = foot; g.fillRect(0, 400, 512, 112);
    speck(g, "pp", 512, 512, 14, ["#bdb5a6", "#a89f90"], 12, 34, 0.35);
    for (let i = 0; i < 16; i++) {
      const x = rr("pe", i) * 512, y = rr("pey", i) * 512, w = 14 + rr("pew", i) * 50, h = 8 + rr("peh", i) * 34;
      g.fillStyle = rr("pec", i) < 0.5 ? "rgba(168,120,92,0.75)" : "rgba(150,146,136,0.7)";
      g.beginPath(); g.moveTo(x, y);
      for (let k = 1; k <= 8; k++) { const a = (k / 8) * TAU; g.lineTo(x + Math.cos(a) * w * (0.6 + rr("pk", i * 9 + k) * 0.5), y + Math.sin(a) * h * (0.6 + rr("pk2", i * 9 + k) * 0.5)); }
      g.closePath(); g.fill();
      g.strokeStyle = "rgba(250,248,240,0.6)"; g.lineWidth = 1.5; g.stroke();
    }
  });
}
/** a shop's inside: dark, shelves with goods in colour, a counter */
function shopMap() {
  return canvasTexture("bdShop", 512, 256, (g) => {
    g.fillStyle = "#2a221b"; g.fillRect(0, 0, 512, 256);
    for (let row = 0; row < 4; row++) {
      const y = 22 + row * 44;
      g.fillStyle = "#4a3a2a"; g.fillRect(0, y + 34, 512, 5);
      for (let i = 0; i < 40; i++) {
        const x = rr(`sh${row}`, i) * 500, w = 6 + rr(`shw${row}`, i) * 16, h = 12 + rr(`shh${row}`, i) * 20;
        g.fillStyle = ["#c43a2a", "#e0b030", "#3a7a4a", "#d8d0c0", "#3a5a9a", "#e87830", "#8a3a7a"][Math.floor(rr(`shc${row}`, i) * 7)]!;
        g.globalAlpha = 0.75; g.fillRect(x, y + 34 - h, w, h);
      }
      g.globalAlpha = 1;
    }
    g.fillStyle = "#5a4634"; g.fillRect(0, 200, 512, 56);
    g.fillStyle = "#6e5840"; g.fillRect(0, 200, 512, 6);
  });
}
const stripes = (key: string, a: string, b: string, n: number, diag = 0) => canvasTexture(key, 256, 256, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b;
  const w = 256 / n;
  for (let i = -n; i < n * 2; i += 2) { g.beginPath(); g.moveTo(i * w, 0); g.lineTo(i * w + w, 0); g.lineTo(i * w + w + diag, 256); g.lineTo(i * w + diag, 256); g.closePath(); g.fill(); }
  speck(g, key + "d", 256, 256, 300, ["rgba(60,40,20,0.5)"], 1, 3, 0.25);
});
/** a signboard face with no words: a bordered panel, a painted circle emblem and colour blocks */
function signMap(i: number) {
  const base = ["#c8282a", "#f2c230", "#1f6fb0", "#2e8a4a", "#f2efe6", "#e46a1c"][i % 6]!;
  const ink = ["#f6e9c8", "#8a1e18", "#f7f2e4", "#f7f2e4", "#b0201a", "#f9f0d8"][i % 6]!;
  return canvasTexture(`bdSign${i}`, 512, 128, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 128);
    g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112);
    g.fillStyle = ink; g.beginPath(); g.arc(64, 64, 34, 0, TAU); g.fill();
    g.fillStyle = base; g.beginPath(); g.arc(64, 64, 20, 0, TAU); g.fill();
    g.fillStyle = ink; g.globalAlpha = 0.85;
    g.fillRect(120, 34, 300 + (i % 3) * 30, 22); g.fillRect(120, 72, 200 + (i % 4) * 40, 14);
    g.globalAlpha = 1;
    speck(g, `sg${i}`, 512, 128, 160, ["rgba(40,30,20,0.6)"], 1, 4, 0.3);
  });
}
/** a festival cloth banner: red or saffron, a gold border, a chakra-like wheel and leaf rows (no text) */
function bannerMap(i: number) {
  const base = ["#c3201c", "#f08a14", "#f4c21e", "#ffffff"][i % 4]!;
  return canvasTexture(`bdBanner${i}`, 128, 384, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 128, 384);
    g.fillStyle = i % 4 === 2 ? "#c3201c" : "#f2c84a"; g.fillRect(0, 0, 128, 14); g.fillRect(0, 370, 128, 14); g.fillRect(0, 0, 10, 384); g.fillRect(118, 0, 10, 384);
    g.strokeStyle = g.fillStyle; g.lineWidth = 5; g.beginPath(); g.arc(64, 130, 34, 0, TAU); g.stroke();
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; g.beginPath(); g.moveTo(64, 130); g.lineTo(64 + Math.cos(a) * 34, 130 + Math.sin(a) * 34); g.stroke(); }
    for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(64, 220 + k * 24, 26, 7, 0, 0, TAU); g.fill(); }
    g.beginPath(); g.moveTo(10, 384); g.lineTo(64, 330); g.lineTo(118, 384); g.fill();
  });
}
/** bamboo: tan with dark nodes along v */
function bambooMap() {
  return canvasTexture("bdBamboo", 64, 512, (g) => {
    g.fillStyle = "#c2a266"; g.fillRect(0, 0, 64, 512);
    for (let i = 0; i < 64; i++) { g.fillStyle = `rgba(120,90,40,${0.15 + rr("bb", i) * 0.2})`; g.fillRect(rr("bbx", i) * 64, 0, 1 + rr("bbw", i) * 2, 512); }
    for (let y = 30; y < 512; y += 64) { g.fillStyle = "#7d6234"; g.fillRect(0, y, 64, 5); g.fillStyle = "#d8bc84"; g.fillRect(0, y + 5, 64, 3); }
  });
}
/** coir rope: diagonal twisted strands */
function ropeMap() {
  return canvasTexture("bdRope", 128, 128, (g) => {
    g.fillStyle = "#8a6a40"; g.fillRect(0, 0, 128, 128);
    for (let i = -4; i < 8; i++) {
      const gr = g.createLinearGradient(i * 32, 0, i * 32 + 32, 0);
      gr.addColorStop(0, "#5e4626"); gr.addColorStop(0.5, "#b8925c"); gr.addColorStop(1, "#5e4626");
      g.fillStyle = gr; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 32 + 64, 128); g.lineTo(i * 32 + 64, 128); g.closePath(); g.fill();
    }
    speck(g, "rp", 128, 128, 400, ["#d8b880", "#3e2c18"], 0.5, 1.5, 0.5);
  });
}
/** temple stone: courses of blocks, a moulding band every few courses, weathering */
function stoneMap() {
  return canvasTexture("bdStone", 512, 1024, (g) => {
    g.fillStyle = "#cbbd9e"; g.fillRect(0, 0, 512, 1024);
    for (let y = 0; y < 1024; y += 16) {
      g.fillStyle = "rgba(80,64,44,0.35)"; g.fillRect(0, y, 512, 2);
      const off = (y / 16) % 2 ? 0 : 20;
      for (let x = off; x < 512; x += 40) g.fillRect(x, y, 2, 16);
      if ((y / 16) % 6 === 0) { g.fillStyle = "rgba(60,48,32,0.45)"; g.fillRect(0, y, 512, 6); g.fillStyle = "rgba(255,248,230,0.35)"; g.fillRect(0, y + 6, 512, 3); }
    }
    speck(g, "stn", 512, 1024, 260, ["rgba(70,70,60,0.5)", "rgba(110,90,60,0.4)", "rgba(240,230,210,0.4)"], 4, 30, 0.35);
  });
}
const M = {
  sand: () => cached("bdSandM", () => new THREE.MeshStandardMaterial({ map: rep(sandMap(), 24, 6), roughness: 0.97 })),
  path: () => cached("bdPath", () => finish(new THREE.MeshStandardMaterial({ color: "#a39a8a", roughness: 0.9 }), "concrete")),
  drain: () => cached("bdDrain", () => new THREE.MeshStandardMaterial({ color: "#3b3630", roughness: 0.95 })),
  plaster: (c: string) => cached(`bdPl${c}`, () => finish(new THREE.MeshStandardMaterial({ color: c, map: plasterMap(), roughness: 0.92 }), "concrete")),
  white: () => cached("bdWhite", () => finish(new THREE.MeshStandardMaterial({ color: "#f1ede4", roughness: 0.85 }), "concrete")),
  inst: () => cached("bdInst", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75 })),
  cloth: () => cached("bdCloth", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92, side: THREE.DoubleSide })),
  skin: () => cached("bdSkin", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 })),
  steel: () => cached("bdSteel", () => finish(new THREE.MeshStandardMaterial({ color: "#3a3a3c", metalness: 0.7, roughness: 0.55 }), "metal")),
  shop: () => cached("bdShopM", () => new THREE.MeshStandardMaterial({ map: shopMap(), roughness: 0.8, emissive: "#3a2a18", emissiveIntensity: 0.25 })),
  shutter: () => cached("bdShut", () => finish(new THREE.MeshStandardMaterial({ color: "#8e9396", map: stripes("bdCorr", "#9aa0a3", "#6f7578", 32), metalness: 0.6, roughness: 0.5 }), "metal")),
  awning: (i: number) => cached(`bdAwn${i}`, () => new THREE.MeshStandardMaterial({
    map: stripes(`bdAwnT${i}`, ["#2a6fb2", "#c8302a", "#2e8a4a", "#e8a020", "#7a3a8a"][i % 5]!, "#efe8d8", 10), roughness: 0.9, side: THREE.DoubleSide })),
  sign: (i: number) => cached(`bdSignM${i}`, () => finish(new THREE.MeshStandardMaterial({ map: signMap(i), roughness: 0.55 }), "paint")),
  banner: (i: number) => cached(`bdBanM${i}`, () => new THREE.MeshStandardMaterial({ map: bannerMap(i), roughness: 0.9, side: THREE.DoubleSide })),
  concrete: () => cached("bdConc", () => finish(new THREE.MeshStandardMaterial({ color: "#b3aea4", roughness: 0.88 }), "concrete")),
  porcelain: () => cached("bdPorc", () => finish(new THREE.MeshStandardMaterial({ color: "#e9e6e0", roughness: 0.25 }), "ceramic")),
  wire: () => cached("bdWire", () => new THREE.MeshStandardMaterial({ color: "#1c1c1c", roughness: 0.6 })),
  tank: () => cached("bdTank", () => finish(new THREE.MeshStandardMaterial({ color: "#1d1d1e", roughness: 0.55 }), "plastic")),
  bamboo: () => cached("bdBambooM", () => new THREE.MeshStandardMaterial({ map: bambooMap(), roughness: 0.6 })),
  rope: () => cached("bdRopeM", () => new THREE.MeshStandardMaterial({ map: rep(ropeMap(), 160, 1), roughness: 0.95 })),
  stripe: () => cached("bdStripe", () => finish(new THREE.MeshStandardMaterial({ map: rep(stripes("bdBarr", "#ffd21c", "#161616", 6, 60), 3, 1), roughness: 0.5 }), "paint")),
  yellowSteel: () => cached("bdYSteel", () => finish(new THREE.MeshStandardMaterial({ color: "#ffcf1a", metalness: 0.3, roughness: 0.45 }), "paint")),
  stone: () => cached("bdStoneM", () => finish(new THREE.MeshStandardMaterial({ map: stoneMap(), color: "#ffffff", roughness: 0.85 }), "concrete")),
  laterite: () => cached("bdLat", () => finish(new THREE.MeshStandardMaterial({ color: "#a46a4a", map: plasterMap(), roughness: 0.92 }), "concrete")),
  dark: () => cached("bdDark", () => new THREE.MeshStandardMaterial({ color: "#1e1813", roughness: 0.9 })),
  flagRed: () => cached("bdFlagR", () => new THREE.MeshStandardMaterial({ color: "#d1261e", roughness: 0.8, side: THREE.DoubleSide })),
  saffron: () => cached("bdSaff", () => new THREE.MeshStandardMaterial({ color: "#f07a12", roughness: 0.85, side: THREE.DoubleSide })),
  gold: () => cached("bdGold", () => finish(new THREE.MeshStandardMaterial({ color: "#b98a3a", metalness: 0.8, roughness: 0.4 }), "metal")),
};

// ---------------------------------------------------------------------------------------------------- helpers
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const mtx = (p: V3, r: V3 = [0, 0, 0], s: V3 | number = 1, order: THREE.EulerOrder = "XYZ") => {
  _e.set(r[0], r[1], r[2], order); _q.setFromEuler(_e); _p.set(p[0], p[1], p[2]);
  if (typeof s === "number") _s.set(s, s, s); else _s.set(s[0], s[1], s[2]);
  return new THREE.Matrix4().compose(_p, _q, _s);
};
const merge = (gs: THREE.BufferGeometry[]) => mergeBufferGeometries(gs) ?? new THREE.BufferGeometry();

/** an instanced mesh from matrices (and colours); `every` re-uploads each render (things that move) */
const Inst: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material | THREE.Material[]; xs: THREE.Matrix4[]; cols?: THREE.Color[]; shadow?: boolean }> = ({ g, m, xs, cols, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const cap = Math.max(1, xs.length);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    xs.forEach((x, i) => { im.setMatrixAt(i, x); if (cols?.[i]) im.setColorAt(i, cols[i]!); });
    im.count = xs.length;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
  }, [xs, cols]);
  return <instancedMesh key={cap} ref={ref} args={[g, m, cap]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; radius?: number; shadow?: boolean }> = ({ p, s, m, r = [0, 0, 0], radius, shadow = true }) => (
  <mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow><BevelGeometry args={s} radius={radius} /></mesh>
);
const col = (h: string) => new THREE.Color(h);
/** a thin tube through points (wires, ropes) */
const tube = (pts: V3[], r: number, seg: number, radial = 4) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, radial, false);
/** a hanging catenary-ish line between a and b, sagging `sag` in the middle */
const sagLine = (a: V3, b: V3, sag: number, n = 12): V3[] => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
});

// ---------------------------------------------------------------------------------------------------- people
// One person in parts, standing on y = 0 facing +x, 1.7 m tall at scale 1: legs (or a sari's skirt), torso, two arms
// that turn at the shoulder, head with neck and nose, hair (short, or with a bun), a cap or turban, or a sari veil.
const cyl = (rt: number, rb: number, h: number, seg: number, y: number, x = 0, z = 0) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y, z);
const feet = () => [-1, 1].map((s) => new THREE.BoxGeometry(0.22, 0.06, 0.09).translate(0.05, 0.03, s * 0.1));
const HIP = 0.9;
/** one leg hanging from the hip joint (origin) down to its foot: thigh, knee, shin, a sandal */
const G_LEG1 = merge([cyl(0.082, 0.064, 0.46, 8, -0.24), new THREE.SphereGeometry(0.066, 7, 5).translate(0.008, -0.47, 0), cyl(0.064, 0.05, 0.4, 8, -0.68),
  new THREE.BoxGeometry(0.25, 0.06, 0.1).translate(0.055, -HIP + 0.03, 0)]);
const G_HIPS = merge([cyl(0.165, 0.2, 0.44, 10, 0.76).scale(0.75, 1, 1), cyl(0.2, 0.19, 0.06, 10, 0.53).scale(0.75, 1, 1), new THREE.TorusGeometry(0.15, 0.025, 4, 12).rotateX(Math.PI / 2).scale(0.72, 1, 1.05).translate(0, 0.98, 0)]);
const G_SKIRT = merge([cyl(0.16, 0.25, 0.94, 9, 0.48), ...feet()]);
const G_TORSO = merge([
  cyl(0.215, 0.16, 0.6, 10, 1.14).scale(0.6, 1, 1), new THREE.SphereGeometry(0.06, 6, 5).translate(0, 1.42, -0.2), new THREE.SphereGeometry(0.06, 6, 5).translate(0, 1.42, 0.2),
  new THREE.SphereGeometry(0.215, 10, 4, 0, TAU, 0, Math.PI / 2).scale(0.6, 0.3, 1).translate(0, 1.44, 0),
]);
const G_HEAD = merge([
  new THREE.SphereGeometry(0.1, 10, 8).scale(0.92, 1.12, 0.86).translate(0, 1.6, 0),
  cyl(0.046, 0.05, 0.13, 6, 1.48),
  new THREE.BoxGeometry(0.03, 0.04, 0.025).translate(0.093, 1.585, 0),
  ...[-1, 1].map((s) => new THREE.SphereGeometry(0.022, 5, 4).translate(-0.005, 1.6, s * 0.088)),
]);
const G_HAIR_M = new THREE.SphereGeometry(0.106, 10, 5, 0, TAU, 0, Math.PI * 0.46).scale(0.96, 1.08, 0.9).translate(-0.014, 1.615, 0);
const G_HAIR_F = merge([G_HAIR_M.clone(), new THREE.SphereGeometry(0.055, 7, 5).translate(-0.1, 1.58, 0)]);
const G_CAP = cyl(0.106, 0.112, 0.07, 10, 1.675).translate(-0.01, 0, 0);
const G_VEIL = merge([
  new THREE.SphereGeometry(0.122, 10, 6, 0, TAU, 0, Math.PI * 0.6).scale(1.02, 1.06, 0.98).translate(-0.02, 1.6, 0),
  new THREE.BoxGeometry(0.05, 0.34, 0.26).translate(-0.12, 1.42, 0),
]);
/** an arm from the shoulder joint (origin): sleeve-coloured upper arm, elbow, forearm, a hand with a thumb (reach 0.58) */
const G_ARM = merge([
  new THREE.CapsuleGeometry(0.047, 0.24, 2, 7).translate(0, -0.15, 0),
  new THREE.SphereGeometry(0.044, 6, 5).translate(0, -0.3, 0),
  new THREE.CapsuleGeometry(0.039, 0.22, 2, 7).translate(0, -0.42, 0),
  new THREE.SphereGeometry(0.06, 7, 5).scale(0.85, 1.25, 1.15).translate(0.01, -0.6, 0), new THREE.CapsuleGeometry(0.022, 0.06, 2, 4).rotateZ(0.6).translate(0.045, -0.63, 0),
  new THREE.CapsuleGeometry(0.014, 0.04, 2, 4).rotateZ(0.5).translate(0.03, -0.555, 0.03),
]);
const ARM_LEN = 0.6;
const SHOULDER = 1.405;

const SKIN = ["#8a5a3e", "#6e4630", "#9c6a4a", "#5a3826", "#a8775a", "#7b4e34"];
const HAIRC = ["#141010", "#1b1512", "#231a15", "#4a4540", "#141010"];
const MEN_TOP = ["#f4f0e6", "#f6efdc", "#f08a14", "#f4c430", "#e44d6a", "#d8d2c4", "#7fb0d8", "#f7f4ec", "#c8302a", "#2f8a5a", "#e8a24a"];
const MEN_LOW = ["#f6f2ea", "#efe8d8", "#ece4d0", "#3a3a48", "#f6f2ea", "#d8c9a6"];
const SARI = ["#c41e2a", "#e0b020", "#2e8a4a", "#e8501a", "#d8407a", "#7a2a6a", "#1f6fb0", "#f2efe6", "#a01828", "#f08a14"];

export type Body = {
  p: V3; yaw: number; h: number; kind: 0 | 1; top: THREE.Color; low: THREE.Color; skin: THREE.Color; arm: THREE.Color;
  hair: THREE.Color; hat: 0 | 1 | 2; hatC: THREE.Color; aL: number; aR: number; wave: number; ph: number; look: number;
};
type Pose = { dx?: number; lean?: number; aL?: number; aR?: number; sL?: number; sR?: number; still?: boolean;
  /** world points the hands reach for (an arm turns and stretches a little to touch them) */
  hL?: V3; hR?: V3;
  /** legs turned at the hip (radians, + toward the facing side): a braced stance */
  legL?: number; legR?: number };

/** a seeded person: `kind` 0 a man (dhoti or trousers, kurta or vest), 1 a woman in a sari */
export function person(seed: string, p: V3, yaw: number, opts: { child?: boolean; kind?: 0 | 1; top?: string; low?: string; hat?: 0 | 1 | 2; hatC?: string; raise?: number } = {}): Body {
  const r = (k: string) => random(`${seed}${k}`);
  const kind: 0 | 1 = opts.kind ?? (r("k") < 0.38 ? 1 : 0);
  const sari = SARI[Math.floor(r("sa") * SARI.length)]!;
  const skin = col(SKIN[Math.floor(r("sk") * SKIN.length)]!);
  const top = col(opts.top ?? (kind ? sari : r("bare") < 0.1 ? SKIN[Math.floor(r("sk") * SKIN.length)]! : MEN_TOP[Math.floor(r("t") * MEN_TOP.length)]!));
  const low = col(opts.low ?? (kind ? sari : MEN_LOW[Math.floor(r("l") * MEN_LOW.length)]!));
  const sleeve = kind === 0 && r("sl") < 0.45;
  const hatR = r("h");
  const hat: 0 | 1 | 2 = opts.hat ?? (kind ? (hatR < 0.45 ? 2 : 0) : hatR < 0.28 ? 1 : 0);
  const hatC = col(opts.hatC ?? (kind ? sari : ["#f4f0e6", "#f08a14", "#e0301e", "#f4c430"][Math.floor(r("hc") * 4)]!));
  const raise = opts.raise ?? 0.14;
  const up = r("up") < raise;
  const both = up && r("both") < 0.5;
  const h = (opts.child ? 0.62 + r("ch") * 0.15 : (kind ? 0.88 : 0.93) + r("ht") * 0.13) * (1 + (r("ht2") - 0.5) * 0.04);
  return {
    p, yaw, h, kind, top, low, skin, arm: sleeve ? top.clone() : skin.clone(), hair: col(HAIRC[Math.floor(r("hr") * HAIRC.length)]!),
    hat, hatC, aL: both ? 2.75 : 0.06 + r("al") * 0.1, aR: up ? 2.8 + r("ar") * 0.25 : 0.06 + r("ar") * 0.12, wave: up ? 1 : 0, ph: r("ph") * TAU,
    look: (r("lk") - 0.5) * 0.9,
  };
}

/** people drawn as instances (ten meshes in all, whatever the count); each sways a little with `t`; `pose` overrides one */
export const Bodies: React.FC<{ list: Body[]; t: number; pose?: (b: Body, i: number) => Pose; shadow?: boolean }> = ({ list, t, pose, shadow = true }) => {
  const groups = useMemo(() => {
    const idx = (f: (b: Body) => boolean) => list.map((b, i) => (f(b) ? i : -1)).filter((i) => i >= 0);
    return {
      legs: idx((b) => b.kind === 0), skirt: idx((b) => b.kind === 1), all: list.map((_, i) => i),
      hairM: idx((b) => b.hat !== 2 && b.kind === 0), hairF: idx((b) => b.hat !== 2 && b.kind === 1), cap: idx((b) => b.hat === 1), veil: idx((b) => b.hat === 2),
    };
  }, [list]);
  const refs = {
    legs: useRef<THREE.InstancedMesh>(null), legR: useRef<THREE.InstancedMesh>(null), hips: useRef<THREE.InstancedMesh>(null), skirt: useRef<THREE.InstancedMesh>(null), torso: useRef<THREE.InstancedMesh>(null),
    head: useRef<THREE.InstancedMesh>(null), hairM: useRef<THREE.InstancedMesh>(null), hairF: useRef<THREE.InstancedMesh>(null),
    cap: useRef<THREE.InstancedMesh>(null), veil: useRef<THREE.InstancedMesh>(null), armL: useRef<THREE.InstancedMesh>(null), armR: useRef<THREE.InstancedMesh>(null),
  };
  const coloured = useRef<unknown>(null);
  useLayoutEffect(() => {
    const n = list.length;
    const legLm: THREE.Matrix4[] = new Array(n), legRm: THREE.Matrix4[] = new Array(n), inv = new THREE.Matrix4(), tv = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0), qa = new THREE.Quaternion();
    const body: THREE.Matrix4[] = new Array(n), head: THREE.Matrix4[] = new Array(n), aL: THREE.Matrix4[] = new Array(n), aR: THREE.Matrix4[] = new Array(n);
    const tmp = new THREE.Matrix4(), tmp2 = new THREE.Matrix4(), tmp3 = new THREE.Matrix4();
    list.forEach((b, i) => {
      const ps = pose ? pose(b, i) : {};
      const sw = ps.still ? 0 : Math.sin(t * 1.25 + b.ph) * 0.03, sw2 = ps.still ? 0 : Math.sin(t * 0.85 + b.ph * 1.7) * 0.022;
      const dx = ps.dx ?? 0;
      const mb = mtx([b.p[0] + dx, b.p[1], b.p[2]], [sw2, b.yaw, (ps.lean ?? 0) + sw], b.h, "YZX");
      body[i] = mb;
      tmp.makeTranslation(0, 1.46, 0); tmp2.makeRotationY(b.look + Math.sin(t * 0.6 + b.ph * 2.3) * 0.25 * (ps.still ? 0 : 1)); tmp3.makeTranslation(0, -1.46, 0);
      head[i] = mb.clone().multiply(tmp).multiply(tmp2).multiply(tmp3);
      const wv = b.wave ? Math.sin(t * 3.2 + b.ph) * 0.22 : 0;
      const arm = (side: number, a: number, splay: number) => mb.clone().multiply(mtx([0, SHOULDER, side * 0.2], [splay, 0, a], 1, "XYZ"));
      const reach = (side: number, w: V3) => {
        inv.copy(mb).invert(); tv.set(w[0], w[1], w[2]).applyMatrix4(inv).sub(new THREE.Vector3(0, SHOULDER, side * 0.2));
        const len = tv.length(); qa.setFromUnitVectors(down, tv.normalize());
        const sy = Math.max(0.8, Math.min(1.2, len / ARM_LEN));
        return mb.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(0, SHOULDER, side * 0.2), qa, new THREE.Vector3(1, sy, 1)));
      };
      aL[i] = ps.hL ? reach(-1, ps.hL) : arm(-1, ps.aL ?? b.aL + (b.aL > 1 ? wv : 0), ps.sL ?? 0.1);
      aR[i] = ps.hR ? reach(1, ps.hR) : arm(1, ps.aR ?? b.aR + (b.aR > 1 ? wv : 0), ps.sR ?? -0.1);
      const stride = ps.still ? 0 : Math.sin(t * 0.8 + b.ph) * 0.03;
      legLm[i] = mb.clone().multiply(mtx([0, HIP, -0.095], [0.03, 0, (ps.legL ?? 0) + stride]));
      legRm[i] = mb.clone().multiply(mtx([0, HIP, 0.095], [-0.03, 0, (ps.legR ?? 0) - stride]));
    });
    const put = (r: React.RefObject<THREE.InstancedMesh | null>, ids: number[], xs: THREE.Matrix4[], c?: (b: Body) => THREE.Color) => {
      const im = r.current;
      if (!im) return;
      ids.forEach((id, k) => { im.setMatrixAt(k, xs[id]!); if (c && coloured.current !== list) im.setColorAt(k, c(list[id]!)); });
      im.count = ids.length;
      im.instanceMatrix.needsUpdate = true;
      if (c && im.instanceColor && coloured.current !== list) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();
    };
    put(refs.legs, groups.legs, legLm, (b) => b.low);
    put(refs.legR, groups.legs, legRm, (b) => b.low);
    put(refs.hips, groups.legs, body, (b) => b.low);
    put(refs.skirt, groups.skirt, body, (b) => b.low);
    put(refs.torso, groups.all, body, (b) => b.top);
    put(refs.head, groups.all, head, (b) => b.skin);
    put(refs.hairM, groups.hairM, head, (b) => b.hair);
    put(refs.hairF, groups.hairF, head, (b) => b.hair);
    put(refs.cap, groups.cap, head, (b) => b.hatC);
    put(refs.veil, groups.veil, head, (b) => b.hatC);
    put(refs.armL, groups.all, aL, (b) => b.arm);
    put(refs.armR, groups.all, aR, (b) => b.arm);
    coloured.current = list;
  });
  const mesh = (r: React.RefObject<THREE.InstancedMesh>, g: THREE.BufferGeometry, m: THREE.Material, n: number, k: string) => (
    <instancedMesh key={`${k}${n}`} ref={r} args={[g, m, Math.max(1, n)]} castShadow={shadow} receiveShadow frustumCulled={false} />
  );
  return (
    <group>
      {mesh(refs.legs, G_LEG1, M.cloth(), groups.legs.length, "l")}
      {mesh(refs.legR, G_LEG1, M.cloth(), groups.legs.length, "lr")}
      {mesh(refs.hips, G_HIPS, M.cloth(), groups.legs.length, "hp")}
      {mesh(refs.skirt, G_SKIRT, M.cloth(), groups.skirt.length, "s")}
      {mesh(refs.torso, G_TORSO, M.cloth(), list.length, "t")}
      {mesh(refs.head, G_HEAD, M.skin(), list.length, "h")}
      {mesh(refs.hairM, G_HAIR_M, M.inst(), groups.hairM.length, "hm")}
      {mesh(refs.hairF, G_HAIR_F, M.inst(), groups.hairF.length, "hf")}
      {mesh(refs.cap, G_CAP, M.cloth(), groups.cap.length, "c")}
      {mesh(refs.veil, G_VEIL, M.cloth(), groups.veil.length, "v")}
      {mesh(refs.armL, G_ARM, M.skin(), list.length, "al")}
      {mesh(refs.armR, G_ARM, M.skin(), list.length, "ar")}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- the houses
type Lot = { s: number; x0: number; w: number; floors: number; c: string; shut: string; seed: string; balc: boolean[]; bays: number; tank: boolean; roofPeople: boolean; sign: number; awn: number };
const PALETTE = ["#efe3c4", "#e8d6a0", "#f1e8dc", "#dcc6b4", "#cfe0dc", "#e7c9b8", "#f2efe6", "#d9cfa8", "#e9d2d2", "#c9d6e2", "#f0dcb0"];
const SHUT = ["#3f9a68", "#3a82b0", "#9a5e34", "#45a09a", "#b0463a", "#5f8fae"];
const GF = 3.6, FH = 3.2, DEPTH = 10;

let _lots: Lot[] | null = null;
/** the lots, with the sides in `low` cut down to their ground floor (shop fronts and awnings, like a stage set) */
const lotsCut = (low: number[]) => lots().map((l) => (low.includes(l.s) ? { ...l, floors: 1, balc: [false], tank: false, roofPeople: false, seed: l.seed } : l));
function lots(): Lot[] {
  if (_lots) return _lots;
  const out: Lot[] = [];
  for (const s of [-1, 1]) {
    let x = -100, i = 0;
    while (x < 100) {
      const seed = `lot${s}-${i}`;
      const w = Math.min(100 - x, 6 + R(seed + "w") * 7);
      if (w < 2.5) break;
      const floors = 2 + (R(seed + "f") < 0.5 ? 1 : 0) + (R(seed + "f2") < 0.14 ? 1 : 0);
      out.push({
        s, x0: x, w, floors, c: PALETTE[Math.floor(R(seed + "c") * PALETTE.length)]!, shut: SHUT[Math.floor(R(seed + "sh") * SHUT.length)]!, seed,
        balc: Array.from({ length: floors }, (_, f) => f > 0 && R(`${seed}b${f}`) < 0.92), bays: w > 9 ? 2 : 1, tank: R(seed + "tk") < 0.6,
        roofPeople: R(seed + "rp") < 0.5, sign: Math.floor(R(seed + "sg") * 6), awn: Math.floor(R(seed + "aw") * 5),
      });
      x += w + (R(seed + "gap") < 0.12 ? 1.2 : 0.05);
      i++;
    }
  }
  _lots = out;
  return out;
}
const lotH = (l: Lot) => GF + FH * (l.floors - 1);
/** where a lot's facade starts in y (its ground) */
const lotY = (l: Lot) => Math.min(groundY(l.x0), groundY(l.x0 + l.w)) + 0.18;

/** the houses' instanced small parts and the people on balconies and roofs */
function houseParts(sides: number[] = [-1, 1], low: number[] = []) {
  const frame: THREE.Matrix4[] = [], frameC: THREE.Color[] = [], shut: THREE.Matrix4[] = [], shutC: THREE.Color[] = [], chajja: THREE.Matrix4[] = [];
  const bar: THREE.Matrix4[] = [], balus: THREE.Matrix4[] = [], rail: THREE.Matrix4[] = [], slab: THREE.Matrix4[] = [], band: THREE.Matrix4[] = [], bandC: THREE.Color[] = [];
  const tank: THREE.Matrix4[] = [], tankLid: THREE.Matrix4[] = [];
  const people: Body[] = [];
  for (const l of lotsCut(low).filter((q) => sides.includes(q.s))) {
    const s = l.s, y0 = lotY(l), zf = s * FRONT, H = lotH(l);
    const cx = l.x0 + l.w / 2;
    const out = (d: number) => s * (FRONT - d);
    // floor bands (cornices) at every floor and the roof
    for (let f = 1; f <= l.floors; f++) {
      const y = y0 + GF + FH * (f - 1);
      band.push(mtx([cx, y - 0.05, out(0.1)], [0, 0, 0], [l.w + 0.06, 0.2, 0.22])); bandC.push(col(R(l.seed + "bc") < 0.5 ? "#f4f1ea" : "#b9ad96"));
    }
    for (let f = 1; f < l.floors; f++) {
      const fy = y0 + GF + FH * (f - 1);
      const n = Math.max(1, Math.floor((l.w - 1) / 2.4));
      for (let k = 0; k < n; k++) {
        const x = l.x0 + ((k + 0.5) / n) * l.w;
        const y = fy + 0.85 + 0.7;
        const fc = col(R(l.seed + "fc") < 0.75 ? "#fbf9f2" : "#f2d27a");
        for (const e of [-1, 1]) { frame.push(mtx([x + e * 0.6, y, out(0.09)], [0, 0, 0], [0.13, 1.56, 0.18])); frameC.push(fc); }
        frame.push(mtx([x, y + 0.72, out(0.09)], [0, 0, 0], [1.33, 0.13, 0.18])); frameC.push(fc);
        frame.push(mtx([x, y - 0.74, out(0.13)], [0, 0, 0], [1.45, 0.09, 0.27])); frameC.push(fc);
        const open = R(`${l.seed}o${f}${k}`) < 0.3;
        const sc = col(l.shut).multiplyScalar(0.85 + R(`${l.seed}sv${f}${k}`) * 0.3);
        shut.push(mtx([x, y, out(-0.06)], [0, 0, 0], [1.06, 1.36, 0.04])); shutC.push(open ? col(["#efe2c0", "#e6b0a0", "#cfdde8", "#f2d68a"][Math.floor(R(`${l.seed}cu${f}${k}`) * 4)]!) : sc.clone().multiplyScalar(0.9));
        for (const e of [-1, 1]) {
          // a leaf hinged at the frame's side: shut flat, or swung out toward the street
          const sw = open ? e * s * (1.1 + R(`${l.seed}sw${f}${k}${e}`) * 0.5) : 0;
          const hx = x + e * 0.53, hz = out(0.02);
          shut.push(mtx([hx, y, hz], [0, sw, 0], 1).multiply(mtx([-e * 0.26, 0, 0], [0, 0, 0], [0.5, 1.32, 0.04]))); shutC.push(sc);
          for (let pnl = 0; pnl < 3; pnl++) { shut.push(mtx([hx, y, hz], [0, sw, 0], 1).multiply(mtx([-e * 0.26, -0.44 + pnl * 0.44, -s * 0.025], [0, 0, 0], [0.38, 0.32, 0.015]))); shutC.push(sc.clone().multiplyScalar(0.8)); }
        }
        for (let b = 0; b < 3; b++) bar.push(mtx([x, y - 0.45 + b * 0.45, out(0.17)], [0, 0, 0], [1.08, 0.022, 0.022]));
        for (let b = 0; b < 6; b++) bar.push(mtx([x - 0.45 + b * 0.18, y, out(0.17)], [0, 0, 0], [0.022, 1.32, 0.022]));
        chajja.push(mtx([x, y + 0.92, out(0.3)], [s * 0.14, 0, 0], [1.7, 0.08, 0.62]));
      }
      if (l.balc[f]) {
        const bw = l.w * 0.72, by = fy - 0.02;
        slab.push(mtx([cx, by, out(0.62)], [0, 0, 0], [bw, 0.16, 1.24]));
        rail.push(mtx([cx, by + 1.0, out(1.2)], [0, 0, 0], [bw, 0.07, 0.07]));
        rail.push(mtx([cx, by + 0.16, out(1.2)], [0, 0, 0], [bw, 0.06, 0.06]));
        for (const e of [-1, 1]) rail.push(mtx([cx + e * bw / 2, by + 0.58, out(0.62)], [0, 0, 0], [0.06, 0.84, 1.2]));
        for (let b = 0; b * 0.13 < bw; b++) balus.push(mtx([cx - bw / 2 + 0.06 + b * 0.13, by + 0.58, out(1.2)], [0, 0, 0], [0.028, 0.82, 0.028]));
        const np = Math.floor(bw / 0.62);
        for (let k = 0; k < np; k++) {
          if (R(`${l.seed}bp${f}${k}`) > 0.82) continue;
          people.push(person(`${l.seed}bp${f}${k}`, [cx - bw / 2 + 0.35 + k * 0.62 + (R(`${l.seed}bj${f}${k}`) - 0.5) * 0.15, by + 0.08, out(0.55 + R(`${l.seed}bz${f}${k}`) * 0.25)], s * Math.PI / 2 + (R(`${l.seed}by${f}${k}`) - 0.5) * 0.8, { raise: 0.3, child: R(`${l.seed}bc${f}${k}`) < 0.12 }));
        }
      }
    }
    if (l.floors > 1 && R(l.seed + "mt") < 0.55) {
      const mw = 2.6, mx = l.x0 + 0.4 + mw / 2 + R(l.seed + "mx") * Math.max(0, l.w - mw - 0.8), mz = s * (FRONT + 6.5);
      band.push(mtx([mx, y0 + H + 1.4, mz], [0, 0, 0], [mw, 2.8, 3])); bandC.push(col(l.c).multiplyScalar(0.95));
      band.push(mtx([mx, y0 + H + 2.85, mz], [0, 0, 0], [mw + 0.3, 0.12, 3.3])); bandC.push(col("#d8d2c6"));
      shut.push(mtx([mx, y0 + H + 1.1, mz - s * 1.52], [0, 0, 0], [0.9, 2.0, 0.05])); shutC.push(col(l.shut));
    }
    if (l.tank) {
      const tx = l.x0 + 1 + R(l.seed + "tx") * (l.w - 2), tz = s * (FRONT + 3 + R(l.seed + "tz") * 4);
      tank.push(mtx([tx, y0 + H + 0.95 + 0.55, tz], [0, 0, 0], [1, 1, 1]));
      tankLid.push(mtx([tx, y0 + H + 0.95 + 1.13, tz], [0, 0, 0], [1, 1, 1]));
    }
    if (l.roofPeople) {
      const np = Math.floor((l.w - 1) / 0.7);
      for (let k = 0; k < np; k++) {
        if (R(`${l.seed}rp${k}`) > 0.75) continue;
        people.push(person(`${l.seed}rp${k}`, [l.x0 + 0.5 + k * 0.7, y0 + H + 0.12, s * (FRONT + 0.45 + R(`${l.seed}rz${k}`) * 0.5)], s * Math.PI / 2 + (R(`${l.seed}ry${k}`) - 0.5) * 0.7, { raise: 0.35 }));
      }
    }
    void zf;
  }
  return { frame, frameC, shut, shutC, chajja, bar, balus, rail, slab, band, bandC, tank, tankLid, people };
}

const G_BOX = new THREE.BoxGeometry(1, 1, 1);
const G_RBOX = (() => { const g = new THREE.BoxGeometry(1, 1, 1, 1, 1, 1); return g; })();
const G_TANK = merge([cyl(0.6, 0.6, 1.1, 18, 0), ...[-0.3, 0, 0.3].map((y) => new THREE.TorusGeometry(0.605, 0.025, 4, 18).rotateX(Math.PI / 2).translate(0, y, 0))]);
const G_LID = cyl(0.24, 0.26, 0.08, 14, 0);

/** the houses down both sides: bodies, parapets, shops, windows, balconies, water tanks, people on top */
/** `sides`: which side's houses to draw (-1, +1; both by default) */
export const Houses: React.FC<{ t: number; sides?: number[]; low?: number[] }> = ({ t, sides = [-1, 1], low = [] }) => {
  const key = sides.join(",") + "|" + low.join(",");
  const P = useMemo(() => houseParts(sides, low), [key]);
  const L = lotsCut(low).filter((q) => sides.includes(q.s));
  const backPeople = useMemo(() => {
    const out: Body[] = [];
    L.filter((l) => low.includes(l.s)).forEach((l, i) => {
      for (let k = 0; k < 3; k++) {
        if (R(`bk${i}${k}`) < 0.35) continue;
        const x = l.x0 + R(`bkx${i}${k}`) * l.w, z = l.s * (FRONT + DEPTH + 1.2 + R(`bkz${i}${k}`) * 2.5);
        out.push(person(`bk${i}${k}`, [x, groundY(x), z], (R(`bky${i}${k}`) - 0.5) * 3, { raise: 0.05 }));
      }
    });
    return out;
  }, [key]);
  return (
    <group>
      {L.map((l, i) => {
        const s = l.s, y0 = lotY(l), H = lotH(l), cx = l.x0 + l.w / 2, out = (d: number) => s * (FRONT - d);
        const bw = (l.w - 0.6) / l.bays - 0.5;
        return (
          <group key={i}>
            {/* body down past the ground so the slope never shows a gap */}
            <Box p={[cx, y0 + (H - 1) / 2, s * (FRONT + DEPTH / 2)]} s={[l.w, H + 1, DEPTH]} m={M.plaster(l.c)} radius={0.05} />
            {/* parapet with a coping */}
            <Box p={[cx, y0 + H + 0.45, out(-0.1)]} s={[l.w, 0.9, 0.2]} m={M.plaster(l.c)} radius={0.03} />
            <Box p={[cx, y0 + H + 0.93, out(-0.1)]} s={[l.w + 0.08, 0.08, 0.3]} m={M.white()} radius={0.02} />
            {/* plinth step */}
            <Box p={[cx, y0 - 0.05, out(0.25)]} s={[l.w, 0.3, 0.5]} m={M.concrete()} radius={0.03} />
            {(low.includes(s) ? [-s, s] : [-s]).map((o) => {
              // a shop front on the road face (o = -s) and, on a cut-down row, on its back face too (o = +s)
              const zf = o === -s ? s * FRONT : s * (FRONT + DEPTH);
              const out = (d: number) => zf + o * d;
              return Array.from({ length: l.bays }, (_, b) => {
              const x = l.x0 + 0.3 + (b + 0.5) * ((l.w - 0.6) / l.bays);
              const awnD = 1.5 + (l.awn % 2) * 0.4;
              const sg = (l.sign + b + (o === s ? 3 : 0)) % 6, aw = (l.awn + b + (o === s ? 2 : 0)) % 5;
              return (
                <group key={`${o}${b}`}>
                  <mesh position={[x, y0 + 1.3, out(0.015)]} rotation-y={o > 0 ? 0 : Math.PI} material={M.shop()}><planeGeometry args={[bw, 2.6]} /></mesh>
                  <mesh position={[x, y0 + 2.75, out(0.14)]} rotation-z={Math.PI / 2} material={M.shutter()} castShadow><cylinderGeometry args={[0.15, 0.15, bw, 12]} /></mesh>
                  <Box p={[x, y0 + 3.2, out(0.06)]} s={[bw + 0.3, 0.62, 0.08]} m={M.sign(sg)} radius={0.01} />
                  {/* awning sloping out over the footpath, on two steel stays */}
                  <mesh position={[x, y0 + 2.62 - Math.sin(0.32) * awnD / 2, out(0.1 + Math.cos(0.32) * awnD / 2)]} rotation-x={-o * (Math.PI / 2 - 0.32)} material={M.awning(aw)} castShadow receiveShadow>
                    <planeGeometry args={[bw + 0.2, awnD]} />
                  </mesh>
                  {[-1, 1].map((e) => (
                    <mesh key={e} position={[x + e * (bw / 2), y0 + 2.4, out(0.1 + awnD * 0.4)]} rotation-x={o * 0.95} material={M.steel()}><cylinderGeometry args={[0.012, 0.012, awnD * 0.95, 4]} /></mesh>
                  ))}
                  {/* goods stacked out front on a low table */}
                  {R(`${l.seed}g${b}${o}`) < 0.5 && <Box p={[x, y0 + 0.4, out(0.6)]} s={[bw * 0.6, 0.8, 0.7]} m={M.plaster("#7a5a3a")} radius={0.03} />}
                </group>
              );
              });
            })}
          </group>
        );
      })}
      <Inst g={G_BOX} m={M.inst()} xs={P.band} cols={P.bandC} />
      <Inst g={G_BOX} m={M.inst()} xs={P.frame} cols={P.frameC} />
      <Inst g={G_BOX} m={M.inst()} xs={P.shut} cols={P.shutC} shadow={false} />
      <Inst g={G_BOX} m={M.steel()} xs={P.bar} shadow={false} />
      <Inst g={G_RBOX} m={M.white()} xs={P.chajja} />
      <Inst g={G_BOX} m={M.white()} xs={P.slab} />
      <Inst g={G_BOX} m={M.steel()} xs={P.rail} />
      <Inst g={G_BOX} m={M.steel()} xs={P.balus} shadow={false} />
      <Inst g={G_TANK} m={M.tank()} xs={P.tank} />
      <Inst g={G_LID} m={M.tank()} xs={P.tankLid} />
      <Bodies list={P.people} t={t} shadow={false} />
      {low.length > 0 && <Bodies list={backPeople} t={t} />}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- the town behind
/** plaster with a grid of dark windows and chajjas: the houses behind, seen from far */
function townMap() {
  return canvasTexture("bdTown", 512, 512, (g) => {
    g.drawImage(plasterMap().image as CanvasImageSource, 0, 0, 512, 512);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      if (rr("twe", r * 5 + c) < 0.22) continue;
      const x = 22 + c * 98 + (rr("twx", r) - 0.5) * 10, y = 48 + r * 160;
      g.fillStyle = "rgba(246,243,236,0.85)"; g.fillRect(x - 8, y - 12, 62, 8);
      g.fillStyle = "rgba(60,50,40,0.25)"; g.fillRect(x - 8, y - 4, 62, 4);
      g.fillStyle = rr("tw", r * 5 + c) < 0.5 ? "#4a4038" : rr("tw2", r * 5 + c) < 0.5 ? "#3e6a58" : "#5a7a92"; g.fillRect(x, y, 46, 62);
      g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x + 21, y, 4, 62);
    }
  });
}
/** a flat roof: concrete with damp patches */
const roofMat = () => cached("bdRoof", () => finish(new THREE.MeshStandardMaterial({ color: "#a9a194", map: plasterMap(), roughness: 0.95 }), "concrete"));
const G_TREE_T = new THREE.CylinderGeometry(0.14, 0.22, 1, 7).translate(0, 0.5, 0);
const G_FROND = (() => {
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(1.8, 0.75, 4.0, -0.1); sh.quadraticCurveTo(1.8, -0.6, 0, 0);
  return new THREE.ShapeGeometry(sh, 6).rotateX(Math.PI / 2);
})();
let _townMats: THREE.Material[] | null = null;
const townMats = () => {
  if (_townMats) return _townMats;
  const w = cached("bdTownM", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: townMap(), roughness: 0.92 }), "concrete"));
  _townMats = [w, w, roofMat(), roofMat(), w, w];
  return _townMats;
};
/** rows of houses behind the street on both sides, and coconut palms between them */
export const Town: React.FC<{ t: number; sides?: number[] }> = ({ t, sides = [-1, 1] }) => {
  const sk = sides.join(",");
  const S = useMemo(() => {
    const xs: THREE.Matrix4[] = [], cs: THREE.Color[] = [], tank: THREE.Matrix4[] = [], trunks: THREE.Matrix4[] = [], fr: THREE.Matrix4[] = [], frC: THREE.Color[] = [];
    const crowns: { p: V3; ph: number; n: number }[] = [], rim: THREE.Matrix4[] = [], rimC: THREE.Color[] = [];
    for (const s of sides) for (let row = 0; row < 4; row++) {
      let x = -100 + R(`tr${s}${row}`) * 4, i = 0;
      while (x < 100) {
        const k = `tn${s}${row}${i}`, w = 6 + R(k + "w") * 7, d = 7 + R(k + "d") * 6, h = 3.4 * (1 + Math.floor(R(k + "h") * (row ? 3 : 3.6))) + 0.8;
        const z = s * (FRONT + DEPTH + 1.5 + row * 11 + d / 2 + R(k + "z") * 2);
        if (R(k + "e") < 0.8) {
          const ry = (R(k + "r") - 0.5) * 0.06, gy = groundY(x + w / 2) - 0.4, c = col(PALETTE[Math.floor(R(k + "c") * PALETTE.length)]!);
          xs.push(mtx([x + w / 2, gy + h / 2, z], [0, ry, 0], [w, h, d])); cs.push(c);
          // a slab edge (chajja band) round every floor, a parapet round the roof, a stair room on some roofs
          for (let fl = 1; fl * 3.4 < h - 1; fl++) { rim.push(mtx([x + w / 2, gy + fl * 3.4 + 0.4, z], [0, ry, 0], [w + 0.5, 0.12, d + 0.5])); rimC.push(col("#ece7dc")); }
          for (const e of [-1, 1]) {
            rim.push(mtx([x + w / 2, gy + h + 0.4, z + e * (d / 2 - 0.1)], [0, ry, 0], [w, 0.8, 0.2])); rimC.push(c);
            rim.push(mtx([x + w / 2 + e * (w / 2 - 0.1), gy + h + 0.4, z], [0, ry, 0], [0.2, 0.8, d])); rimC.push(c);
          }
          if (h > 4.5 && R(k + "bl") < 0.7) {
            const fy = gy + 3.4 * (1 + Math.floor(R(k + "bf") * Math.max(1, Math.floor(h / 3.4) - 1)));
            const zf = z - s * (d / 2 + 0.5);
            rim.push(mtx([x + w / 2, fy, zf], [0, ry, 0], [w * 0.6, 0.14, 1.0])); rimC.push(col("#efeae0"));
            rim.push(mtx([x + w / 2, fy + 0.5, zf - s * 0.48], [0, ry, 0], [w * 0.6, 0.9, 0.05])); rimC.push(col(SHUT[Math.floor(R(k + "rc") * SHUT.length)]!).multiplyScalar(0.6));
          }
          if (R(k + "m") < 0.4) { rim.push(mtx([x + w * 0.3, gy + h + 1.3, z], [0, ry, 0], [2.4, 2.6, 2.8])); rimC.push(c.clone().multiplyScalar(0.93)); }
          if (R(k + "t") < 0.75) tank.push(mtx([x + w * R(k + "tx"), groundY(x) + h - 0.4 + 0.55, z], [0, 0, 0], 0.9));
        } else {
          // a gap: a coconut palm or two in a yard
          for (let q = 0; q < 2; q++) {
            const th = 8 + R(k + "ph" + q) * 7, px = x + 1.5 + q * 3, lean = (R(k + "pl" + q) - 0.5) * 0.25;
            trunks.push(mtx([px, groundY(px) - 0.2, z], [lean, 0, lean * 0.7], [1, th, 1]));
            crowns.push({ p: [px - Math.sin(lean * 0.7) * th, groundY(px) + th - 0.3, z + Math.sin(lean) * th], ph: R(k + "pp" + q) * TAU, n: 9 });
          }
        }
        x += w + 0.3; i++;
      }
    }
    crowns.forEach((c) => { for (let j = 0; j < c.n; j++) { fr.push(mtx(c.p, [0, (j / c.n) * TAU + c.ph, -0.35 - R(`fd${j}${c.ph}`) * 0.4], 1, "YZX")); frC.push(col(R(`fc${j}${c.ph}`) < 0.2 ? "#8a8a3a" : "#3f6a2a")); } });
    return { xs, cs, tank, trunks, fr, frC, rim, rimC };
  }, [sk]);
  void t;
  return (
    <group>
      <Inst g={G_BOX} m={townMats()} xs={S.xs} cols={S.cs} />
      <Inst g={G_TANK} m={M.tank()} xs={S.tank} />
      <Inst g={G_BOX} m={M.plaster("#ffffff")} xs={S.rim} cols={S.rimC} />
      <Inst g={G_TREE_T} m={M.plaster("#7a6a56")} xs={S.trunks} />
      <Inst g={G_FROND} m={M.cloth()} xs={S.fr} cols={S.frC} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- the road
/** the sandy road on its slope, the footpaths, drains and the temple compound's ground */
/** wheel ruts pressed into the lane (dark compacted furrows with sand pushed up beside them) and drag marks */
function rutMap() {
  return canvasTexture("bdRuts", 1024, 512, (g) => {
    g.clearRect(0, 0, 1024, 512);
    const lanes = [40, 92, 150, 196, 316, 362, 420, 472];
    for (const y0 of lanes) {
      for (let x = 0; x < 1024; x += 4) {
        const y = y0 + Math.sin(x * 0.006 + y0) * 3;
        g.fillStyle = "rgba(110,84,52,0.42)"; g.fillRect(x, y, 4, 12);
        g.fillStyle = "rgba(235,214,176,0.35)"; g.fillRect(x, y - 4, 4, 3); g.fillRect(x, y + 13, 4, 3);
      }
    }
    speck(g, "rt", 1024, 512, 1500, ["rgba(96,74,48,0.5)", "rgba(240,220,186,0.5)"], 1, 3, 0.5);
  }, true);
}
const G_DRIFT = new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI / 2);
const DRIFTS = Array.from({ length: 70 }, (_, i) => {
  const s = i % 2 ? 1 : -1, x = -96 + R(`dr${i}`) * 190, z = s * (R(`drz${i}`) < 0.5 ? LANE - 0.6 - R(`dz2${i}`) * 1.2 : EDGE - 0.5);
  return mtx([x, groundY(x) - 0.02, z], [0, R(`dry${i}`) * TAU, 0], [1.2 + R(`drs${i}`) * 2.5, 0.08 + R(`drh${i}`) * 0.14, 0.5 + R(`drw${i}`) * 0.9]);
});
export const Road: React.FC = () => (
  <group>
    <Inst g={G_DRIFT} m={cached("bdDriftM", () => new THREE.MeshStandardMaterial({ map: sandMap(), roughness: 1, color: "#e8d8bc" }))} xs={DRIFTS} shadow={false} />
    <group rotation-z={BD.tilt}>
      <mesh rotation-x={-Math.PI / 2} position={[-40, 0, 0]} material={M.sand()} receiveShadow><planeGeometry args={[320, 2 * EDGE, 1, 1]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[200, 2 * LANE - 0.6]} />
        <meshStandardMaterial map={rep(rutMap(), 6, 1)} transparent depthWrite={false} roughness={1} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          {/* drain channel with its slab cover edge, then the footpath step to the houses */}
          <mesh position={[0, 0.04, s * (EDGE + 0.15)]} material={M.drain()} receiveShadow><boxGeometry args={[200, 0.08, 0.3]} /></mesh>
          <Box p={[0, 0.09, s * (EDGE + 0.36)]} s={[200, 0.18, 0.12]} m={M.concrete()} radius={0.02} />
          <mesh position={[0, 0.17, s * (EDGE + 0.4 + 0.15)]} material={M.path()} receiveShadow><boxGeometry args={[200, 0.02, 0.5]} /></mesh>
        </group>
      ))}
    </group>
    {/* behind the temple wall: the compound's paved ground, level */}
    <mesh rotation-x={-Math.PI / 2} position={[-170, groundY(-100) - 0.02, 0]} material={M.concrete()} receiveShadow><planeGeometry args={[140, 120]} /></mesh>
  </group>
);

// ---------------------------------------------------------------------------------------------------- poles, wires, flags
const POLE_X = Array.from({ length: 9 }, (_, i) => -96 + i * 24);
const G_POLE = new THREE.CylinderGeometry(0.09, 0.17, 9.5, 4).rotateY(Math.PI / 4).translate(0, 4.75, 0);
const G_INS = merge([cyl(0.035, 0.035, 0.14, 8, 0.07), cyl(0.06, 0.06, 0.02, 10, 0.06), cyl(0.06, 0.06, 0.02, 10, 0.11)]);
const poleTop = (x: number, s: number, k: number): V3 => [x, groundY(x) + 8.78, s * 14.05 + (k - 1.5) * 0.48];
const G_FLAG = (() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.13, 0, 0, 0.13, 0, 0, 0, -0.32, 0.02], 3)); g.computeVertexNormals(); return g; })();
const FLAGC = ["#f07a12", "#d1261e", "#f4c21e", "#f6f2ea", "#2e8a4a", "#e0308a"];

export const Poles: React.FC<{ t: number }> = ({ t }) => {
  const S = useMemo(() => {
    const ins: THREE.Matrix4[] = [], arms: THREE.Matrix4[] = [], lamps: THREE.Matrix4[] = [];
    const wires: THREE.BufferGeometry[] = [], strings: { a: V3; b: V3; n: number; seed: number }[] = [];
    POLE_X.forEach((x) => [-1, 1].forEach((s) => {
      const y = groundY(x);
      arms.push(mtx([x, y + 8.65, s * 14.05], [0, 0, 0], [0.09, 0.09, 1.75]));
      for (let k = 0; k < 4; k++) ins.push(mtx([x, y + 8.7, s * 14.05 + (k - 1.5) * 0.48]));
      lamps.push(mtx([x, y + 7.4, s * 13.2], [s * 0.15, 0, 0], [0.22, 0.09, 0.5]));
    }));
    for (let i = 0; i + 1 < POLE_X.length; i++) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      wires.push(tube(sagLine(poleTop(POLE_X[i]!, s, k), poleTop(POLE_X[i + 1]!, s, k), 0.45 + k * 0.03), 0.009, 16, 3));
    }
    // service drops from the poles into the houses
    lots().forEach((l, i) => { if (R(`drop${i}`) < 0.55) { const x = POLE_X.reduce((a, b) => (Math.abs(b - l.x0) < Math.abs(a - l.x0) ? b : a)); wires.push(tube(sagLine(poleTop(x, l.s, 3), [l.x0 + l.w / 2, lotY(l) + lotH(l) - 0.5, l.s * (FRONT - 0.05)], 0.6), 0.007, 12, 3)); } });
    // bunting strung across the road every other span
    for (let i = 0; i + 1 < POLE_X.length; i++) strings.push({ a: [POLE_X[i]! + 12, groundY(POLE_X[i]! + 12) + 8.2, -14], b: [POLE_X[i]! + 15, groundY(POLE_X[i]! + 15) + 8.2, 14], n: 70, seed: i });
    strings.forEach((st) => wires.push(tube(sagLine(st.a, st.b, 1.3, 20), 0.006, 30, 3)));
    // lamp arms (a bent steel pipe from the pole out over the road)
    const lampArms = POLE_X.flatMap((x) => [-1, 1].map((s) => tube([[x, groundY(x) + 6.9, s * 14.0], [x, groundY(x) + 7.5, s * 13.6], [x, groundY(x) + 7.5, s * 13.25]], 0.03, 8, 6)));
    return { ins, arms, lamps, wire: merge(wires), lampArm: merge(lampArms), strings };
  }, []);
  // bunting flags turn on their string with the wind
  const flags = useMemo(() => {
    const xs: THREE.Matrix4[] = [], cs: THREE.Color[] = [];
    S.strings.forEach((st) => {
      const dir = new THREE.Vector3(st.b[0] - st.a[0], 0, st.b[2] - st.a[2]);
      const yaw = Math.atan2(-dir.z, dir.x);
      const pts = sagLine(st.a, st.b, 1.3, st.n);
      pts.forEach((p, i) => {
        if (i === 0 || i === st.n) return;
        const sway = Math.sin(t * 2.2 + i * 0.7 + st.seed) * 0.35 + 0.15;
        xs.push(mtx([p[0], p[1] - 0.01, p[2]], [0, yaw, 0], 1, "XYZ").multiply(new THREE.Matrix4().makeRotationX(sway)));
        cs.push(col(FLAGC[(i + st.seed) % FLAGC.length]!));
      });
    });
    return { xs, cs };
  }, [S, t]);
  const banners = POLE_X.flatMap((x, i) => [-1, 1].map((s) => ({ x, s, i, sway: Math.sin(t * 1.4 + i + s) * 0.08 })));
  return (
    <group>
      {POLE_X.map((x) => [-1, 1].map((s) => (
        <group key={`${x}${s}`}>
          <mesh geometry={G_POLE} position={[x, groundY(x) - 0.2, s * 14.05]} material={M.concrete()} castShadow receiveShadow />
          {/* a meter box and the earthing wire low on the pole */}
          <Box p={[x, groundY(x) + 2.6, s * 14.05 - s * 0.15]} s={[0.3, 0.42, 0.14]} m={M.plaster("#7c8a8a")} radius={0.02} />
        </group>
      )))}
      <Inst g={G_BOX} m={M.steel()} xs={S.arms} />
      <Inst g={G_INS} m={M.porcelain()} xs={S.ins} shadow={false} />
      <Inst g={G_RBOX} m={M.steel()} xs={S.lamps} />
      <mesh geometry={S.wire} material={M.wire()} />
      <mesh geometry={S.lampArm} material={M.steel()} castShadow />
      <Inst g={G_FLAG} m={M.cloth()} xs={flags.xs} cols={flags.cs} shadow={false} />
      {banners.map((b) => (
        <group key={`${b.x}${b.s}`} position={[b.x + 0.25, groundY(b.x) + 5.4, b.s * 13.85]} rotation-y={b.sway + (b.s > 0 ? Math.PI : 0)}>
          <mesh position={[0.4, 0, 0]} material={M.banner(b.i % 4 + (b.s > 0 ? 1 : 0))} castShadow><planeGeometry args={[0.75, 2.2, 1, 1]} /></mesh>
          <mesh position={[0.4, 1.12, 0]} rotation-z={Math.PI / 2} material={M.bamboo()}><cylinderGeometry args={[0.015, 0.015, 0.85, 5]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- the lane's edges and the barricade
const G_POST = cyl(0.045, 0.05, 1.15, 7, 0.575);
const G_RAIL = new THREE.CylinderGeometry(0.04, 0.04, 1, 7).rotateZ(Math.PI / 2);
export const LaneRailing: React.FC = () => {
  const S = useMemo(() => {
    const posts: THREE.Matrix4[] = [], rails: THREE.Matrix4[] = [], ties: THREE.Matrix4[] = [];
    for (const s of [-1, 1]) {
      for (let x = -92; x <= BD.barricadeX - 1; x += 2.5) { posts.push(mtx([x, groundY(x) - 0.05, s * (LANE + 0.1)], [0, 0, (R(`pt${x}${s}`) - 0.5) * 0.06])); ties.push(mtx([x, groundY(x) + 1.0, s * (LANE + 0.1)], [0, 0, 0], [0.11, 0.05, 0.11])); }
      for (let x = -92; x < BD.barricadeX - 1; x += 10) for (const h of [0.55, 1.0]) {
        const len = Math.min(10, BD.barricadeX - 1 - x);
        rails.push(mtx([x + len / 2, groundY(x + len / 2) + h, s * (LANE + 0.1)], [0, 0, BD.tilt + (R(`rl${x}${h}`) - 0.5) * 0.01], [len + 0.3, 1, 1]));
      }
    }
    return { posts, rails, ties };
  }, []);
  return (
    <group>
      <Inst g={G_POST} m={M.bamboo()} xs={S.posts} />
      <Inst g={G_RAIL} m={M.bamboo()} xs={S.rails} />
      <Inst g={G_BOX} m={M.plaster("#6e5a3a")} xs={S.ties} shadow={false} />
    </group>
  );
};

/** the steel barricade panels across the road at `BD.barricadeX`, with constables in khaki behind them */
export const Barricade: React.FC<{ t: number }> = ({ t }) => {
  const S = useMemo(() => {
    const legs: THREE.Matrix4[] = [], rails: THREE.Matrix4[] = [], boards: THREE.Matrix4[] = [], feetM: THREE.Matrix4[] = [];
    const x = BD.barricadeX, y = groundY(x);
    const n = 13, pw = 2.3;
    for (let i = 0; i < n; i++) {
      const z = -((n - 1) / 2) * pw + i * pw + (R(`bz${i}`) - 0.5) * 0.12;
      const yaw = (R(`by${i}`) - 0.5) * 0.08;
      const P = (dz: number, h: number): V3 => [x + Math.sin(yaw) * dz, y + h, z + Math.cos(yaw) * dz];
      for (const e of [-1, 1]) { legs.push(mtx(P(e * 1.0, 1.0), [0, 0, 0], [1.8, 2.0, 1.8])); feetM.push(mtx(P(e * 1.0, 0.03), [0, yaw, 0], [0.8, 0.06, 0.1])); }
      for (const h of [1.98, 0.12]) rails.push(mtx(P(0, h), [Math.PI / 2, 0, 0], [1.6, 2.05, 1.6]));
      boards.push(mtx(P(0, 1.68), [0, yaw + Math.PI / 2, 0], [2.0, 0.5, 0.035]));
      boards.push(mtx(P(0, 1.18), [0, yaw + Math.PI / 2, 0], [2.0, 0.44, 0.035]));
      boards.push(mtx(P(0, 0.66), [0, yaw + Math.PI / 2, 0], [2.0, 0.44, 0.035]));
      boards.push(mtx(P(0, 0.26), [0, yaw + Math.PI / 2, 0], [2.0, 0.3, 0.035]));
    }
    boards.push(mtx([x, y + 2.06, 0], [0, Math.PI / 2, 0], [n * pw + 0.4, 0.2, 0.16]));
    const police: Body[] = Array.from({ length: 11 }, (_, i) => person(`pol${i}`, [x + 1.0 + R(`px${i}`) * 0.6, y, -11.5 + i * 2.3 + (R(`pzz${i}`) - 0.5) * 0.6], Math.PI + (R(`pyw${i}`) - 0.5) * 0.5,
      { kind: R(`pk${i}`) < 0.2 ? 1 : 0, top: "#b59a6a", low: "#a88e60", hat: 1, hatC: "#2a2f4a", raise: 0 }));
    for (const s of [-1, 1]) police.push(person(`polT${s}`, [x + 1.5, y + 5.26, s * 12.2], Math.PI, { kind: 0, top: "#b59a6a", low: "#a88e60", hat: 1, hatC: "#2a2f4a", raise: 0 }));
    police.forEach((p) => { p.arm = p.skin.clone(); if (p.kind === 1) { p.hat = 1; } });
    // the waiting crowd in the lane beyond the barricade
    const waiting: Body[] = [];
    for (let k = 0; k < 160; k++) {
      const px = x + 3 + R(`wx${k}`) * 30, pz = (R(`wz${k}`) - 0.5) * 2 * (EDGE - 0.6);
      waiting.push(person(`wt${k}`, [px, groundY(px), pz], Math.PI + (R(`wyw${k}`) - 0.5) * 1.2, { raise: 0.2 }));
    }
    return { legs, rails, boards, feetM, police, waiting };
  }, []);
  return (
    <group>
      <Inst g={G_LEG} m={M.yellowSteel()} xs={S.legs} />
      <Inst g={G_PIPE} m={M.yellowSteel()} xs={S.rails} />
      <Inst g={G_BOX} m={M.stripe()} xs={S.boards} />
      {[-1, 1].map((s) => <WatchTower key={s} at={[BD.barricadeX + 1.5, groundY(BD.barricadeX + 1.5), s * 12.2]} />)}
      <Inst g={G_BOX} m={M.steel()} xs={S.feetM} />
      <Bodies list={S.police} t={t} />
      <Bodies list={S.waiting} t={t} shadow={false} />
    </group>
  );
};

/** a police watch tower: four steel legs with cross braces, a planked platform with a railing, a striped canopy */
const WatchTower: React.FC<{ at: V3 }> = ({ at }) => {
  const H = 5.2, w = 1.1;
  return (
    <group position={at}>
      {[-1, 1].map((a) => [-1, 1].map((b) => <mesh key={`${a}${b}`} position={[a * w, H / 2, b * w]} material={M.yellowSteel()} castShadow><cylinderGeometry args={[0.05, 0.05, H, 8]} /></mesh>))}
      {[1.4, 3.0].map((h) => [-1, 1].map((a) => (
        <group key={`${h}${a}`}>
          <mesh position={[a * w, h, 0]} rotation-x={Math.PI / 2} material={M.yellowSteel()}><cylinderGeometry args={[0.03, 0.03, 2 * w, 6]} /></mesh>
          <mesh position={[0, h, a * w]} rotation-z={Math.PI / 2} material={M.yellowSteel()}><cylinderGeometry args={[0.03, 0.03, 2 * w, 6]} /></mesh>
        </group>
      )))}
      <Box p={[0, H, 0]} s={[2 * w + 0.4, 0.12, 2 * w + 0.4]} m={M.plaster("#7a5a3a")} radius={0.02} />
      {[-1, 1].map((a) => <Box key={a} p={[0, H + 0.55, a * (w + 0.18)]} s={[2 * w + 0.4, 0.5, 0.05]} m={M.stripe()} />)}
      {[-1, 1].map((a) => <Box key={`r${a}`} p={[a * (w + 0.18), H + 0.55, 0]} s={[0.05, 0.5, 2 * w + 0.4]} m={M.stripe()} />)}
      {[-1, 1].map((a) => [-1, 1].map((b) => <mesh key={`p${a}${b}`} position={[a * (w + 0.15), H + 1.2, b * (w + 0.15)]} material={M.steel()}><cylinderGeometry args={[0.03, 0.03, 2.4, 6]} /></mesh>))}
      <mesh position={[0, H + 2.75, 0]} rotation-y={Math.PI / 4} material={cached("bdCanopy", () => new THREE.MeshStandardMaterial({ map: stripes("bdCanT", "#d42a22", "#f6f2ea", 8), roughness: 0.8, side: THREE.DoubleSide }))} castShadow>
        <coneGeometry args={[(w + 0.5) * 1.414, 0.9, 4, 1, true]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- crowd, ropes, pullers
function crowdList(density: number): Body[] {
  const out: Body[] = [];
  const step = 0.78;
  for (const s of [-1, 1]) {
    for (let x = -97; x < 97; x += step) {
      for (let z = LANE + 0.5, row = 0; z < EDGE - 0.25; z += step, row++) {
        const key = `c${s}-${Math.round(x * 10)}-${row}`;
        const keep = row === 0 ? 0.97 : row < 3 ? 0.9 : 0.8;
        if (R(key) > density * keep) continue;
        if (POLE_X.some((px) => Math.abs(px - x) < 0.5) && z > EDGE - 0.9) continue;
        const px = x + (R(key + "x") - 0.5) * 0.4, pz = s * (z + (R(key + "z") - 0.5) * 0.35);
        const towardChariot = R(key + "tc") < 0.3;
        const yaw = towardChariot ? (Math.PI - s * 0.6) : s * Math.PI / 2 + (R(key + "y") - 0.5) * 1.0;
        out.push(person(key, [px, groundY(px), pz], yaw, { child: R(key + "ch") < 0.06, raise: row < 2 ? 0.22 : 0.12 }));
      }
    }
  }
  return out;
}

/** a puller per side of each rope, every 0.72 m from just ahead of the chariot */
function pullerList(from: number, to: number): Body[] {
  const out: Body[] = [];
  BD.ropeZ.forEach((rz, ri) => {
    for (let k = 0, x = from + 3.3; x < to - 1; k++, x += 0.72) {
      if (inGap(x, from) || inGap(x - 0.6, from)) continue;
      const side = k % 2 ? 1 : -1;
      const key = `pl${ri}-${k}`;
      const px = x + (R(key + "x") - 0.5) * 0.18;
      const b = person(key, [px, groundY(px), rz + side * (0.3 + R(key + "z") * 0.08)], Math.PI + side * 0.12, { kind: R(key + "k") < 0.12 ? 1 : 0, raise: 0, hat: R(key + "h") < 0.35 ? 1 : 0, hatC: R(key + "hc") < 0.5 ? "#f6f2ea" : "#e0301e" });
      if (b.kind === 0 && R(key + "v") < 0.4) b.top = col(R(key + "vc") < 0.5 ? "#f6f2ea" : "#f08a14");
      out.push(b);
    }
  });
  return out;
}

const G_GRIP = merge([
  new THREE.TorusGeometry(0.098, 0.034, 6, 12, Math.PI * 1.45).rotateZ(-Math.PI * 0.22).rotateY(Math.PI / 2).scale(1, 1, 1),
  new THREE.SphereGeometry(0.055, 8, 6).scale(1.5, 0.75, 1.15).translate(0, 0.1, 0),
  ...[-1.5, -0.5, 0.5, 1.5].map((k) => new THREE.SphereGeometry(0.022, 5, 4).translate(k * 0.026, 0.07, 0.085)),
]);
/** the rope's height where the hands hold it: lower as the pullers lean back */
const ropeY = (pull: number) => 1.31 * Math.cos(0.08 + 0.42 * pull) - 0.27;
/** pullers stand in gangs along each rope with a gap between gangs, where the rope sags */
const GANG = 9, GAP = 2.4;
const inGap = (x: number, from: number) => ((x - from - 3) % GANG + GANG) % GANG > GANG - GAP;
/** a rope's path: down from the chariot's front at `from`, held by the hands through the gangs, sagging between them,
 * then lying loose on the sand */
function ropePath(z: number, from: number, to: number, pull: number, i: number): V3[] {
  const y = ropeY(pull);
  const pts: V3[] = [[from - 0.6, groundY(from) + 1.45, z * 0.9]];
  for (let x = from + 1; x < to - 0.5; x += 0.5) {
    const g0 = from + 3 + Math.floor((x - from - 3) / GANG) * GANG + GANG - GAP;
    let dip = x < from + 3 ? -0.35 * Math.sin((Math.PI * (x - from)) / 3) * (1.1 - pull) + (1.45 - y) * (1 - (x - from) / 3) : 0;
    if (x >= from + 3 && inGap(x, from)) dip -= 0.3 * (1.15 - pull) * Math.sin((Math.PI * (x - g0)) / GAP);
    pts.push([x, groundY(x) + y + dip, z + Math.sin(x * 0.31 + i) * 0.04]);
  }
  pts.push([to + 0.5, groundY(to) + 0.45, z + 0.1], [to + 2.2, groundY(to + 2.2) + 0.08, z + 0.4], [to + 4.5, groundY(to + 4.5) + 0.08, z + 1.1 * (i % 2 ? 1 : -1)], [to + 6, groundY(to + 6) + 0.08, z + 0.6 * (i % 2 ? 1 : -1)]);
  return pts;
}

/** the four ropes and the pullers on them; `pull` 0..1 leans everyone back and slides their feet; `from` the ropes' start (x) */
export const Pullers: React.FC<{ t: number; pull: number; from?: number; to?: number; ropes?: boolean }> = ({ t, pull, from = BD.ropeFrom, to = BD.ropeTo, ropes = true }) => {
  const list = useMemo(() => pullerList(from, to), [from, to]);
  const pq = Math.round(pull * 20) / 20;
  const rope = useMemo(() => merge(BD.ropeZ.map((z, i) => tube(ropePath(z, from, to, pq, i), 0.075, 400, 9))), [from, to, pq]);
  const pose = (b: Body): Pose => {
    const ph = b.ph;
    const p = Math.max(0, Math.min(1, pull + Math.sin(t * 1.6 + ph) * 0.06 * pull));
    const lean = 0.08 + 0.42 * p;
    const rz = BD.ropeZ.reduce((a, z) => (Math.abs(z - b.p[2]) < Math.abs(a - b.p[2]) ? z : a), 99);
    // feet dig and slide back (+x, away from the chariot) as they lean; hands hand-over-hand on the rope ahead of the shoulders
    const dx = 0.32 * p + Math.sin(ph) * 0.05 * p;
    const sx = b.p[0] + dx + Math.sin(lean) * SHOULDER * b.h;
    const y = groundY(sx) + ropeY(pq);
    return { dx, lean, hL: [sx - 0.36, y, rz], hR: [sx - 0.6, y, rz], legR: 0.12 + 0.2 * p, legL: -0.1 - 0.3 * p };
  };
  // hands closed round the rope: fingers curled under, the back of the hand and the knuckles on top
  const grips = useMemo(() => list.map((b) => b.skin), [list]);
  const gx: THREE.Matrix4[] = [], gc: THREE.Color[] = [];
  list.forEach((b, i) => { const ps = pose(b); for (const h of [ps.hL!, ps.hR!]) { gx.push(mtx([h[0], h[1] + 0.005, h[2]], [0, 0, 0], b.h)); gc.push(grips[i]!); } });
  return (
    <group>
      <Inst g={G_GRIP} m={M.skin()} xs={gx} cols={gc} />
      {ropes && <mesh geometry={rope} material={M.rope()} castShadow receiveShadow />}
      <Bodies list={list} t={t} pose={pose} />
    </group>
  );
};

/** the crowd behind the railings on both sides (density `crowd` 0..1) */
export const Crowd: React.FC<{ t: number; crowd: number }> = ({ t, crowd }) => {
  const list = useMemo(() => crowdList(crowd), [Math.round(crowd * 50)]);
  // devotees' flags on bamboo poles above the crowd
  const flags = useMemo(() => Array.from({ length: 22 }, (_, i) => {
    const s = i % 2 ? 1 : -1, x = -90 + R(`df${i}`) * 150;
    return { p: [x, groundY(x), s * (LANE + 1.2 + R(`dfz${i}`) * 5)] as V3, h: 4 + R(`dfh${i}`) * 2.5, c: R(`dfc${i}`) < 0.7 ? M.saffron() : M.flagRed(), ph: R(`dfp${i}`) * TAU };
  }), []);
  return (
    <group>
      <Bodies list={list} t={t} shadow />
      {flags.map((f, i) => (
        <group key={i} position={f.p} rotation-z={Math.sin(t * 0.9 + f.ph) * 0.04}>
          <mesh position={[0, f.h / 2, 0]} material={M.bamboo()} castShadow><cylinderGeometry args={[0.025, 0.03, f.h, 6]} /></mesh>
          <group position={[0, f.h - 0.05, 0]} rotation-y={Math.sin(t * 1.7 + f.ph) * 0.5 + 0.4}>
            <mesh position={[0.6, -0.35, 0]} material={f.c} castShadow>
              <shapeGeometry args={[S_DEVFLAG]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
};

const tri = (x0: number, x1: number, h: number) => { const sh = new THREE.Shape(); sh.moveTo(x0, h); sh.lineTo(x1, 0.05 * h / 0.35); sh.lineTo(x0, -h); sh.closePath(); return sh; };
const S_DEVFLAG = tri(-0.6, 0.65, 0.35), S_TEMPLEFLAG = tri(-2, 2.2, 0.6);
const G_LEG = new THREE.CylinderGeometry(0.025, 0.025, 1, 6), G_PIPE = new THREE.CylinderGeometry(0.022, 0.022, 1, 6);

// ---------------------------------------------------------------------------------------------------- dust
function dotTex() {
  return canvasTexture("bdDot", 64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
}
/** dust hanging in the air over the road, drifting with `t`, thicker round the pullers' feet with `pull` */
export const Dust: React.FC<{ t: number; pull?: number }> = ({ t, pull = 0 }) => {
  const N = 2400, NF = 900;
  const base = useMemo(() => Float32Array.from({ length: N * 3 }, (_, i) => R(`du${i}`)), []);
  const feetB = useMemo(() => Float32Array.from({ length: NF * 3 }, (_, i) => R(`df${i}`)), []);
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3)); return g; }, []);
  const geoF = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NF * 3), 3)); return g; }, []);
  const mat = useMemo(() => new THREE.PointsMaterial({ map: dotTex(), color: "#e6cfa6", size: 0.9, transparent: true, opacity: 0.28, depthWrite: false, sizeAttenuation: true }), []);
  const matF = useMemo(() => new THREE.PointsMaterial({ map: dotTex(), color: "#d8bc8e", size: 0.7, transparent: true, opacity: 0.3, depthWrite: false, sizeAttenuation: true }), []);
  {
    const a = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < N; i++) {
      const x = ((base[i * 3]! * 210 + t * 0.7) % 210) - 105;
      a.setXYZ(i, x, groundY(x) + Math.pow(base[i * 3 + 1]!, 1.8) * 9 + Math.sin(t * 0.5 + i) * 0.15, (base[i * 3 + 2]! - 0.5) * 2 * EDGE);
    }
    a.needsUpdate = true;
    const b = geoF.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < NF; i++) {
      const x = BD.ropeFrom + feetB[i * 3]! * (BD.ropeTo - BD.ropeFrom) + ((t * 0.4 + feetB[i * 3 + 1]! * 3) % 3);
      b.setXYZ(i, x, groundY(x) + Math.pow(feetB[i * 3 + 1]!, 2.5) * 1.6, (feetB[i * 3 + 2]! - 0.5) * 2 * (LANE - 0.4));
    }
    b.needsUpdate = true;
    matF.opacity = 0.08 + 0.32 * pull;
  }
  // a warm haze over the crowd: big, faint, slow puffs
  const NH = 520;
  const hazeB = useMemo(() => Float32Array.from({ length: NH * 3 }, (_, i) => R(`hz${i}`)), []);
  const geoH = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NH * 3), 3)); return g; }, []);
  const matH = useMemo(() => new THREE.PointsMaterial({ map: dotTex(), color: "#ead6b2", size: 12, transparent: true, opacity: 0.2, depthWrite: false, sizeAttenuation: true }), []);
  {
    const h = geoH.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < NH; i++) {
      const x = ((hazeB[i * 3]! * 210 + t * 0.35) % 210) - 105;
      h.setXYZ(i, x, groundY(x) + 1 + hazeB[i * 3 + 1]! * 5, (hazeB[i * 3 + 2]! - 0.5) * 2 * (EDGE - 1));
    }
    h.needsUpdate = true;
  }
  return (
    <group>
      <points geometry={geoH} material={matH} frustumCulled={false} />
      <points geometry={geo} material={mat} frustumCulled={false} />
      <points geometry={geoF} material={matF} frustumCulled={false} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- the temple end
/** a stepped (pancharatha) square plan, half-width 1: the vertical ribs of an Odisha temple */
const PLAN: [number, number][] = (() => {
  const side: [number, number][] = [[0.9, -0.9], [0.9, -0.66], [0.95, -0.66], [0.95, -0.34], [1, -0.34], [1, 0.34], [0.95, 0.34], [0.95, 0.66], [0.9, 0.66]];
  const out: [number, number][] = [];
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a); side.forEach(([x, y]) => out.push([x * c - y * s, x * s + y * c])); }
  return out;
})();
/** a tower lofted from PLAN through (height, half-width) rings, capped at the top */
function loft(rings0: [number, number][]): THREE.BufferGeometry {
  const rings: [number, number][] = [...rings0, [rings0[rings0.length - 1]![0], 0.001]];
  const n = PLAN.length, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const per: number[] = [0];
  for (let i = 1; i <= n; i++) { const a = PLAN[i - 1]!, b = PLAN[i % n]!; per.push(per[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const H = rings[rings.length - 1]![0];
  rings.forEach(([y, r]) => {
    for (let i = 0; i <= n; i++) { const p = PLAN[i % n]!; pos.push(p[0] * r, y, p[1] * r); uv.push((per[i]! / per[n]!) * 4, y / H * 3); }
  });
  for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const G_DEUL = (() => {
  const rings: [number, number][] = [[0, 12.5], [1.6, 12.5], [1.6, 12.0], [18, 12.0], [18.6, 12.3], [19.2, 11.6]];
  for (let i = 1; i <= 40; i++) {
    const u = i / 40, r = 11.6 * Math.max(0.36, Math.pow(Math.cos(u * Math.PI / 2), 0.55) * 0.82 + 0.18 * (1 - u));
    rings.push([19.2 + u * 36.5, i % 4 === 0 ? r * 0.965 : r]);
    if (i % 4 === 0) rings.push([19.2 + u * 36.5 + 0.25, r]);
  }
  rings.push([56.2, 4.2], [57, 3.6]);
  return loft(rings);
})();
/** the amalaka: a ribbed, flattened stone disc */
const G_AMALAKA = (() => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + (i / 16) * Math.PI; pts.push(new THREE.Vector2(3.6 + Math.cos(a) * 2.6, 1.3 + Math.sin(a) * 1.3)); }
  pts.unshift(new THREE.Vector2(0.01, 0)); pts.push(new THREE.Vector2(0.01, 2.6));
  const g = new THREE.LatheGeometry(pts, 48);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 - 0.06 * Math.pow(Math.abs(Math.cos(a * 16)), 0.5); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals();
  return g;
})();
const G_KALASA = (() => {
  const pts = [[0.01, 0], [1.3, 0], [1.6, 0.6], [1.2, 1.4], [0.5, 1.7], [0.9, 2.2], [0.25, 2.6], [0.1, 3.0]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 24);
})();

/** a pidha (pyramidal) roof: tiers of slabs in groups with recesses, a bell and kalasa on top */
const Pidha: React.FC<{ at: V3; half: number; wall: number; tiers: number; top: number }> = ({ at, half, wall, tiers, top }) => {
  const G = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [loft([[0, half + 0.4], [1.2, half + 0.4], [1.2, half], [wall, half]])];
    let y = wall, h = half;
    const dh = (half - top) / tiers, th = 1.0;
    for (let i = 0; i < tiers; i++) {
      parts.push(loft([[0, h], [th * 0.75, h], [th, h - 0.25]]).translate(0, y, 0));
      y += th; h -= dh;
      if (i % 4 === 3) { parts.push(loft([[0, h * 0.85], [0.8, h * 0.85]]).translate(0, y, 0)); y += 0.8; }
    }
    return { g: merge(parts), y };
  }, [half, wall, tiers, top]);
  return (
    <group position={at}>
      <mesh geometry={G.g} material={M.stone()} castShadow receiveShadow />
      <mesh position={[0, G.y, 0]} material={M.stone()} castShadow scale={[top * 0.9, top * 0.8, top * 0.9]}><sphereGeometry args={[1, 24, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
      <mesh position={[0, G.y + top * 0.75, 0]} geometry={G_KALASA} material={M.gold()} scale={top * 0.35} castShadow />
    </group>
  );
};

/** the far end: outer wall, Singhadwara gate with its pidha roof and doorway, the Aruna Stambha, and behind them the
 * Jagannath temple: the jagamohana's pyramid and the deul's curved, ribbed spire, amalaka, kalasa, Nila Chakra and flag */
export const TempleEnd: React.FC<{ t: number }> = ({ t }) => {
  const [gx, gy] = [BD.gate[0], BD.gate[1]];
  const [tx, ty] = [BD.temple[0], BD.temple[1]];
  const flagWave = Math.sin(t * 1.8) * 0.25;
  return (
    <group>
      {/* the outer wall (Meghanada Pacheri) across the end, with coping */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[gx + 1, gy + 3.2, s * 20]} s={[2.2, 7.4, 28]} m={M.laterite()} radius={0.1} />
          <Box p={[gx + 1, gy + 7.0, s * 20]} s={[2.6, 0.35, 28]} m={M.stone()} radius={0.05} />
          <Box p={[gx - 60, gy + 3.2, s * 50]} s={[120, 7.4, 2.2]} m={M.laterite()} radius={0.1} />
        </group>
      ))}
      {/* Singhadwara: the gate block, its doorway, the pidha roof and the two lions */}
      <Box p={[gx, gy + 4.6, 0]} s={[9, 9.2, 12]} m={M.stone()} radius={0.15} />
      <Box p={[gx + 4.52, gy + 2.6, 0]} s={[0.1, 5.2, 3.2]} m={M.dark()} />
      <Box p={[gx + 4.58, gy + 5.4, 0]} s={[0.3, 0.6, 4.4]} m={M.stone()} radius={0.05} />
      <group position={[gx, gy + 9.2, 0]}>
        <Pidha at={[0, 0, 0]} half={5.6} wall={1.4} tiers={8} top={1.6} />
      </group>
      {[-1, 1].map((s) => (
        <group key={s} position={[gx + 5.6, gy, s * 3.0]}>
          <Box p={[0, 0.6, 0]} s={[1.6, 1.2, 1.2]} m={M.stone()} radius={0.08} />
          <mesh position={[0.1, 1.85, 0]} material={M.stone()} castShadow scale={[0.9, 1.2, 0.55]}><sphereGeometry args={[0.6, 14, 10]} /></mesh>
          <mesh position={[0.45, 2.55, 0]} material={M.stone()} castShadow><sphereGeometry args={[0.38, 12, 10]} /></mesh>
        </group>
      ))}
      {/* Aruna Stambha: sixteen-sided monolith on a stepped base, Aruna on top */}
      <group position={[gx + 13, gy, 0]}>
        <Box p={[0, 0.4, 0]} s={[2.6, 0.8, 2.6]} m={M.stone()} radius={0.06} />
        <Box p={[0, 1.1, 0]} s={[1.8, 0.6, 1.8]} m={M.stone()} radius={0.06} />
        <mesh position={[0, 6.2, 0]} material={M.stone()} castShadow><cylinderGeometry args={[0.34, 0.42, 9.6, 16]} /></mesh>
        <mesh position={[0, 11.2, 0]} material={M.stone()} castShadow><cylinderGeometry args={[0.6, 0.4, 0.5, 16]} /></mesh>
        <mesh position={[0, 11.9, 0]} material={M.stone()} castShadow scale={[0.55, 0.9, 0.45]}><sphereGeometry args={[0.5, 12, 10]} /></mesh>
      </group>
      {/* the jagamohana (porch) and nata mandapa in front of the deul */}
      <Pidha at={[tx + 23, ty, 0]} half={10} wall={14} tiers={14} top={2.6} />
      <Pidha at={[tx + 41, ty, 0]} half={7} wall={9} tiers={8} top={2} />
      {/* the deul: ribbed curved spire, amalaka, kalasa, Nila Chakra and the flag */}
      <group position={[tx, ty, 0]}>
        <mesh geometry={G_DEUL} material={M.stone()} castShadow receiveShadow />
        <mesh position={[0, 57, 0]} geometry={G_AMALAKA} material={M.stone()} castShadow />
        <mesh position={[0, 59.6, 0]} geometry={G_KALASA} material={M.gold()} castShadow />
        <group position={[0, 65.6, 0]} rotation-y={Math.PI / 2} scale={2.6}>
          <mesh material={M.gold()} castShadow><torusGeometry args={[1.1, 0.12, 8, 32]} /></mesh>
          {Array.from({ length: 8 }, (_, k) => <mesh key={k} rotation-z={(k / 8) * Math.PI} material={M.gold()}><boxGeometry args={[2.2, 0.08, 0.08]} /></mesh>)}
        </group>
        <mesh position={[0, 69, 0]} material={M.steel()}><cylinderGeometry args={[0.12, 0.12, 8.5, 6]} /></mesh>
        <group position={[0, 72.4, 0]} rotation-y={flagWave + 0.6} scale={2.6}>
          <mesh position={[2.0, -0.6, 0]} material={M.flagRed()}>
            <shapeGeometry args={[S_TEMPLEFLAG]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- the whole set
/** the Bada Danda on Rath Yatra day. `t` seconds; `pull` 0..1 the pullers lean back and slide; `crowd` 0..1 how packed
 * the sides are; `ropes` false leaves the ropes (and pullers) to the chariot's own model; `ropeFrom` moves the ropes'
 * start (the chariot's front); `temple` false drops the far end; `town` false drops the rows of houses behind the street; `houses` which side's street houses to draw (-1, +1); `lowNear` cuts the +z side down to its ground floor (and drops the town
 * behind it), so a camera from +z sees the whole street like a stage set */
export const BadaDanda: React.FC<{ t: number; pull?: number; crowd?: number; ropes?: boolean; ropeFrom?: number; temple?: boolean; dust?: boolean; town?: boolean; houses?: number[]; lowNear?: boolean }> = ({
  t, pull = 0.6, crowd = 0.85, ropes = true, ropeFrom = BD.ropeFrom, temple = true, dust = true, town = true, houses = [-1, 1], lowNear = false,
}) => (
  <group>
    <Road />
    <Houses t={t} sides={houses} low={lowNear ? [1] : []} />
    {town && <Town t={t} sides={lowNear ? [-1] : [-1, 1]} />}
    <Poles t={t} />
    <LaneRailing />
    <Crowd t={t} crowd={crowd} />
    {ropes && <Pullers t={t} pull={pull} from={ropeFrom} to={ropeFrom + (BD.ropeTo - BD.ropeFrom)} />}
    <Barricade t={t} />
    {temple && <TempleEnd t={t} />}
    {dust && <Dust t={t} pull={pull} />}
  </group>
);

export default {};
