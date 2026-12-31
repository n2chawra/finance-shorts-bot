// A Magh Mela pontoon bridge (peepe ka pul) across the Ganga at Prayagraj, first made for v-20261231-71, in metres.
// The road runs along x, the river flows along +z (upstream is -z), the water at rest is y = 0. From the bank end:
// a sandy bank (x < -25.6) with a road of chequered plates on the sand, sandbags at the abutment and a hinged link
// ramp onto the floating deck; then 13 transverse rows, 5.8 m apart, of two closed steel drums (pontoons, 9.6 m long,
// 1.6 m across, black with rust, ring weld seams, manholes, lifting lugs and a nose eye) floating about a third under
// water; four longitudinal I-beams on welded saddles over the drums, spliced at each row; cross channels every
// 0.725 m; chequered steel plates 5.6 m wide with straw and sand on top; angle kerbs and fascia channels; bamboo
// posts lashed to the edge with two coir ropes, tall bamboo poles with saffron flags; galvanised lamp posts with an
// overhead cable; an anchor wire from every drum's upstream nose slanting into the brown Ganga; foam where the current
// meets the drums, wakes down their sides, marigolds drifting; and a dense crowd of pilgrims walking toward +x, some
// with bundles on their heads, police at the rails. `load` 0..1 fills the deck and sinks the drums a little deeper.
// Pure functions of their props (`t` seconds); no figure or word is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { mergeBufferGeometries } from "three-stdlib";
import type { V3 } from "./stage";
import { canvasTexture } from "../textures";
import { finish } from "../materials";
import { bevelBoxGeometry, bevelExtrude } from "../Bevel";
import { RiverSurface } from "./nature";
import { Bodies, person, type Body } from "./badadanda";

const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ---------------------------------------------------------------------------------------------------- dimensions
const PR = 0.8;              // pontoon radius (a 1.6 m drum)
const PL = 9.6;              // pontoon length, along the current (z)
const PEND = 1.15;           // the rounded end of a drum
const PAIR = 1.02;           // each drum's centre from its row's line
const STEP = 5.8;            // rows apart
const ROW0 = -22;
const NROW = 13;
const ROWS = Array.from({ length: NROW }, (_, i) => ROW0 + i * STEP);
const DECK_X0 = ROW0 - 1.5;
const DECK_X1 = ROWS[NROW - 1]! + 1.9;
const HALF = 2.8;            // half the road's width
const YC = PR / 3;           // drum centre at load 0: a third of its diameter under water
const Y_TOP = YC + PR;
const SAD_H = 0.15, BEAM_H = 0.25, CH_H = 0.1, PLATE_T = 0.012;
const Y_BEAM = Y_TOP + SAD_H;
const Y_CH = Y_BEAM + BEAM_H;
const Y_PLATE = Y_CH + CH_H;
const DECK = Y_PLATE + PLATE_T;
const BEAM_Z = [-2.4, -0.85, 0.85, 2.4];
const BANK = 1.5;            // the bank's top (sand)
const RTOP = BANK + 0.012;   // the bank road's plates
const HINGE = -29.4;         // where the link ramp rests on the bank
const SHORE = -25.6;         // the water's edge
const BANK_X0 = -140;
const SINK = 0.24;           // how much deeper a full deck pushes the drums
const WALK_X0 = -66, WALK_X1 = DECK_X1 - 0.4;
const POST_DX = 1.45;

const pontoonX = ROWS.flatMap((r) => [r - PAIR, r + PAIR]);

/** how far the drums sink under a deck this full (0..1) */
export const pulSink = (load: number) => SINK * clamp01(load);
/** the walking surface's height at x (bank, ramp or deck) for this load */
export function pulWalkY(x: number, load: number): number {
  const deck = DECK - pulSink(load) + 0.006;
  const xe = DECK_X0 + 0.4;
  if (x >= xe) return deck;
  if (x <= HINGE) return RTOP;
  return RTOP + ((x - HINGE) / (xe - HINGE)) * (deck - RTOP);
}

/** the set's numbers: size/centre for the turntable; rows, drums, deck and bank for directing */
export const PUL = {
  size: [60, 8, 14] as V3,
  centre: [-8, 0, 0] as V3,
  rows: ROWS,
  step: STEP,
  pontoonX,
  pontoon: { radius: PR, length: PL, centreY: YC },
  halfWidth: HALF,
  deck: { from: DECK_X0, to: DECK_X1, y: DECK },
  bank: { top: BANK, shore: SHORE, hinge: HINGE },
  /** the upstream nose of drum i (index into pontoonX) at this load */
  nose: (i: number, load = 0.6): V3 => [pontoonX[i] ?? 0, YC - pulSink(load), -PL / 2],
  walkY: pulWalkY,
  sink: pulSink,
};

// ---------------------------------------------------------------------------------------------------- helpers
const rr = (seed: string, i: number) => random(`pp-${seed}-${i}`);
const R = (k: string) => random(`pp-${k}`);
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const mtx = (p: V3, r: V3 = [0, 0, 0], s: V3 | number = 1) => {
  _e.set(r[0], r[1], r[2], "XYZ"); _q.setFromEuler(_e); _p.set(p[0], p[1], p[2]);
  if (typeof s === "number") _s.set(s, s, s); else _s.set(s[0], s[1], s[2]);
  return new THREE.Matrix4().compose(_p, _q, _s);
};
const UP = new THREE.Vector3(0, 1, 0);
/** a unit cylinder (radius 1, height 1 along y) stretched from a to b with radius r */
const between = (a: V3, b: V3, r: number) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  return new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(r, len, r));
};
const col = (h: string) => new THREE.Color(h);
const merge = (gs: THREE.BufferGeometry[]) => {
  const flat = gs.map((g) => (g.index ? g.toNonIndexed() : g));
  flat.forEach((g) => { if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position!.count * 2), 2)); });
  return mergeBufferGeometries(flat) ?? new THREE.BufferGeometry();
};
const sagLine = (a: V3, b: V3, sag: number, n = 8): V3[] => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
});
const tube = (pts: V3[], r: number, seg: number, radial = 5) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, radial, false);

/** an instanced mesh from matrices (and colours), re-uploaded each render */
const Inst: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; xs: THREE.Matrix4[]; cols?: THREE.Color[]; shadow?: boolean; receive?: boolean }> = ({ g, m, xs, cols, shadow = true, receive = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    xs.forEach((x, i) => im.setMatrixAt(i, x));
    if (cols) cols.forEach((c, i) => im.setColorAt(i, c));
    im.count = xs.length;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
  });
  return <instancedMesh key={xs.length} ref={ref} args={[g, m, Math.max(1, xs.length)]} castShadow={shadow} receiveShadow={receive} frustumCulled={false} />;
};

function speck(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, a: number) {
  g.globalAlpha = a;
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(rr(seed, i * 5) * cols.length)]!;
    const rad = r0 + rr(seed, i * 5 + 1) * (r1 - r0);
    g.beginPath(); g.ellipse(rr(seed, i * 5 + 2) * w, rr(seed, i * 5 + 3) * h, rad, rad * (0.5 + rr(seed, i * 5 + 4) * 0.6), rr(seed, i * 7) * 3, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}

// ---------------------------------------------------------------------------------------------------- textures
// the drum's lathe: u goes round it (u = 0.5 on top, the waterline near u = 0.2 and 0.8), v along it
const P_N = 10, P_MID = 16, P_PTS = 1 + (P_N + 1) * 2 + (P_MID - 1) + 1;
const vOf = (z: number) => (1 + P_N + ((z + PL / 2 - PEND) / (PL - 2 * PEND)) * P_MID) / (P_PTS - 1);
const SEAMS = [-PL / 2 + PEND, -3, -1.5, 0, 1.5, 3, PL / 2 - PEND];

