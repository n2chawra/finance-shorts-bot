// Kaise Chalta Hai, social day 2026-12-28, item 1: the Qutub Minar, Delhi, in metres (y up, the axis at x = z = 0).
// Five tapering storeys, 72.5 m, 14.32 m wide at the foot and 2.75 m at the top. A wedge of the outer wall facing the
// viewer (+z) is taken out for the whole height; the stone core and all 379 steps winding round it stay whole.
// Angles `a` run from +z toward +x.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { Tree } from "../../three/daylight/models";
import { canvasTex, Human, mat, speckle, std, type Pose } from "./art-20261222-kch";

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const at = (r: number, a: number, y: number): V3 => [r * Math.sin(a), y, r * Math.cos(a)];

/** a still camera with a shifted lens (`shift`, in frame widths): the tower stands upright away from the middle */
export type ShiftPose = Pose & { shift: number };
const lens = (c: THREE.PerspectiveCamera, p: ShiftPose, w: number, h: number) => {
  c.position.set(...p.pos); c.up.set(0, 1, 0); c.lookAt(...p.look);
  c.fov = p.fov; c.aspect = w / h; c.near = 0.05; c.far = 900;
  c.setViewOffset(w, h, -p.shift * w, 0, w, h);
  c.updateProjectionMatrix(); c.updateMatrixWorld();
};
export const ShiftCam: React.FC<{ pose: ShiftPose; w: number; h: number }> = ({ pose, w, h }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => lens(camera, pose, w, h));
  return null;
};
export const project = (p: V3, pose: ShiftPose, w: number, h: number): [number, number] => {
  const c = new THREE.PerspectiveCamera(); lens(c, pose, w, h);
  const v = new THREE.Vector3(...p).project(c);
  return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
};

// ---- the tower's numbers -----------------------------------------------------------------------------------
/** foot, then the floor of each balcony, then the roof */
export const LV = [0.9, 29, 44.5, 57, 65, 72.5];
/** the wall's outer radius at the foot and the head of each storey */
const RW: [number, number][] = [[7.16, 5.15], [4.8, 4.0], [3.8, 3.1], [2.8, 2.2], [1.95, 1.375]];
const storey = (y: number) => { let s = 0; while (s < 4 && y > LV[s + 1]!) s++; return s; };
export const wallR = (y: number) => { const s = storey(y); return lerp(RW[s]![0], RW[s]![1], Math.min(1, Math.max(0, (y - LV[s]!) / (LV[s + 1]! - LV[s]!)))); };
/** inside of the wall and the core: they taper smoothly */
export const innerR = (y: number) => lerp(4.95, 1.12, Math.min(1, y / 72.5) ** 0.92);
export const coreR = (y: number) => lerp(1.95, 0.32, Math.min(1, y / 72.5) ** 0.92);
/** the opening */
export const CUT: [number, number] = [-21 * RAD, 84 * RAD];
const A0 = CUT[1], A1 = CUT[0] + TAU;

export const STEPS = 379;
const Y0 = 1.0, RISE = (71.4 - Y0) / STEPS;
/** where each step starts (angle), its tread's height */
const STEP = (() => {
  const out: { a: number; y: number; da: number }[] = []; let a = 150 * RAD;
  for (let i = 0; i < STEPS; i++) { const da = TAU / lerp(47, 27, i / STEPS); out.push({ a, y: Y0 + (i + 1) * RISE, da }); a += da; }
  return out;
})();
/** a point on step i, `t` of the way from the core to the wall */
export const onStep = (i: number, t = 0.5): V3 => { const s = STEP[i]!; return at(lerp(coreR(s.y), innerR(s.y), t), s.a + s.da / 2, s.y); };
/** the steps facing the viewer, near a height */
export const stepNear = (y: number, deg: number) => {
  let best = 0, d = 1e9;
  STEP.forEach((s, i) => { const off = Math.abs(Math.atan2(Math.sin(s.a - deg * RAD), Math.cos(s.a - deg * RAD))); const e = off * 8 + Math.abs(s.y - y); if (e < d) { d = e; best = i; } });
  return best;
};