function pontoonMap() {
  return canvasTexture("ppDrum", 1024, 512, (g) => {
    const W = 1024, H = 512;
    g.fillStyle = "#2a2a2b"; g.fillRect(0, 0, W, H);
    speck(g, "dm", W, H, 260, ["#232324", "#333335", "#2e2c2a", "#38383a"], 10, 60, 0.55);
    // sun-faded, dusty top
    const top = g.createLinearGradient(0.3 * W, 0, 0.7 * W, 0);
    top.addColorStop(0, "rgba(120,112,98,0)"); top.addColorStop(0.5, "rgba(120,112,98,0.32)"); top.addColorStop(1, "rgba(120,112,98,0)");
    g.fillStyle = top; g.fillRect(0, 0, W, H);
    // below the waterline: river silt and slime; a tide band of brown mud at the line
    for (const [a, b] of [[0, 0.2], [0.8, 1]] as const) { g.fillStyle = "#3b3324"; g.fillRect(a * W, 0, (b - a) * W, H); }
    for (const c of [0.215, 0.785]) {
      const gr = g.createLinearGradient((c - 0.05) * W, 0, (c + 0.05) * W, 0);
      gr.addColorStop(0, "rgba(110,84,52,0)"); gr.addColorStop(0.5, "rgba(122,92,56,0.8)"); gr.addColorStop(1, "rgba(110,84,52,0)");
      g.fillStyle = gr; g.fillRect((c - 0.05) * W, 0, 0.1 * W, H);
    }
    speck(g, "sl", W * 0.2, H, 140, ["#4a4028", "#2f2a1c", "#554a30"], 4, 22, 0.6);
    g.save(); g.translate(0.8 * W, 0); speck(g, "sl2", W * 0.2, H, 140, ["#4a4028", "#2f2a1c", "#554a30"], 4, 22, 0.6); g.restore();
    // rust bleeding from every weld seam and from random pits, running down the sides toward the water
    const streak = (v: number, u0: number, dir: number, len: number, w: number, a: number) => {
      const x0 = u0 * W, x1 = (u0 + dir * len) * W;
      const gr = g.createLinearGradient(x0, 0, x1, 0);
      gr.addColorStop(0, `rgba(150,72,30,${a})`); gr.addColorStop(0.6, `rgba(120,60,28,${a * 0.5})`); gr.addColorStop(1, "rgba(110,56,26,0)");
      g.fillStyle = gr; g.fillRect(Math.min(x0, x1), (1 - v) * H - w / 2, Math.abs(x1 - x0), w);
    };
    SEAMS.forEach((z, k) => {
      const v = vOf(z);
      g.fillStyle = "rgba(14,14,14,0.9)"; g.fillRect(0, (1 - v) * H - 2, W, 4);
      for (let i = 0; i < 22; i++) {
        const u0 = 0.3 + rr(`ss${k}`, i) * 0.4;
        if (rr(`sq${k}`, i) < 0.5) streak(v + (rr(`sv${k}`, i) - 0.5) * 0.012, u0, u0 < 0.5 ? -1 : 1, 0.03 + rr(`sl${k}`, i) * 0.12, 1 + rr(`sw${k}`, i) * 3, 0.15 + rr(`sa${k}`, i) * 0.25);
      }
    });
    for (let i = 0; i < 90; i++) {
      const u0 = 0.25 + rr("pit", i) * 0.5;
      streak(rr("pv", i), u0, u0 < 0.5 ? -1 : 1, 0.02 + rr("pl", i) * 0.1, 1 + rr("pw", i) * 3, 0.12 + rr("pa", i) * 0.22);
    }
    // rust blooms and bare chips where feet and ropes rubbed
    speck(g, "rb", W, H, 260, ["#5a3020", "#6e4024", "#4a2c1c", "#7a4a2a"], 3, 16, 0.45);
    speck(g, "ch", W, H, 220, ["#5d5b56", "#6f6c66", "#4a4845"], 1.5, 6, 0.8);
    // the longitudinal weld seam along the top
    g.fillStyle = "rgba(16,16,16,0.9)"; g.fillRect(0.5 * W - 2, 0, 4, H);
    g.fillStyle = "rgba(16,16,16,0.7)"; g.fillRect(0.335 * W - 1, 0, 3, H); g.fillRect(0.665 * W - 1, 0, 3, H);
  });
}
/** chequered plate: raised slanted lugs, alternating, worn shiny on the wheel lines, rust at the edges */
function chequer(bump: boolean) {
  return canvasTexture(bump ? "ppChqB" : "ppChq", 256, 1024, (g) => {
    g.fillStyle = bump ? "#606060" : "#7d817f"; g.fillRect(0, 0, 256, 1024);
    if (!bump) speck(g, "cq", 256, 1024, 180, ["#6f7270", "#8c8f8c", "#757165", "#6a655a"], 6, 30, 0.5);
    g.lineCap = "round";
    for (let y = 0; y < 1024 / 9; y++) for (let x = 0; x < 256 / 9; x++) {
      const cx = x * 9 + 4.5 + (y % 2) * 4.5, cy = y * 9 + 4.5;
      const a = (x + y) % 2 ? 0.785 : -0.785;
      g.strokeStyle = bump ? "#e8e8e8" : "rgba(170,172,168,0.75)"; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(cx - Math.cos(a) * 3.4, cy - Math.sin(a) * 3.4); g.lineTo(cx + Math.cos(a) * 3.4, cy + Math.sin(a) * 3.4); g.stroke();
    }
    if (bump) return;
    // rust creeping in from the plate edges and bolt holes
    for (const [x, y, w, h] of [[0, 0, 256, 22], [0, 1002, 256, 22], [0, 0, 14, 1024], [242, 0, 14, 1024]] as const) {
      g.fillStyle = "rgba(128,70,34,0.5)"; g.fillRect(x, y, w, h);
    }
    speck(g, "cr", 256, 1024, 70, ["#8a4a22", "#6e3a1c", "#9a5a2a"], 3, 16, 0.55);
    // dust and sand blown into the pattern
    speck(g, "cd", 256, 1024, 900, ["#b49a72", "#a89070", "#c2aa80"], 0.8, 2.5, 0.45);
  }, !bump);
}
/** straw (paral) and sand laid on the road; transparent where the plates show through */
function strawMap() {
  return canvasTexture("ppStraw", 1024, 512, (g) => {
    g.clearRect(0, 0, 1024, 512);
    // sand drifts: a ragged band down the middle, thinning to patches at the edges
    for (let i = 0; i < 70; i++) {
      const x = rr("sd", i) * 1024, y = 90 + rr("sdy", i) * 332, rx = 40 + rr("sdr", i) * 120, ry = 40 + rr("sdq", i) * 90;
      g.fillStyle = ["#c7aa7c", "#bfa170", "#cdb387", "#b9996a"][i % 4]!;
      g.beginPath();
      for (let k = 0; k <= 14; k++) { const a = (k / 14) * TAU; const f = 0.7 + rr(`sk${i}`, k) * 0.4; g.lineTo(x + Math.cos(a) * rx * f, y + Math.sin(a) * ry * f); }
      g.closePath(); g.fill();
    }
    speck(g, "sg", 1024, 512, 4000, ["#a88d62", "#d8c29a", "#9c8058"], 0.7, 2, 0.5);
    // straw: thousands of stalks, most along the road, crushed into the middle
    for (let i = 0; i < 5200; i++) {
      const x = rr("st", i) * 1024, y = 40 + rr("sty", i) * 432;
      const mid = 1 - Math.abs(y - 256) / 216;
      if (rr("stk", i) > 0.35 + mid * 0.65) continue;
      const a = (rr("sta", i) - 0.5) * (rr("stm", i) < 0.7 ? 0.9 : 3.1), len = 8 + rr("stl", i) * 26;
      g.strokeStyle = ["#d8b862", "#c9a24c", "#e2c77a", "#b48c3e", "#a98a52"][Math.floor(rr("stc", i) * 5)]!;
      g.lineWidth = 1 + rr("stw", i) * 1.6;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
    }
    // footprints and marigold petals trodden in
    g.fillStyle = "rgba(120,96,60,0.55)";
    for (let i = 0; i < 120; i++) {
      const x = rr("fp", i) * 1024, y = 120 + rr("fpy", i) * 272;
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 3, y + s * 6, 7, 3.2, 0, 0, TAU); g.fill(); }
    }
    speck(g, "mg", 1024, 512, 160, ["#f0a020", "#e87818", "#f6c43a"], 1.5, 3.5, 0.95);
  });
}
function sandMap() {
  return canvasTexture("ppSand", 1024, 1024, (g) => {
    g.fillStyle = "#c8ad82"; g.fillRect(0, 0, 1024, 1024);
    speck(g, "b1", 1024, 1024, 240, ["#bea172", "#d4bb92", "#c2a67a", "#ceb489"], 30, 120, 0.35);
    speck(g, "b2", 1024, 1024, 9000, ["#a88a60", "#e0c8a0", "#9a7e58", "#e8d4b0"], 0.8, 2.6, 0.6);
    g.fillStyle = "#a48660";
    for (let i = 0; i < 220; i++) {
      const x = rr("bf", i) * 1024, y = rr("bfy", i) * 1024, a = rr("bfa", i) * TAU;
      g.globalAlpha = 0.16 + rr("bfo", i) * 0.2;
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + Math.cos(a + 1.57) * 7 * s, y + Math.sin(a + 1.57) * 7 * s, 11, 5, a, 0, TAU); g.fill(); }
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 400; i++) {
      const x = rr("bs", i) * 1024, y = rr("bsy", i) * 1024, a = rr("bsa", i) * TAU, l = 6 + rr("bsl", i) * 18;
      g.strokeStyle = "rgba(210,180,100,0.8)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    speck(g, "bp", 1024, 1024, 160, ["#f0a020", "#e87818", "#f6c43a", "#d8401a"], 1.5, 4, 0.9);
  });
}
function bambooMap() {
  return canvasTexture("ppBamboo", 64, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 64, 0);
    gr.addColorStop(0, "#8e7a46"); gr.addColorStop(0.45, "#c9b276"); gr.addColorStop(1, "#7f6c3c");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(90,70,40,${0.12 + rr("bb", i) * 0.2})`; g.fillRect(rr("bx", i) * 64, 0, 1 + rr("bw", i) * 2, 256); }
    for (const y of [4, 70, 136, 202]) { g.fillStyle = "#5e4c2a"; g.fillRect(0, y, 64, 5); g.fillStyle = "rgba(240,225,170,0.5)"; g.fillRect(0, y + 5, 64, 2); }
    speck(g, "bd", 64, 256, 40, ["#5a4a2c", "#3e3420"], 0.8, 2.5, 0.5);
  });
}
function ropeMap() {
  return canvasTexture("ppRope", 64, 16, (g) => {
    g.fillStyle = "#9c7c4c"; g.fillRect(0, 0, 64, 16);
    g.strokeStyle = "#6e5432"; g.lineWidth = 3;
    for (let x = -16; x < 80; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 10, 16); g.stroke(); }
    speck(g, "rp", 64, 16, 40, ["#c4a472", "#5a4428"], 0.5, 1.5, 0.7);
  });
}
/** woven polypropylene sacks, white and faded, some with a coloured stripe */
function sackMap() {
  return canvasTexture("ppSack", 256, 128, (g) => {
    g.fillStyle = "#e4dece"; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = "rgba(150,140,120,0.35)"; g.lineWidth = 1;
    for (let i = 0; i < 256; i += 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); }
    for (let i = 0; i < 128; i += 3) { g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
    g.fillStyle = "rgba(40,120,70,0.55)"; g.fillRect(0, 54, 256, 8);
    speck(g, "sk", 256, 128, 60, ["#a8946a", "#8a7a5a", "#c0ae86"], 3, 14, 0.45);
  });
}
function woodMap() {
  return canvasTexture("ppWood", 256, 64, (g) => {
    g.fillStyle = "#6e5236"; g.fillRect(0, 0, 256, 64);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${40 + rr("wg", i) * 40},28,16,0.5)`; g.lineWidth = 1 + rr("ww", i) * 2; const y = rr("wy", i) * 64; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 4, 170, y - 4, 256, y + 2); g.stroke(); }
    speck(g, "wd", 256, 64, 40, ["#4a3622", "#8a6a46"], 1, 5, 0.5);
  });
}
function foamPatch() {
  return canvasTexture("ppFoam", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      const a = rr("fa", i) * TAU, d = Math.pow(rr("fd", i), 0.7) * 118;
      const x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.8, r = 2 + rr("fr", i) * 9 * (1 - d / 140);
      g.fillStyle = `rgba(246,238,222,${0.25 + (1 - d / 120) * 0.6})`;
      g.beginPath(); g.ellipse(x, y, r * 1.4, r, a, 0, TAU); g.fill();
    }
  });
}
function wakeMap() {
  return canvasTexture("ppWake", 128, 512, (g) => {
    g.clearRect(0, 0, 128, 512);
    for (let i = 0; i < 260; i++) {
      const x = 64 + (rr("wx", i) - 0.5) * 100 * (0.4 + rr("wy", i) * 0.6), y = rr("wy", i) * 512, len = 20 + rr("wl", i) * 80;
      const side = 1 - Math.abs(x - 64) / 64;
      g.strokeStyle = `rgba(240,232,214,${0.15 + side * 0.55})`; g.lineWidth = 1.5 + rr("ww", i) * 4;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rr("wd", i) - 0.5) * 8, y + len); g.stroke();
    }
    speck(g, "wb", 128, 512, 220, ["rgba(246,238,222,0.8)"], 1, 3.5, 0.6);
  });
}
const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };

// ---------------------------------------------------------------------------------------------------- materials
const mats = new Map<string, THREE.Material>();
const cached = <M extends THREE.Material>(k: string, make: () => M): M => { const h = mats.get(k); if (h) return h as M; const m = make(); mats.set(k, m); return m; };
const M = {
  drum: () => cached("ppDrumM", () => finish(new THREE.MeshStandardMaterial({ map: pontoonMap(), roughness: 0.62, metalness: 0.3 }), "paint")),
  weld: () => cached("ppWeld", () => finish(new THREE.MeshStandardMaterial({ color: "#3a2c22", roughness: 0.7, metalness: 0.5 }), "metal")),
  rusty: () => cached("ppRusty", () => finish(new THREE.MeshStandardMaterial({ color: "#6e4a32", roughness: 0.78, metalness: 0.45 }), "metal")),
  girder: () => cached("ppGirder", () => finish(new THREE.MeshStandardMaterial({ color: "#4a4a48", roughness: 0.6, metalness: 0.55 }), "metal")),
  primer: () => cached("ppPrimer", () => finish(new THREE.MeshStandardMaterial({ color: "#7c3626", roughness: 0.7, metalness: 0.2 }), "paint")),
  plate: () => cached("ppPlate", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: chequer(false), bumpMap: chequer(true), bumpScale: 2.2, roughness: 0.5, metalness: 0.6 }), "metal")),
  straw: () => cached("ppStrawM", () => new THREE.MeshStandardMaterial({ map: rep(strawMap(), 1, 1), alphaTest: 0.45, roughness: 0.95, side: THREE.DoubleSide })),
  sand: () => cached("ppSandM", () => new THREE.MeshStandardMaterial({ map: rep(sandMap(), 1, 1), vertexColors: true, roughness: 0.97 })),
  bamboo: () => cached("ppBambooM", () => new THREE.MeshStandardMaterial({ map: bambooMap(), roughness: 0.55 })),
  rope: () => cached("ppRopeM", () => new THREE.MeshStandardMaterial({ map: rep(ropeMap(), 24, 1), roughness: 0.95 })),
  lash: () => cached("ppLash", () => new THREE.MeshStandardMaterial({ color: "#8a6a3e", roughness: 0.95 })),
  flag: () => cached("ppFlag", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85, side: THREE.DoubleSide })),
  galv: () => cached("ppGalv", () => finish(new THREE.MeshStandardMaterial({ color: "#a9aeb0", roughness: 0.42, metalness: 0.85 }), "metal")),
  lampHead: () => cached("ppLampH", () => finish(new THREE.MeshStandardMaterial({ color: "#3b3e42", roughness: 0.45, metalness: 0.4 }), "paint")),
  lens: () => cached("ppLens", () => new THREE.MeshStandardMaterial({ color: "#e8eef2", emissive: "#fff6e0", emissiveIntensity: 0.35, roughness: 0.15 })),
  cable: () => cached("ppCable", () => new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.6 })),
  wire: () => cached("ppWire", () => finish(new THREE.MeshStandardMaterial({ color: "#4e4b46", roughness: 0.45, metalness: 0.8 }), "metal")),
  sack: () => cached("ppSackM", () => new THREE.MeshStandardMaterial({ color: "#ffffff", map: sackMap(), roughness: 0.9 })),
  wood: () => cached("ppWoodM", () => new THREE.MeshStandardMaterial({ map: woodMap(), roughness: 0.85 })),
  foam: () => cached("ppFoamM", () => new THREE.MeshStandardMaterial({ map: foamPatch(), transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })),
  wake: () => cached("ppWakeM", () => new THREE.MeshStandardMaterial({ map: rep(wakeMap(), 1, 1), transparent: true, opacity: 0.22, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })),
  marigold: () => cached("ppMarigold", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8 })),
  cloth: () => cached("ppCloth", () => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92 })),
};