// ---- surfaces -----------------------------------------------------------------------------------------------
/** a surface of revolution whose radius may change with the angle: outside faces out, `inside` faces the axis */
function ring(y0: number, y1: number, ny: number, rf: (y: number, a: number) => number, a0 = A0, a1 = A1, na = 360, tile: [number, number] = [4, 4], inside = false, v01 = false): THREE.BufferGeometry {
  const P: number[] = [], U: number[] = [], I: number[] = [];
  const rr = rf((y0 + y1) / 2, 0);
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= na; i++) {
    const y = lerp(y0, y1, j / ny), a = lerp(a0, a1, i / na);
    P.push(...at(rf(y, a), a, y)); U.push((a * rr) / tile[0], v01 ? j / ny : y / tile[1]);
  }
  const w = na + 1;
  for (let j = 0; j < ny; j++) for (let i = 0; i < na; i++) {
    const p = j * w + i, q = p + 1, r = p + w, s = r + 1;
    if (inside) I.push(p, r, q, q, r, s); else I.push(p, q, r, q, s, r);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}
/** a flat ring at height y */
function disc(y: number, r0: number, r1: number, a0 = A0, a1 = A1, up = true): THREE.BufferGeometry {
  const n = 160, P: number[] = [], U: number[] = [], I: number[] = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); const p = at(r0, a, y), q = at(r1, a, y); P.push(...p, ...q); U.push(p[0] / 4, p[2] / 4, q[0] / 4, q[2] / 4); }
  for (let i = 0; i < n; i++) { const p = i * 2; if (up) I.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); else I.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}
/** the cut face of the wall at angle a, between two radii that follow the height */
function face(a: number, r0: (y: number) => number, r1: (y: number) => number, y0: number, y1: number, ny: number): THREE.BufferGeometry {
  const P: number[] = [], U: number[] = [], I: number[] = [];
  for (let j = 0; j <= ny; j++) { const y = lerp(y0, y1, j / ny); for (const r of [r0(y), r1(y)]) { P.push(...at(r, a, y)); U.push(r / 3, y / 3); } }
  for (let j = 0; j < ny; j++) { const p = j * 2; I.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}

// ---- stone -------------------------------------------------------------------------------------------------
const courses = (g: G, seed: string, base: string, tones: string[], joint: string, rows = 8, cols = 5) => {
  const W = 1024, h = W / rows;
  g.fillStyle = base; g.fillRect(0, 0, W, W);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const w = W / cols, x = c * w + (r % 2) * w * 0.5, n = `${seed}${r}-${c}`;
    g.globalAlpha = 0.25 + random(`${n}a`) * 0.6; g.fillStyle = tones[Math.floor(random(`${n}t`) * tones.length)]!;
    for (const k of [0, -W]) g.fillRect(x + k, r * h, w, h);
    g.globalAlpha = 0.85; g.strokeStyle = joint; g.lineWidth = 5;
    for (const k of [0, -W]) g.strokeRect(x + k, r * h, w, h);
    g.globalAlpha = 0.35; g.strokeStyle = "#fff0dc"; g.lineWidth = 3;
    for (const k of [0, -W]) { g.beginPath(); g.moveTo(x + k + 5, r * h + 6); g.lineTo(x + k + w - 5, r * h + 6); g.stroke(); }
  }
  g.globalAlpha = 1;
  speckle(g, seed, W, W, 500, tones, 3, 22, 0.25);
};
const stone = (key: string, base: string, tones: string[], joint: string, rows = 8, cols = 5, side: THREE.Side = THREE.FrontSide) => mat(`qm-${key}`, () =>
  new THREE.MeshStandardMaterial({ map: canvasTex(`qm-${key}`, 1024, 1024, (g) => courses(g, key, base, tones, joint, rows, cols)), roughness: 0.88, side }));

/** a carved band: an invented lattice of eight-point stars, buds and running scrolls. No script, no letters. */
const band = (key: string, ground: string, line: string, shade: string) => mat(`qm-band-${key}`, () => new THREE.MeshStandardMaterial({
  roughness: 0.85, map: canvasTex(`qm-band-${key}`, 512, 512, (g) => {
    g.fillStyle = ground; g.fillRect(0, 0, 512, 512);
    const star = (x: number, y: number, r: number) => { for (const t of [0, Math.PI / 4]) { g.save(); g.translate(x, y); g.rotate(t); g.strokeRect(-r, -r, 2 * r, 2 * r); g.restore(); } g.beginPath(); g.arc(x, y, r * 0.5, 0, TAU); g.stroke(); };
    for (const [c, o, w] of [[shade, 7, 20], [line, 0, 16]] as const) {
      g.strokeStyle = c; g.lineWidth = w;
      for (const x of [0, 256, 512]) star(x + o, 256 + o, 78);
      g.beginPath(); for (let i = 0; i <= 64; i++) { const x = i * 8; g.lineTo(x + o, 256 + o + 128 * Math.sin((x / 512) * TAU * 1 + Math.PI / 2) * Math.sin((x / 512) * TAU)); } g.stroke();
      for (const x of [128, 384]) { g.beginPath(); g.ellipse(x + o, 256 + o, 26, 56, 0, 0, TAU); g.stroke(); }
      g.fillStyle = c; for (const y of [34, 478]) g.fillRect(0, y - 14 + o, 512, 28);
      for (let i = 0; i < 16; i++) for (const y of [84, 428]) { g.beginPath(); g.arc(i * 32 + 16 + o, y + o, 9, 0, TAU); g.fill(); }
    }
  }),
}));
const M = () => ({
  red: stone("red", "#a2583f", ["#924a34", "#b46a4d", "#844130", "#ab6046", "#bd7b5b"], "#54200f"),
  buff: stone("buff", "#c98457", ["#bd7348", "#d69a6c", "#b36742"], "#7a4128"),
  marble: stone("marble", "#efe6d6", ["#e2d6c2", "#fbf5ea", "#d8cbb6"], "#a99a84"),
  inner: stone("inner", "#b98a63", ["#a97a55", "#c99b73", "#a06f4c"], "#5f3d28", 10, 4, THREE.DoubleSide),
  core: stone("core", "#c98f5e", ["#ba7e4e", "#dba572", "#b07446"], "#6b4128", 10, 3),
  rubble: mat("qm-rubble", () => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.95, map: canvasTex("qm-rubble", 1024, 1024, (g) => {
    g.fillStyle = "#a08a70"; g.fillRect(0, 0, 1024, 1024);
    for (let r = 0; r < 12; r++) for (let c = 0; c < 9; c++) {
      const n = `rb${r}-${c}`, x = (c + 0.5 + (r % 2) * 0.5) * 114, y = (r + 0.5) * 85, w = 42 + random(`${n}w`) * 14, h = 30 + random(`${n}h`) * 10;
      g.fillStyle = ["#d0b795", "#bda27e", "#dcc8a9", "#b5916c", "#c9ab87"][Math.floor(random(`${n}c`) * 5)]!; g.strokeStyle = "#77614b"; g.lineWidth = 5;
      for (const k of [0, -1024]) { g.beginPath(); for (let i = 0; i < 9; i++) { const t = (i / 9) * TAU, q = 0.85 + random(`${n}${i}`) * 0.28; g.lineTo(x + k + Math.cos(t) * w * q, y + Math.sin(t) * h * q); } g.closePath(); g.fill(); g.stroke(); }
    }
  }) })),
  facing: mat("qm-facing", () => new THREE.MeshStandardMaterial({ color: "#8e3d2b", roughness: 0.85, side: THREE.DoubleSide })),
  mfacing: mat("qm-mfacing", () => new THREE.MeshStandardMaterial({ color: "#e9dcc6", roughness: 0.8, side: THREE.DoubleSide })),
  step: mat("qm-step", () => new THREE.MeshStandardMaterial({ color: "#f3dfb6", roughness: 0.8, side: THREE.DoubleSide })),
  bandR: band("r", "#8c3a27", "#dc8a64", "#5a1f13"),
  bandM: band("m", "#b98f70", "#fbf3e4", "#7e5a42"),
});