// ---------------------------------------------------------------------------------------------------- geometry (made once)
/** the drum: a lathe along z, its ends rounded down to a small flat end plate */
const G_DRUM = (() => {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, -PL / 2)];
  const end: THREE.Vector2[] = [];
  for (let i = 0; i <= P_N; i++) { const a = (i / P_N) * (Math.PI / 2); end.push(new THREE.Vector2(PR * (0.3 + 0.7 * Math.sin(a)), PEND * (1 - Math.cos(a)))); }
  end.forEach((p) => pts.push(new THREE.Vector2(p.x, -PL / 2 + p.y)));
  for (let i = 1; i < P_MID; i++) pts.push(new THREE.Vector2(PR, -PL / 2 + PEND + ((PL - 2 * PEND) * i) / P_MID));
  [...end].reverse().forEach((p) => pts.push(new THREE.Vector2(p.x, PL / 2 - p.y)));
  pts.push(new THREE.Vector2(0, PL / 2));
  return new THREE.LatheGeometry(pts, 36).rotateX(Math.PI / 2);
})();
const G_SEAM = new THREE.TorusGeometry(PR + 0.004, 0.013, 4, 40);
const G_SEAM_END = new THREE.TorusGeometry(PR * 0.3 + 0.002, 0.012, 4, 20);
const G_MANHOLE = merge([new THREE.CylinderGeometry(0.25, 0.25, 0.05, 20).translate(0, 0.025, 0), new THREE.CylinderGeometry(0.2, 0.21, 0.035, 20).translate(0, 0.065, 0),
  new THREE.TorusGeometry(0.06, 0.012, 4, 10).rotateX(Math.PI / 2).translate(0, 0.088, 0)]);
const G_BOLT = new THREE.CylinderGeometry(0.016, 0.016, 0.03, 6);
/** a lifting lug or nose eye: a rounded plate with a hole, in the y-z plane, its foot at the origin */
const lugShape = (w: number, h: number, hole: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.closePath();
  const p = new THREE.Path(); p.absarc(0, h - w / 2, hole, 0, TAU, true); s.holes.push(p);
  return s;
};
const G_LUG = bevelExtrude(lugShape(0.16, 0.18, 0.04), 0.03, 0.004, 2, 16).rotateY(Math.PI / 2);
/** the nose eye points out along -z from the end plate: its hole 0.11 m out */
const G_EYE = bevelExtrude(lugShape(0.16, 0.19, 0.045), 0.035, 0.004, 2, 16).rotateY(Math.PI / 2).rotateX(-Math.PI / 2);
const G_SHACKLE = new THREE.TorusGeometry(0.075, 0.017, 6, 16);
const G_CLIP = bevelBoxGeometry([0.07, 0.05, 0.06], 0.01);
/** the saddle welded on the drum's crown under each beam: its foot follows the drum, a cap plate on top */
const G_SADDLE = (() => {
  const w = 0.6, s = new THREE.Shape();
  const arc = (x: number) => Math.sqrt(PR * PR - x * x) - PR;
  s.moveTo(-w / 2, arc(-w / 2)); s.lineTo(-w / 2 + 0.06, SAD_H - 0.02); s.lineTo(w / 2 - 0.06, SAD_H - 0.02); s.lineTo(w / 2, arc(w / 2));
  for (let i = 1; i < 12; i++) { const x = w / 2 - (w * i) / 12; s.lineTo(x, arc(x)); }
  s.closePath();
  const body = bevelExtrude(s, 0.22, 0.008, 2);
  const cap = bevelBoxGeometry([0.62, 0.02, 0.3], 0.006).translate(0, SAD_H - 0.01, 0);
  const rib = (z: number) => new THREE.BoxGeometry(0.012, SAD_H * 0.9, 0.14).translate(0, SAD_H * 0.45 - 0.02, z);
  return merge([body, cap, rib(0.17), rib(-0.17)]);
})();
/** an I-beam of unit length along x, its foot at y = 0 */
const G_IBEAM = (() => {
  const b = 0.15, h = BEAM_H, tf = 0.016, tw = 0.01, s = new THREE.Shape();
  s.moveTo(-b / 2, 0); s.lineTo(b / 2, 0); s.lineTo(b / 2, tf); s.lineTo(tw / 2, tf); s.lineTo(tw / 2, h - tf); s.lineTo(b / 2, h - tf); s.lineTo(b / 2, h);
  s.lineTo(-b / 2, h); s.lineTo(-b / 2, h - tf); s.lineTo(-tw / 2, h - tf); s.lineTo(-tw / 2, tf); s.lineTo(-b / 2, tf); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(Math.PI / 2);
})();
/** a channel across the road (along z), its foot at y = 0 */
const G_CHAN = (() => {
  const h = CH_H, b = 0.05, t = 0.008, s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(b, 0); s.lineTo(b, t); s.lineTo(t, t); s.lineTo(t, h - t); s.lineTo(b, h - t); s.lineTo(b, h); s.lineTo(0, h); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 2 * HALF + 0.2, bevelEnabled: false }).translate(-b / 2, 0, -(HALF + 0.1));
})();
/** the fascia channel down each deck edge (unit length along x), its web outward (+z), foot at y = 0 */
const G_FASCIA = (() => {
  const h = 0.2, b = 0.07, t = 0.009, s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(-b, 0); s.lineTo(-b, t); s.lineTo(-t, t); s.lineTo(-t, h - t); s.lineTo(-b, h - t); s.lineTo(-b, h); s.lineTo(0, h); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(Math.PI / 2);
})();
/** the kerb angle (unit length along x): its upright leg on the outer edge (+z) */
const G_KERB = (() => {
  const s = new THREE.Shape(), a = 0.09, t = 0.01;
  s.moveTo(0, 0); s.lineTo(0, a); s.lineTo(-t, a); s.lineTo(-t, t); s.lineTo(-a, t); s.lineTo(-a, 0); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(Math.PI / 2);
})();
const G_PLATE = new THREE.BoxGeometry(POST_DX - 0.012, PLATE_T, 2 * HALF);
const G_SPLICE = new THREE.BoxGeometry(0.46, BEAM_H * 0.7, 0.01);
const G_CYL = new THREE.CylinderGeometry(1, 1, 1, 7);
const G_POST = (() => { const g = new THREE.CylinderGeometry(0.036, 0.042, 1.5, 8); return g; })();
const G_POLE = (() => {
  const g = new THREE.CylinderGeometry(0.03, 0.042, 4.2, 8);
  const uv = g.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 3);
  return g;
})();
const G_NODE = new THREE.TorusGeometry(0.04, 0.008, 4, 10).rotateX(Math.PI / 2);
const G_LASH = new THREE.TorusGeometry(0.046, 0.014, 4, 10).rotateX(Math.PI / 2);
/** a pennant: a long triangle with a cloth ripple baked in, its hoist edge on the pole (x = 0) */
const G_FLAG = (() => {
  const g = new THREE.PlaneGeometry(1.15, 0.68, 12, 4).translate(0.575, 0, 0);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), u = x / 1.15;
    p.setY(i, p.getY(i) * (1 - u * 0.88));
    p.setZ(i, Math.sin(u * Math.PI * 1.6) * 0.09 * (0.3 + u) - u * 0.06);
  }
  g.computeVertexNormals();
  return g;
})();
/** a lamp post from its foot at the deck edge: pole, clamps, curved arm reaching in (+z), head and lens */
const LAMP_H = 6.0;
const G_LAMP_STEEL = merge([
  new THREE.CylinderGeometry(0.05, 0.08, LAMP_H + 0.45, 12).translate(0, (LAMP_H - 0.45) / 2, 0),
  bevelBoxGeometry([0.2, 0.08, 0.2], 0.01).translate(0, -0.1, -0.02), bevelBoxGeometry([0.2, 0.08, 0.2], 0.01).translate(0, -0.38, -0.02),
  new THREE.CylinderGeometry(0.1, 0.1, 0.06, 12).translate(0, 0.03, 0),
  tube([[0, LAMP_H - 0.35, 0], [0, LAMP_H + 0.25, 0.35], [0, LAMP_H + 0.32, 1.0], [0, LAMP_H + 0.26, 1.45]], 0.032, 16, 8),
  tube([[0, LAMP_H - 0.9, 0], [0, LAMP_H - 0.3, 0.55], [0, LAMP_H + 0.27, 0.95]], 0.016, 10, 5),
]);
const G_LAMP_HEAD = new THREE.CapsuleGeometry(0.11, 0.42, 4, 12).rotateX(Math.PI / 2).scale(1.1, 0.5, 1).translate(0, LAMP_H + 0.22, 1.62);
const G_LAMP_LENS = new THREE.BoxGeometry(0.17, 0.012, 0.44).translate(0, LAMP_H + 0.165, 1.64);
const G_SACK = new THREE.CapsuleGeometry(0.17, 0.32, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.55, 0.85);
const G_PLANE = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const G_MARIGOLD = new THREE.IcosahedronGeometry(0.045, 1).scale(1, 0.6, 1);
const G_GARLAND = new THREE.TorusGeometry(0.22, 0.04, 6, 16).rotateX(Math.PI / 2);
const G_BUNDLE = new THREE.SphereGeometry(1, 10, 7).scale(0.2, 0.11, 0.17);