// ---- flutes ------------------------------------------------------------------------------------------------
/** how far each storey's flutes stand out: alternately round and angular; round; angular; plain; plain */
const flute = (s: number, a: number): number => {
  const t = (((a / TAU) * 24) % 24 + 24) % 24, k = Math.floor(t), u = (t - k) * 2 - 1;
  const round = Math.sqrt(Math.max(0, 1 - u * u)), ang = 1 - Math.abs(u);
  return s === 0 ? (k % 2 ? round * 0.62 : ang * 0.95) : s === 1 ? round * 0.52 : s === 2 ? ang * 0.6 : 0;
};
const DEPTH = [0.95, 0.52, 0.6, 0, 0];
/** the carved bands: middle height and height of each */
const BANDS: [number, number][][] = [
  [[3.2, 1.3], [8.6, 1.5], [13.2, 1.3], [17.6, 1.5], [21.6, 1.3], [25.2, 1.3]],
  [[32, 1.2], [37, 1.2], [41, 1.1]], [[47.4, 1.1], [51.4, 1]], [[58.4, 0.8], [61.6, 0.9]], [[66.8, 0.7], [69.6, 0.7]],
];

const Mesh: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material }> = ({ g, m }) => <mesh geometry={g} material={m} castShadow receiveShadow />;

/** a projecting balcony: rows of stalactite niches stepping out, the slab, the pierced parapet with a row of merlons */
const Balcony: React.FC<{ s: number }> = ({ s }) => {
  const m = M(), Y = LV[s + 1]!, rw = RW[s]![1], out = [1.35, 1.1, 0.95, 0.75][s]!, H = [2.9, 2.2, 1.8, 1.4][s]!, n = [40, 34, 28, 22][s]!;
  const stoneM = s === 3 ? m.marble : m.buff, T = 4;
  const g = useMemo(() => {
    const corbel = ring(Y - H, Y - 0.3, 48, (y, a) => {
      const q = Math.min(T - 1e-4, ((y - (Y - H)) / (H - 0.3)) * T), j = Math.floor(q), v = q - j;
      const niche = Math.abs(Math.cos((a * n) / 2 + (j % 2) * Math.PI * 0.5));
      return rw + (out * (j + 0.25 + 0.75 * v * v)) / T - (out / T) * 0.95 * (1 - niche ** 0.6) * (1 - v * 0.75);
    }, A0, A1, n * 14);
    return { corbel, under: disc(Y - 0.3, rw - 0.1, rw + out + 0.16, A0, A1, false), edge: ring(Y - 0.3, Y + 0.06, 1, () => rw + out + 0.16), top: disc(Y + 0.06, innerR(Y), rw + out + 0.16),
      par: ring(Y + 0.06, Y + 0.95, 1, () => rw + out + 0.02, A0, A1, 240, [0.9, 1], false, true), parIn: ring(Y + 0.06, Y + 0.95, 1, () => rw + out - 0.14, A0, A1, 240, [4, 4], true), cap: ring(Y + 0.95, Y + 1.08, 1, () => rw + out + 0.08), capT: disc(Y + 1.08, rw + out - 0.2, rw + out + 0.08) };
  }, [Y, H, rw, out, n]);
  const merl = useMemo(() => { const k = n * 2, o: V3[] = [], w: number[] = []; for (let i = 0; i < k; i++) { const a = lerp(A0, A1, (i + 0.5) / k); o.push(at(rw + out - 0.05, a, Y + 1.26)); w.push(a); } return { o, w }; }, [Y, n, out, rw]);
  const wd = ((A1 - A0) * (rw + out)) / (n * 2);
  return (
    <group>
      <Mesh g={g.corbel} m={stoneM} /><Mesh g={g.under} m={stoneM} /><Mesh g={g.edge} m={stoneM} /><Mesh g={g.top} m={stoneM} />
      <Mesh g={g.par} m={s === 3 ? m.bandM : m.bandR} /><Mesh g={g.parIn} m={stoneM} /><Mesh g={g.cap} m={stoneM} /><Mesh g={g.capT} m={stoneM} />
      <Boxes at={merl.o} yaw={merl.w} size={[wd * 0.62, 0.38, 0.2]} m={stoneM} />
      {/* the parapet and slab seen in section */}
      {CUT.map((a) => <group key={a}><Mesh g={face(a, () => rw - 0.05, (y) => rw + (out + 0.16) * (y > Y - 0.3 ? 1 : Math.max(0.05, (y - (Y - H)) / (H - 0.3))), Y - H, Y + 0.06, 40)} m={s === 3 ? m.mfacing : m.facing} /><Mesh g={face(a, () => rw + out - 0.16, () => rw + out + 0.06, Y, Y + 1.08, 1)} m={s === 3 ? m.mfacing : m.facing} /></group>)}
    </group>
  );
};

/** many equal boxes in one draw */
export const Boxes: React.FC<{ at: V3[]; yaw?: number[]; size: V3; m: THREE.Material; scale?: V3[] }> = ({ at: ps, yaw, size, m, scale }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    ps.forEach((p, i) => { d.position.set(...p); d.rotation.set(0, yaw?.[i] ?? 0, 0); if (scale) d.scale.set(...scale[i]!); d.updateMatrix(); ref.current!.setMatrixAt(i, d.matrix); });
    ref.current!.instanceMatrix.needsUpdate = true; ref.current!.computeBoundingSphere();
  });
  return <instancedMesh ref={ref} args={[undefined, m, ps.length]} castShadow receiveShadow frustumCulled={false}><boxGeometry args={size} /></instancedMesh>;
};

/** the wall: fluted stone between carved bands, its rubble heart shown on both cut faces, small arched windows */
const Wall: React.FC = () => {
  const m = M();
  const parts = useMemo(() => {
    const o: { g: THREE.BufferGeometry; k: "red" | "buff" | "marble" | "bandR" | "bandM" | "facing" | "mfacing" | "rubble" }[] = [];
    for (let s = 0; s < 5; s++) {
      const [lo, hi] = [LV[s]!, LV[s + 1]!], r = (y: number, a: number) => wallR(Math.min(y, hi - 1e-3)) - DEPTH[s]! + flute(s, a);
      let y = lo;
      const plain = (a: number, b: number) => {
        if (b - a < 0.05) return;
        if (s < 3) { o.push({ g: ring(a, b, 6, r, A0, A1, 1400), k: "red" }); return; }
        // marble and sandstone in turn
        const n = s === 3 ? 2 : 3;
        for (let i = 0; i < n; i++) o.push({ g: ring(lerp(a, b, i / n), lerp(a, b, (i + 1) / n), 1, r, A0, A1, 200), k: s === 3 ? (i === 1 && a > 62 ? "red" : "marble") : i % 2 ? "marble" : "red" });
      };
      for (const [c, h] of BANDS[s]!) {
        plain(y, c - h / 2);
        const e = 0.14, rb = (yy: number, a: number) => r(yy, a) + e;
        o.push({ g: ring(c - h / 2, c + h / 2, 2, rb, A0, A1, s < 3 ? 1400 : 200, [h, h], false, true), k: s < 3 ? "bandR" : "bandM" });
        const lo2 = c - h / 2, hi2 = c + h / 2, na = s < 3 ? 1400 : 200;
        o.push({ g: ring(lo2 - 0.14, lo2, 1, (yy, a) => r(yy, a) + e * ((yy - lo2 + 0.14) / 0.14), A0, A1, na), k: s < 3 ? "buff" : "marble" });
        o.push({ g: ring(hi2, hi2 + 0.14, 1, (yy, a) => r(yy, a) + e * (1 - (yy - hi2) / 0.14), A0, A1, na), k: s < 3 ? "buff" : "marble" });
        for (const a of CUT) o.push({ g: face(a, (yy) => r(yy, a) - 0.1, (yy) => rb(yy, a), lo2 - 0.05, hi2 + 0.05, 2), k: s === 3 ? "mfacing" : "facing" });
        y = hi2;
      }
      plain(y, hi);
      for (const a of CUT) {
        const out = (yy: number) => r(yy, a), skin = s < 3 ? 0.42 : 0.2;
        o.push({ g: face(a, (yy) => out(yy) - skin, out, lo, hi, 60), k: s === 3 ? "mfacing" : "facing" });
        o.push({ g: face(a, innerR, (yy) => out(yy) - skin, lo, hi, 60), k: "rubble" });
      }
    }
    return o;
  }, []);
  const inner = useMemo(() => ring(LV[0]!, 72.5, 80, innerR, A0, A1, 200, [4, 4], true), []);
  const top = useMemo(() => disc(72.5, innerR(72.5), 1.375), []);
  return (
    <group>
      {parts.map((p, i) => <Mesh key={i} g={p.g} m={m[p.k]} />)}
      <Mesh g={inner} m={m.inner} /><Mesh g={top} m={m.marble} />
      {[0, 1, 2, 3].map((s) => <Balcony key={s} s={s} />)}
      {([[11, -46], [23.4, -54], [39, -48], [49.4, -46]] as const).map(([y, d]) => {
        const a = d * RAD, r = wallR(y) - 0.1;
        return <group key={y} position={at(r, a, y)} rotation-y={a}><mesh material={m.buff} castShadow receiveShadow><boxGeometry args={[0.95, 1.5, 0.3]} /></mesh><mesh position={[0, -0.05, 0.16]} material={std("#1d110c", 1)}><boxGeometry args={[0.45, 1.05, 0.02]} /></mesh></group>;
      })}
    </group>
  );
};