// ---------------------------------------------------------------------------------------------------- the drums
/** every drum with its seams, manholes, lugs, nose eye and saddles; drawn at load 0 (the float group sinks it) */
const Pontoons: React.FC = () => {
  const P = useMemo(() => {
    const drum: THREE.Matrix4[] = [], seam: THREE.Matrix4[] = [], seamEnd: THREE.Matrix4[] = [], man: THREE.Matrix4[] = [], bolt: THREE.Matrix4[] = [];
    const lug: THREE.Matrix4[] = [], eye: THREE.Matrix4[] = [], saddle: THREE.Matrix4[] = [];
    pontoonX.forEach((x, i) => {
      const roll = (R(`roll${i}`) - 0.5) * 0.16;
      drum.push(mtx([x, YC, 0], [0, 0, roll]));
      SEAMS.slice(1, -1).forEach((z) => seam.push(mtx([x, YC, z])));
      for (const s of [-1, 1]) {
        seam.push(mtx([x, YC, s * (PL / 2 - PEND)]));
        seamEnd.push(mtx([x, YC, s * (PL / 2 - 0.004)]));
        const mz = s * 1.86;
        man.push(mtx([x, Y_TOP - 0.01, mz]));
        for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; bolt.push(mtx([x + Math.cos(a) * 0.225, Y_TOP + 0.05, mz + Math.sin(a) * 0.225])); }
        lug.push(mtx([x, Y_TOP - 0.01, s * 3.35]));
      }
      eye.push(mtx([x, YC, -PL / 2 + 0.01]));
      BEAM_Z.forEach((z) => saddle.push(mtx([x, Y_TOP, z])));
    });
    return { drum, seam, seamEnd, man, bolt, lug, eye, saddle };
  }, []);
  return (
    <group>
      <Inst g={G_DRUM} m={M.drum()} xs={P.drum} />
      <Inst g={G_SEAM} m={M.weld()} xs={P.seam} shadow={false} />
      <Inst g={G_SEAM_END} m={M.weld()} xs={P.seamEnd} shadow={false} />
      <Inst g={G_MANHOLE} m={M.girder()} xs={P.man} />
      <Inst g={G_BOLT} m={M.rusty()} xs={P.bolt} shadow={false} />
      <Inst g={G_LUG} m={M.rusty()} xs={P.lug} />
      <Inst g={G_EYE} m={M.rusty()} xs={P.eye} />
      <Inst g={G_SADDLE} m={M.primer()} xs={P.saddle} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- the deck
const postXs = (x0: number, x1: number) => { const out: number[] = []; for (let x = x0; x <= x1 + 1e-6; x += POST_DX) out.push(x); return out; };
const DECK_POSTS = postXs(DECK_X0 + 0.25, DECK_X1 - 0.2);
const BANK_POSTS = postXs(-72, HINGE - 0.4);
const LAMPS: { x: number; s: number }[] = [];
for (let k = 0; ROW0 + 2.9 + k * 5.8 < DECK_X1 - 1; k++) LAMPS.push({ x: ROW0 + 2.9 + k * 5.8, s: k % 2 ? 1 : -1 });

/** beams, splices, channels, plates, straw, kerbs, fascias, posts, ropes, flags and lamps over the drums (load 0) */
const Deck: React.FC<{ t: number }> = ({ t }) => {
  const P = useMemo(() => {
    const beam: THREE.Matrix4[] = [], splice: THREE.Matrix4[] = [], bolt: THREE.Matrix4[] = [], chan: THREE.Matrix4[] = [], plate: THREE.Matrix4[] = [], plateC: THREE.Color[] = [];
    const edge: THREE.Matrix4[] = [], kerb: THREE.Matrix4[] = [];
    const joints = [DECK_X0, ...ROWS, DECK_X1];
    for (let i = 0; i + 1 < joints.length; i++) {
      const a = joints[i]! + 0.01, b = joints[i + 1]! - 0.01;
      BEAM_Z.forEach((z) => beam.push(mtx([(a + b) / 2, Y_BEAM, z], [0, 0, 0], [b - a, 1, 1])));
    }
    ROWS.forEach((x) => BEAM_Z.forEach((z) => {
      for (const s of [-1, 1]) {
        splice.push(mtx([x, Y_BEAM + BEAM_H / 2, z + s * 0.011]));
        for (let k = 0; k < 6; k++) bolt.push(mtx([x - 0.16 + (k % 3) * 0.16, Y_BEAM + BEAM_H / 2 + (k < 3 ? -0.05 : 0.05), z + s * 0.022], [Math.PI / 2, 0, 0]));
      }
    }));
    for (let x = DECK_X0 + 0.12; x < DECK_X1 - 0.05; x += 0.725) chan.push(mtx([x, Y_CH, 0]));
    for (let x = DECK_X0 + POST_DX / 2; x < DECK_X1; x += POST_DX) {
      plate.push(mtx([Math.min(x, DECK_X1 - POST_DX / 2), Y_PLATE + PLATE_T / 2, 0]));
      plateC.push(new THREE.Color().setScalar(0.82 + R(`pl${Math.round(x * 10)}`) * 0.22));
    }
    for (const s of [-1, 1]) {
      edge.push(mtx([(DECK_X0 + DECK_X1) / 2, Y_CH - 0.1, s * (HALF + 0.1)], [0, s < 0 ? Math.PI : 0, 0], [DECK_X1 - DECK_X0, 1, 1]));
      kerb.push(mtx([(DECK_X0 + DECK_X1) / 2, DECK, s * (HALF - 0.005)], [0, s > 0 ? Math.PI : 0, 0], [DECK_X1 - DECK_X0, 1, 1]));
    }
    return { beam, splice, bolt, chan, plate, plateC, edge, kerb };
  }, []);
  const strawGeo = useMemo(() => {
    const len = DECK_X1 - DECK_X0 - 0.2;
    const g = new THREE.PlaneGeometry(len, 2 * HALF - 0.25, 1, 1).rotateX(-Math.PI / 2).translate((DECK_X0 + DECK_X1) / 2, DECK + 0.006, 0);
    const uv = g.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (len / 11));
    return g;
  }, []);
  return (
    <group>
      <Inst g={G_IBEAM} m={M.girder()} xs={P.beam} />
      <Inst g={G_SPLICE} m={M.rusty()} xs={P.splice} />
      <Inst g={G_BOLT} m={M.rusty()} xs={P.bolt} shadow={false} />
      <Inst g={G_CHAN} m={M.rusty()} xs={P.chan} />
      <Inst g={G_FASCIA} m={M.girder()} xs={P.edge} />
      <Inst g={G_PLATE} m={M.plate()} xs={P.plate} cols={P.plateC} />
      <Inst g={G_KERB} m={M.girder()} xs={P.kerb} />
      <mesh geometry={strawGeo} material={M.straw()} receiveShadow />
      <Railing xs={DECK_POSTS} foot={Y_CH - 0.12} top={DECK} t={t} seed="d" />
      <Lamps list={LAMPS} y={DECK} />
    </group>
  );
};

/** bamboo posts lashed at the edge, every 4th a tall pole with a saffron pennant, two coir ropes between */
const Railing: React.FC<{ xs: number[]; foot: number; top: number; t: number; seed: string }> = ({ xs, foot, top, t, seed }) => {
  const P = useMemo(() => {
    const post: THREE.Matrix4[] = [], pole: THREE.Matrix4[] = [], node: THREE.Matrix4[] = [], lash: THREE.Matrix4[] = [];
    const ropes: THREE.BufferGeometry[] = [];
    const flags: { p: V3; ph: number; c: THREE.Color }[] = [];
    for (const s of [-1, 1]) {
      const z = s * (HALF + 0.08);
      const pts: V3[] = [];
      xs.forEach((x, i) => {
        const tall = (i + (s > 0 ? 2 : 0)) % 4 === 0;
        const lean = (rr(`${seed}ln${s}`, i) - 0.5) * 0.05;
        if (tall) {
          pole.push(mtx([x, foot + 2.1, z], [lean, 0, (rr(`${seed}lz${s}`, i) - 0.5) * 0.04]));
          flags.push({ p: [x, foot + 4.0, z], ph: rr(`${seed}fp${s}`, i) * TAU, c: rr(`${seed}fc${s}`, i) < 0.75 ? col("#f2760e") : col("#e0a21a") });
        } else post.push(mtx([x, foot + 0.75, z], [lean, 0, 0]));
        for (const h of [0.35, 0.72]) node.push(mtx([x, top + h + rr(`${seed}nd${s}`, i) * 0.1, z]));
        for (const h of [0.55, 1.02]) lash.push(mtx([x, top + h, z]));
        pts.push([x, 0, z]);
      });
      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i]!, b = pts[i + 1]!;
        for (const h of [0.55, 1.02]) ropes.push(tube(sagLine([a[0], top + h, a[2]], [b[0], top + h, b[2]], 0.05 + rr(`${seed}sg${s}${h}`, i) * 0.05, 6), 0.013, 6, 4));
      }
    }
    return { post, pole, node, lash, rope: merge(ropes), flags };
  }, [xs, foot, top, seed]);
  const flagX = P.flags.map((f) => mtx(f.p, [0, -0.55 + Math.sin(t * 1.7 + f.ph) * 0.35, Math.sin(t * 2.3 + f.ph) * 0.05], [1, 1, Math.sin(t * 2.9 + f.ph * 1.3) * 0.8 + 0.4]));
  return (
    <group>
      <Inst g={G_POST} m={M.bamboo()} xs={P.post} />
      <Inst g={G_POLE} m={M.bamboo()} xs={P.pole} />
      <Inst g={G_NODE} m={M.lash()} xs={P.node} shadow={false} />
      <Inst g={G_LASH} m={M.lash()} xs={P.lash} shadow={false} />
      <mesh geometry={P.rope} material={M.rope()} castShadow />
      <Inst g={G_FLAG} m={M.flag()} xs={flagX} cols={P.flags.map((f) => f.c)} />
    </group>
  );
};