/** the core and the 379 steps: each a wedge from the core to the wall, its underside following the slope */
const Stairs: React.FC = () => {
  const m = M();
  const core = useMemo(() => ring(LV[0]!, 72.3, 60, coreR, 0, TAU, 90, [3, 3]), []);
  const { tread, soffit } = useMemo(() => {
    const T: number[] = [], S: number[] = [], SU: number[] = [], n = 3, th = 0.62;
    const quad = (o: number[], a: V3, b: V3, c: V3, d: V3) => o.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (const { a, y, da } of STEP) {
      const r0 = coreR(y) - 0.05, r1 = innerR(y) - 0.04;
      quad(T, at(r0, a, y - RISE), at(r1, a, y - RISE), at(r1, a, y), at(r0, a, y));
      for (let i = 0; i < n; i++) {
        const p = a + (da * i) / n, q = a + (da * (i + 1)) / n, yp = y - RISE - th + (RISE * i) / n, yq = y - RISE - th + (RISE * (i + 1)) / n;
        quad(T, at(r0, p, y), at(r1, p, y), at(r1, q, y), at(r0, q, y));
        quad(T, at(r1, p, yp + 0.2), at(r1, q, yq + 0.2), at(r1, q, y), at(r1, p, y));
        quad(S, at(r1, p, yp), at(r1, q, yq), at(r1, q, yq + 0.2), at(r1, p, yp + 0.2));
        quad(S, at(r0, p, yp), at(r0, q, yq), at(r1, q, yq), at(r1, p, yp));
        for (let k = 0; k < 12; k++) SU.push(0.5, 0.5);
      }
    }
    const mk = (o: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(o, 3)); g.computeVertexNormals(); return g; };
    return { tread: mk(T), soffit: mk(S) };
  }, []);
  return <group><Mesh g={core} m={m.core} /><Mesh g={tread} m={m.step} /><Mesh g={soffit} m={mat("qm-soffit", () => new THREE.MeshStandardMaterial({ color: "#c9824e", roughness: 0.9, side: THREE.DoubleSide }))} /></group>;
};

const CLOTH = ["#1f8a86", "#e7b321", "#c22b5b", "#f2efe6", "#2f5fa8", "#e06a1e", "#7a3a9c", "#3b8a3f"];
/** people on the steps, given as [height, angle in degrees, along the tread] */
export const Climbers: React.FC<{ list: [number, number, number][] }> = ({ list }) => (
  <group>{list.map(([y, d, t], i) => { const k = stepNear(y, d), s = STEP[k]!; return <Human key={i} at={onStep(k, t)} yaw={s.a} s={1.12} shirt={CLOTH[i % CLOTH.length]} saree={i % 3 === 2} stride={0.7} pants={i % 2 ? "#2e3440" : "#5a4632"} />; })}</group>
);

export const Minar: React.FC = () => {
  const m = M();
  const foot = useMemo(() => [ring(0, 0.45, 1, () => 9.2, 0, TAU, 120), disc(0.45, 0, 9.2, 0, TAU), ring(0.45, 0.9, 1, () => 8.1, 0, TAU, 120), disc(0.9, 0, 8.1, 0, TAU)], []);
  return <group>{foot.map((g, i) => <Mesh key={i} g={g} m={m.buff} />)}<Wall /><Stairs /></group>;
};

/** the lawns round it: a paved court, hedges, old broken colonnades and arches, big trees, visitors */
export const Grounds: React.FC = () => {
  const m = M();
  const lawn = mat("qm-lawn", () => new THREE.MeshStandardMaterial({ roughness: 1, map: canvasTex("qm-lawn", 512, 512, (g) => { g.fillStyle = "#6f8b3c"; g.fillRect(0, 0, 512, 512); speckle(g, "qml", 512, 512, 2600, ["#5b7a30", "#86a04a", "#9aa957", "#4f6c2b"], 2, 9, 0.6); }, [60, 60]) }));
  const pave = mat("qm-pave", () => new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex("qm-pave", 1024, 1024, (g) => courses(g, "pave", "#cfa57c", ["#c09468", "#dcb78f", "#b98a60"], "#8a6243", 8, 6), [9, 9]) }));
  const screen = useMemo(() => {
    // a broken stone screen: one great pointed arch between smaller ones, its top worn away
    const sh = new THREE.Shape(), top: [number, number][] = [[-25, 7.4], [-22, 9.8], [-19, 9.2], [-15, 10.4], [-9.5, 10], [-8.6, 15], [-6.5, 18.2], [-2, 17.4], [3, 18.6], [6.8, 17], [8.4, 13.2], [9.4, 9.6], [13, 10.3], [17, 8.6], [19.4, 9.3], [21, 5], [22.4, 3.2]];
    sh.moveTo(-25, 0); for (const q of top) sh.lineTo(...q); sh.lineTo(22.4, 0); sh.closePath();
    const arches: [number, number, number][] = [[0, 9.4, 14.8], [-15.4, 5.6, 8], [15, 5.4, 7.6]];
    const path = (x: number, w: number, h: number, g: THREE.Path) => { const k = h * 0.56; g.moveTo(x - w / 2, 0.01); g.lineTo(x - w / 2, k); g.bezierCurveTo(x - w / 2, k + (h - k) * 0.55, x - w * 0.2, h - (h - k) * 0.2, x, h); g.bezierCurveTo(x + w * 0.2, h - (h - k) * 0.2, x + w / 2, k + (h - k) * 0.55, x + w / 2, k); g.lineTo(x + w / 2, 0.01); g.closePath(); return g; };
    for (const [x, w, h] of arches) sh.holes.push(path(x, w, h, new THREE.Path()));
    const frame = arches.map(([x, w, h]) => { const f = path(x, w + 1.7, h + 1.3, new THREE.Shape()) as THREE.Shape; f.holes.push(path(x, w, h, new THREE.Path())); return new THREE.ExtrudeGeometry(f, { depth: 0.25, bevelEnabled: false, curveSegments: 24 }); });
    return { wall: new THREE.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 24 }), frame };
  }, []);
  const tiled = (key: string, src: THREE.Material, t: number) => mat(key, () => { const c = (src as THREE.MeshStandardMaterial).clone(); c.map = c.map!.clone(); c.map.repeat.set(t, t); c.map.needsUpdate = true; if (key === "qm-screen") c.color.set("#d9a68c"); return c; });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={lawn} receiveShadow><planeGeometry args={[900, 900]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.04, 0]} material={pave} receiveShadow><circleGeometry args={[21, 96]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-14, 0.03, 40]} rotation-z={0.3} material={pave} receiveShadow><planeGeometry args={[7, 70]} /></mesh>
      <group position={[-29, 0, -17]} rotation-y={0.2}>
        <mesh geometry={screen.wall} material={tiled("qm-screen", m.red, 0.22)} castShadow receiveShadow />
        {screen.frame.map((g, i) => <mesh key={i} geometry={g} position={[0, 0, 2.4]} material={tiled("qm-frame", m.bandR, 0.7)} castShadow receiveShadow />)}
      </group>
      {Array.from({ length: 34 }, (_, i) => { const a = -78 + i * 4.7 + random(`qta${i}`) * 3, d = 62 + random(`qtd${i}`) * 40; return <Tree key={i} at={[a * 1.15, -1.5, -d]} s={2 + random(`qts${i}`) * 1.4} seed={`qt${i}`} />; })}
      {([[-16, -2, 0.4], [-17.2, -2.4, 2.9], [13.4, 4, 3.6], [14.6, 3.4, 0.4], [-20.5, -7, 1.2], [-24, -9, 1.9], [-25.2, -9.4, 0.9], [16.5, -6, 2.5]] as const).map(([x, z, w], i) => <Human key={i} at={[x, 0.05, z]} yaw={w} s={1.08} shirt={CLOTH[(i * 3) % CLOTH.length]} saree={i % 4 === 1} stride={0.4} />)}
    </group>
  );
};