/** galvanised lamp posts clamped to the edge, arms over the road, and the black supply cable sagging between them */
const Lamps: React.FC<{ list: { x: number; s: number }[]; y: number }> = ({ list, y }) => {
  const P = useMemo(() => {
    const xs = list.map((l) => mtx([l.x, y, l.s * (HALF + 0.22)], [0, l.s > 0 ? Math.PI : 0, 0]));
    const cables: THREE.BufferGeometry[] = [];
    for (const s of [-1, 1]) {
      const mine = list.filter((l) => l.s === s);
      for (let i = 0; i + 1 < mine.length; i++)
        cables.push(tube(sagLine([mine[i]!.x, y + LAMP_H - 0.6, s * (HALF + 0.3)], [mine[i + 1]!.x, y + LAMP_H - 0.6, s * (HALF + 0.3)], 0.55, 10), 0.012, 14, 4));
    }
    return { xs, cable: merge(cables) };
  }, [list, y]);
  return (
    <group>
      <Inst g={G_LAMP_STEEL} m={M.galv()} xs={P.xs} />
      <Inst g={G_LAMP_HEAD} m={M.lampHead()} xs={P.xs} />
      <Inst g={G_LAMP_LENS} m={M.lens()} xs={P.xs} shadow={false} />
      <mesh geometry={P.cable} material={M.cable()} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- the anchors and the water
/** the anchor wire from every drum's upstream nose eye down into the river (the anchor stays; the eye sinks with load) */
const Anchors: React.FC<{ sink: number }> = ({ sink }) => {
  const xs: THREE.Matrix4[] = [], sh: THREE.Matrix4[] = [], clip: THREE.Matrix4[] = [];
  pontoonX.forEach((x, i) => {
    const hole: V3 = [x, YC - sink + 0.0, -PL / 2 - 0.12];
    const far: V3 = [x + (R(`ax${i}`) - 0.5) * 1.2, -3.2, -PL / 2 - 10.5];
    const d = new THREE.Vector3(far[0] - hole[0], far[1] - hole[1], far[2] - hole[2]).normalize();
    const ring: V3 = [hole[0] + d.x * 0.075, hole[1] + d.y * 0.075, hole[2] + d.z * 0.075];
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    sh.push(new THREE.Matrix4().compose(new THREE.Vector3(...ring), q, new THREE.Vector3(1, 1, 1)));
    const start: V3 = [hole[0] + d.x * 0.15, hole[1] + d.y * 0.15, hole[2] + d.z * 0.15];
    xs.push(between(start, far, 0.028));
    for (const k of [0.32, 0.45]) clip.push(new THREE.Matrix4().compose(new THREE.Vector3(hole[0] + d.x * k, hole[1] + d.y * k, hole[2] + d.z * k), q, new THREE.Vector3(1, 1, 1)));
  });
  return (
    <group>
      <Inst g={G_CYL} m={M.wire()} xs={xs} />
      <Inst g={G_SHACKLE} m={M.galv()} xs={sh} />
      <Inst g={G_CLIP} m={M.rusty()} xs={clip} />
    </group>
  );
};

/** foam piled on each drum's upstream nose, wakes streaming down its sides, rings where the wires enter, marigolds drifting */
const Foam: React.FC<{ t: number; sink: number }> = ({ t, sink }) => {
  const P = useMemo(() => {
    const patch: THREE.Matrix4[] = [], wake: THREE.Matrix4[] = [];
    pontoonX.forEach((x, i) => {
      const w = 1 + R(`fw${i}`) * 0.3;
      patch.push(mtx([x, 0.07, -PL / 2 + 0.15], [0, R(`fr${i}`) * 3, 0], [2.3 * w, 1, 1.5 * w]));
      for (const s of [-1, 1]) wake.push(mtx([x + s * (PR + 0.12), 0.06, 0.4], [0, s * 0.03, 0], [0.4, 1, PL * 0.8]));
      wake.push(mtx([x, 0.06, PL / 2 + 2.5], [0, 0, 0], [1.2, 1, 5]));
    });
    return { patch, wake };
  }, []);
  const ring = pontoonX.map((x, i) => {
    // where the wire meets the water
    const hole: V3 = [x, YC - sink, -PL / 2 - 0.12];
    const far: V3 = [x + (R(`ax${i}`) - 0.5) * 1.2, -3.2, -PL / 2 - 10.5];
    const k = hole[1] / (hole[1] - far[1]);
    return mtx([hole[0] + (far[0] - hole[0]) * k, 0.07, hole[2] + (far[2] - hole[2]) * k], [0, i, 0], [0.6, 1, 0.9]);
  });
  const wakeMat = M.wake();
  if (wakeMat.map) wakeMat.map.offset.set(0, -t * 0.12);
  const flowers = useMemo(() => Array.from({ length: 170 }, (_, i) => ({
    x: (ROWS[Math.floor(R(`mgr${i}`) * NROW)] ?? 0) + STEP / 2 + (R(`mgx${i}`) - 0.5) * 1.5,
    z: R(`mgz${i}`) * 60 - 30, c: col(["#f4a01c", "#ee7d12", "#f6c232", "#e8501a"][i % 4]!), ph: R(`mgp${i}`) * TAU, g: i % 14 === 0,
  })), []);
  const fl = flowers.filter((f) => !f.g), gl = flowers.filter((f) => f.g);
  const at = (f: { x: number; z: number; ph: number }) => {
    const z = (((f.z + t * 1.1 + 30) % 60) + 60) % 60 - 30;
    return [f.x + Math.sin(t * 0.4 + f.ph) * 0.2, 0.035 + Math.sin(t * 1.3 + f.ph) * 0.015, z] as V3;
  };
  return (
    <group>
      <Inst g={G_PLANE} m={M.foam()} xs={[...P.patch, ...ring]} shadow={false} />
      <Inst g={G_PLANE} m={wakeMat} xs={P.wake} shadow={false} />
      <Inst g={G_MARIGOLD} m={M.marigold()} xs={fl.map((f) => mtx(at(f), [0, f.ph, 0]))} cols={fl.map((f) => f.c)} shadow={false} />
      <Inst g={G_GARLAND} m={M.marigold()} xs={gl.map((f) => mtx(at(f), [0.1, f.ph, 0]))} cols={gl.map((f) => f.c)} shadow={false} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- the bank and the ramp
const bankY = (x: number, z: number) => {
  const shore = SHORE + Math.sin(z * 0.21) * 0.7 + Math.sin(z * 0.07 + 1) * 1.2;
  const road = Math.abs(z) < HALF + 0.6 ? 1 : 0;
  const top = BANK - 0.004 + (1 - road) * (Math.sin(x * 0.9 + z * 0.4) * 0.04 + Math.sin(x * 0.23 - z * 0.61) * 0.07 - 0.04);
  const fall = clamp01((Math.abs(z) - 100) / 25) + clamp01((BANK_X0 + 15 - x) / 15);
  let y: number;
  const brow = shore - 3.6;
  if (x <= brow) y = top;
  else if (x < shore) { const u = (x - brow) / (shore - brow); y = top * (1 - u * u * (3 - 2 * u)); }
  else y = -(x - shore) * 1.1;
  return y - fall * 3;
};
const Bank: React.FC<{ t: number }> = ({ t }) => {
  const sill = useMemo(() => bevelBoxGeometry([0.3, 0.14, 2 * HALF + 0.6], 0.02), []);
  const geo = useMemo(() => {
    const w = SHORE + 3 - BANK_X0, d = 260;
    const g = new THREE.PlaneGeometry(w, d, 240, 110).rotateX(-Math.PI / 2).translate(BANK_X0 + w / 2, 0, 0);
    const p = g.attributes.position!, uv = g.attributes.uv!;
    const c = new Float32Array(p.count * 3);
    const dry = col("#ffffff"), wet = col("#8a7660");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = bankY(x, z);
      p.setY(i, y);
      uv.setXY(i, x / 9, z / 9);
      const k = clamp01((0.35 - y) / 0.35);
      const cc = dry.clone().lerp(wet, k);
      c[i * 3] = cc.r; c[i * 3 + 1] = cc.g; c[i * 3 + 2] = cc.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const P = useMemo(() => {
    const plate: THREE.Matrix4[] = [], plateC: THREE.Color[] = [], sack: THREE.Matrix4[] = [], sackC: THREE.Color[] = [];
    for (let x = HINGE - POST_DX / 2 - 0.02; x > -95; x -= POST_DX) {
      plate.push(mtx([x, BANK + PLATE_T / 2, 0], [0, 0, (R(`bpz${Math.round(x)}`) - 0.5) * 0.006]));
      plateC.push(new THREE.Color().setScalar(0.78 + R(`bpc${Math.round(x * 10)}`) * 0.2));
    }
    // the sandbag abutment down the bank's face under the ramp, stepped like a stair
    for (let layer = 0; layer < 5; layer++) for (let k = 0; k < 18; k++) {
      const x = HINGE + 0.55 + layer * 0.5 + (k % 2) * 0.06, z = -3.3 + k * 0.39 + (layer % 2) * 0.18;
      if (z > 3.4) continue;
      const y = bankY(x, z);
      if (y < -0.1) continue;
      for (let h = 0; h < 4 - layer && y + h * 0.17 < BANK; h++) {
        sack.push(mtx([x - h * 0.08, y + 0.08 + h * 0.17, z], [0, Math.PI / 2 + (R(`sk${layer}${k}${h}`) - 0.5) * 0.3, (R(`sr${layer}${k}${h}`) - 0.5) * 0.15]));
        sackC.push(new THREE.Color().setScalar(0.82 + R(`sc${layer}${k}${h}`) * 0.2));
      }
    }
    return { plate, plateC, sack, sackC };
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={M.sand()} receiveShadow castShadow />
      <Inst g={G_PLATE} m={M.plate()} xs={P.plate} cols={P.plateC} />
      <Inst g={G_SACK} m={M.sack()} xs={P.sack} cols={P.sackC} />
      <mesh position={[HINGE, BANK - 0.06, 0]} material={M.wood()} castShadow receiveShadow>
        <primitive object={sill} attach="geometry" />
      </mesh>
      <Railing xs={BANK_POSTS} foot={BANK - 0.35} top={BANK} t={t} seed="b" />
      <Lamps list={[{ x: HINGE - 7, s: -1 }, { x: HINGE - 13, s: 1 }, { x: HINGE - 19, s: -1 }]} y={BANK} />
    </group>
  );
};

/** the hinged link ramp from the bank's sill onto the deck: two beams, channels, plates, kerbs and straw; its far end
 * rides on the deck, so its slope follows the load */
const Ramp: React.FC<{ sink: number }> = ({ sink }) => {
  const a: V3 = [HINGE, RTOP, 0], bx = DECK_X0 + 0.4, by = DECK - sink + PLATE_T;
  const len = Math.hypot(bx - a[0], by - a[1]), ang = Math.atan2(by - a[1], bx - a[0]);
  const P = useMemo(() => {
    const plate: THREE.Matrix4[] = [], chan: THREE.Matrix4[] = [], beam: THREE.Matrix4[] = [];
    const n = Math.round(len / POST_DX);
    for (let i = 0; i < n; i++) plate.push(mtx([(i + 0.5) * (len / n), -PLATE_T / 2, 0], [0, 0, 0], [(len / n) / (POST_DX - 0.012), 1, 1]));
    for (let x = 0.3; x < len - 0.6; x += 0.725) chan.push(mtx([x, -PLATE_T - CH_H, 0]));
    for (const z of [-1.6, 1.6]) beam.push(mtx([(len - 0.9) / 2 + 0.1, -PLATE_T - CH_H - 0.2, z], [0, 0, 0], [len - 0.9, 0.8, 1]));
    return { plate, chan, beam };
  }, [Math.round(len * 100)]);
  const straw = useMemo(() => new THREE.PlaneGeometry(len - 0.3, 2 * HALF - 0.3).rotateX(-Math.PI / 2).translate(len / 2, 0.004, 0), [Math.round(len * 100)]);
  return (
    <group position={a} rotation-z={ang}>
      <Inst g={G_PLATE} m={M.plate()} xs={P.plate} />
      <Inst g={G_CHAN} m={M.rusty()} xs={P.chan} />
      <Inst g={G_IBEAM} m={M.girder()} xs={P.beam} />
      <Inst g={G_KERB} m={M.girder()} xs={[-1, 1].map((s) => mtx([len / 2, 0, s * (HALF - 0.005)], [0, s > 0 ? Math.PI : 0, 0], [len, 1, 1]))} />
      <mesh geometry={straw} material={M.straw()} receiveShadow />
      {/* the hinge pins at the sill */}
      <Inst g={G_CYL} m={M.galv()} xs={[-1.6, 1.6].map((z) => mtx([0.05, -0.1, z], [Math.PI / 2, 0, 0], [0.05, 0.3, 0.05]))} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- the pilgrims
type Walker = { b: Body; x0: number; z: number; v: number; bundle: boolean; key: number };
const LANES = Array.from({ length: 8 }, (_, i) => -2.3 + i * (4.6 / 7));
function walkers(load: number): Walker[] {
  const out: Walker[] = [];
  LANES.forEach((z0, li) => {
    const v = 0.72 + ((li * 5) % 3) * 0.06;
    for (let x = WALK_X0, k = 0; x < WALK_X1; x += 0.74, k++) {
      const key = `w${li}-${k}`;
      if (R(key) > clamp01(load) * 0.95) continue;
      const child = R(key + "c") < 0.07;
      const b = person(`pp${key}`, [0, 0, 0], (R(key + "y") - 0.5) * 0.3, { child, raise: 0.04 });
      out.push({ b, x0: x + (R(key + "x") - 0.5) * 0.35, z: z0 + (R(key + "z") - 0.5) * 0.28, v, bundle: !child && R(key + "bn") < 0.18, key: k });
    }
  });
  return out;
}
const POLICE = [-36, -17.5, 1.5, 19, 36].map((x, i) => ({ x, s: i % 2 ? 1 : -1 }));

/** the crowd walking toward +x along the bank road, up the ramp and over the deck, with police at the rails */
const Pilgrims: React.FC<{ t: number; load: number; crowd: number }> = ({ t, load, crowd }) => {
  const base = useMemo(() => walkers(crowd), [Math.round(crowd * 40)]);
  const span = WALK_X1 - WALK_X0;
  const moved = useMemo(() => base.map((w) => {
    const d = w.v * t;
    const x = WALK_X0 + ((((w.x0 - WALK_X0 + d) % span) + span) % span);
    return { ...w.b, p: [x, pulWalkY(x, load), w.z] as V3 };
  }), [base, t, load]);
  const pose = (b: Body, i: number) => {
    const w = base[i]!;
    const ph = (w.v * t) / 0.36 + b.ph;
    const sw = Math.sin(ph) * (b.h < 0.8 ? 0.28 : 0.34);
    return { legL: sw, legR: -sw, aL: b.aL > 1 ? b.aL : 0.06 - sw * 0.7, aR: w.bundle ? 2.95 : b.aR > 1 ? b.aR : 0.06 + sw * 0.7, lean: 0.04 };
  };
  const bundles = moved.map((b, i) => (base[i]!.bundle ? i : -1)).filter((i) => i >= 0);
  const police = useMemo(() => POLICE.map((p, i) => person(`ppol${i}`, [p.x, 0, p.s * (HALF - 0.35)], p.s * Math.PI / 2 + 0.3, { kind: 0, top: "#8a7a4e", low: "#857550", hat: 1, hatC: "#6a5a38", raise: 0 })), []);
  const policeNow = police.map((b) => ({ ...b, p: [b.p[0], pulWalkY(b.p[0], load), b.p[2]] as V3 }));
  return (
    <group>
      <Bodies list={moved} t={t} pose={pose} />
      <Bodies list={policeNow} t={t} pose={() => ({ aL: 0.15, aR: 0.15 })} />
      <Inst g={G_BUNDLE} m={M.cloth()} xs={bundles.map((i) => { const b = moved[i]!; return mtx([b.p[0], b.p[1] + 1.8 * b.h, b.p[2]], [0, R(`bnr${i}`) * 3, 0], b.h); })}
        cols={bundles.map((i) => col(["#f2efe6", "#c8302a", "#e0b020", "#2f6fa8", "#d27a2a", "#7a4a8a"][Math.floor(R(`bnc${base[i]!.key}${i}`) * 6)]!))} />
    </group>
  );
};

// ---------------------------------------------------------------------------------------------------- the bridge
export type PeepaPulProps = {
  /** seconds: the river, the flags and the walking */
  t: number;
  /** 0..1: how full the deck is; it also sinks the drums up to 0.24 m deeper */
  load?: number;
  /** the crowd's density 0..1 (default: the load) */
  crowd?: number;
  /** draw the Ganga (off for an inset of your own water) */
  water?: boolean;
  /** draw the bank, its road and the link ramp */
  bank?: boolean;
  people?: boolean;
};

/** the pontoon bridge with its bank, the brown Ganga and the pilgrims on it */
export const PeepaPul: React.FC<PeepaPulProps> = ({ t, load = 0.6, crowd, water = true, bank = true, people = true }) => {
  const sink = pulSink(load);
  const foamAt = useMemo(() => [2, 6, 10, 14, 18, 22].map((i) => [pontoonX[i] ?? 0, -PL / 2 + 0.2, 1.4] as [number, number, number]), []);
  return (
    <group>
      <group position-y={-sink}>
        <Pontoons />
        <Deck t={t} />
      </group>
      <Anchors sink={sink} />
      {water && (
        <>
          <RiverSurface size={[700, 700]} at={[0, 0, 0]} t={t} flow={[0, 1.1]} wave={0.05} scale={5} foam={0.12} murk={0.7} deep="#3c2c1a" shallow="#6a5232" foamAt={foamAt} segments={[200, 200]} />
          <Foam t={t} sink={sink} />
        </>
      )}
      {bank && (
        <>
          <Bank t={t} />
          <Ramp sink={sink} />
        </>
      )}
      {people && <Pilgrims t={t} load={load} crowd={crowd ?? load} />}
    </group>
  );
};

export default {};
