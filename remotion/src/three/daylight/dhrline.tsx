// The whole Darjeeling Himalayan Railway as one mountain (first made for v-20261227-71's climb and payoff). A diorama in its own units (`u`; the toy train is drawn at TS = 1/14 u per metre, so the mountain stands
// about a kilometre over the plains, x east, z south toward the plains, y up): the plains at the foot with New
// Jalpaiguri, the mountain's face climbing north to the Ghum ridge, the Darjeeling spur just beyond and lower, a deep
// valley, and the snow peaks of the Kanchenjunga range across it.
// - `MountainWorld`: the morning stage (haze only far away) with the terrain, cedars, towns and stations.
// - `buildLine(kz, kl)`: the line as a polyline: a smooth climb, with each zig-zag reverse kinked in by its kz (0..1:
//   a Z with a short headshunt at each of its two reversals) and each loop curled in by its kl (0..1: the line circles
//   and crosses over itself, lifted on a bridge at the crossing). How many of each comes from the beat's figures.
// - `LineRibbon`: the line drawn on the ground out to a fraction; `Trail`: the stretch already run, lit.
// - `trainOnLine`: where the train stands after running q along the line, reversing at every headshunt.
// - `Board`: a painted board on two posts whose text comes from props; `Station`.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage, type V3 } from "./stage";
import { CamNow } from "./jamnagar";
import { glowTexture, useFontReady } from "../core";
import { canvasTexture } from "../textures";
import { coachX, Puff, ToyCoach, ToyEngine, ToyTrack, TT, toyTrainSpan } from "./toytrain";
import { Cedars, clamp01, easeIO, lerp, registerTrees, smooth, type Pose } from "./dhrhill";

const TAU = Math.PI * 2;
const rnd = (k: string) => random(`mt-${k}`);
/** u per metre for things drawn at true size (the train, track, stations) */
export const TS = 1 / 14;

// ---- the ground -------------------------------------------------------------------------------------------------

export const RIDGE_Z = -40;
/** the terrain height at (x, z) */
export function H(x: number, z: number): number {
  let h = 0.35 * Math.sin(x * 0.05) * Math.cos(z * 0.04);
  const rise = smooth(64, RIDGE_Z, z);
  let body = 74 * Math.pow(rise, 1.15);
  body += (6.5 * Math.sin(x * 0.09 + 0.8) + 3.5 * Math.cos(x * 0.21 - z * 0.05)) * rise * (1 - rise) * 3;
  body += 5 * Math.sin(x * 0.04) * smooth(20, RIDGE_Z, z);
  const over = smooth(RIDGE_Z, -72, z);
  body -= 14 * over;
  body -= 46 * smooth(-82, -125, z);
  body += 72 * smooth(-130, -215, z);
  body += 58 * Math.exp(-((x - 25) ** 2 / 1800 + (z + 235) ** 2 / 500));
  body += 44 * Math.exp(-((x + 45) ** 2 / 1300 + (z + 228) ** 2 / 420));
  body += 34 * Math.exp(-((x - 85) ** 2 / 1500 + (z + 215) ** 2 / 600));
  body += 2.2 * Math.sin(x * 0.31 + z * 0.17) * Math.cos(z * 0.23) * rise;
  h += body;
  return h;
}

const GRID = { x0: -150, x1: 150, z0: -262, z1: 150, step: 1.5 };
let TER: THREE.BufferGeometry | null = null;
function terrainGeo(): THREE.BufferGeometry {
  if (TER) return TER;
  const nx = Math.round((GRID.x1 - GRID.x0) / GRID.step) + 1, nz = Math.round((GRID.z1 - GRID.z0) / GRID.step) + 1;
  const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3);
  const field = [new THREE.Color("#93a456"), new THREE.Color("#b2ad68"), new THREE.Color("#7d9a49")];
  const forest = new THREE.Color("#3c5c2f"), tea = new THREE.Color("#6c9a44"), rock = new THREE.Color("#7b7466"), snow = new THREE.Color("#f2f5f7"), blue = new THREE.Color("#5f6f74");
  const c = new THREE.Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = GRID.x0 + i * GRID.step, z = GRID.z0 + j * GRID.step, y = H(x, z), k = (j * nx + i) * 3;
    pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
    const n = 0.5 + 0.5 * Math.sin(x * 0.19 + Math.cos(z * 0.13) * 2) * Math.cos(z * 0.17 - x * 0.07);
    if (z > 62) {
      const cell = Math.floor(x / 7 + 40) * 7 + Math.floor(z / 6);
      c.copy(field[Math.floor(rnd(`f${cell}`) * 3)]!);
    } else {
      const band = 0.5 + 0.5 * Math.sin(y * 0.55 + x * 0.05);
      c.copy(tea).lerp(forest, clamp01(0.3 + 0.55 * n + 0.3 * band - 0.2));
      if (z < -125) c.lerp(blue, smooth(-125, -190, z) * 0.6);
      if (y > 92) c.lerp(rock, smooth(92, 104, y));
      if (y > 106) c.lerp(snow, smooth(106, 116, y));
    }
    col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b;
  }
  const idx: number[] = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1; idx.push(a, cc, b, b, cc, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  TER = g;
  return g;
}

// ---- the line -----------------------------------------------------------------------------------------------------

/** the climb in plan, from New Jalpaiguri on the plains, up the face, over the Ghum ridge to Darjeeling */
const CP: [number, number][] = [[-12, 112], [-14, 92], [-10, 72], [-16, 58], [-20, 44], [-12, 30], [-2, 20], [8, 10], [12, -2], [4, -12], [-4, -22], [2, -32], [10, -40], [18, -50], [22, -60], [26, -72]];
export const GHUM_XZ: [number, number] = [10, -40];
let BASE: { curve: THREE.CatmullRomCurve3; len: number; ghum: number } | null = null;
function base() {
  if (BASE) return BASE;
  const curve = new THREE.CatmullRomCurve3(CP.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
  const len = curve.getLength();
  let best = 1e9, ghum = 0;
  for (let i = 0; i <= 400; i++) { const p = curve.getPointAt(i / 400); const d = Math.hypot(p.x - GHUM_XZ[0], p.z - GHUM_XZ[1]); if (d < best) { best = d; ghum = (i / 400) * len; } }
  BASE = { curve, len, ghum };
  return BASE;
}
const baseAt = (s: number): [number, number] => { const b = base(); const p = b.curve.getPointAt(clamp01(s / b.len)); return [p.x, p.z]; };

export type Site = { kind: "z" | "loop"; c: number; span: number; side: 1 | -1 };
/** where the reverses and loops sit along the climb (arc length), for `nz` reverses and `nl` loops: the reverses up the
 * middle of the face, the loops below them and above them, and the last loop past Ghum toward Darjeeling */
export function sites(nz: number, nl: number): Site[] {
  const b = base(), L = b.len, g = b.ghum / L;
  const out: Site[] = [];
  for (let i = 0; i < nz; i++) out.push({ kind: "z", c: L * (0.3 + (0.6 - 0.3) * ((i + 0.5) / Math.max(1, nz))), span: 6, side: i % 2 ? -1 : 1 });
  const below = Math.max(0, nl - 1);
  for (let i = 0; i < below; i++) out.push({ kind: "loop", c: L * (below === 1 ? 0.18 : lerp(0.18, 0.68, i / (below - 1))), span: 8, side: i % 2 ? 1 : -1 });
  if (nl > 0) out.push({ kind: "loop", c: L * ((g + 1) / 2 + 0.01), span: 8, side: 1 });
  return out.sort((a, b2) => a.c - b2.c);
}

export type Line = { pts: V3[]; cum: number[]; total: number; tips: number[]; ghum: number };
const STUB = 1.7;
const W = 6;

/** the line for these morph amounts (one per site, in site order) */
export function buildLine(ss: Site[], ks: number[]): Line {
  const b = base();
  const plan: { x: number; z: number; lift: number; tip?: boolean; ghum?: boolean }[] = [];
  let s = 0;
  const step = 0.7;
  let ghumDone = false;
  const pushBase = (sv: number) => {
    const [x, z] = baseAt(sv);
    const g = !ghumDone && sv >= b.ghum;
    if (g) ghumDone = true;
    plan.push({ x, z, lift: 0, ghum: g });
  };
  ss.forEach((site, si) => {
    const k = easeIO(ks[si] ?? 0);
    const s0 = site.c - site.span / 2, s1 = site.c + site.span / 2;
    while (s < s0) { pushBase(s); s += step; }
    const A = baseAt(s0), E = baseAt(s1);
    const Lc = Math.hypot(E[0] - A[0], E[1] - A[1]) || 1;
    const T = [(E[0] - A[0]) / Lc, (E[1] - A[1]) / Lc], N = [-T[1]! * site.side, T[0]! * site.side];
    const at = (t: number, n: number) => ({ x: A[0] + T[0]! * t + N[0]! * n, z: A[1] + T[1]! * t + N[1]! * n });
    if (site.kind === "z") {
      const Bp = [0.33 * Lc, W], Cp = [0.67 * Lc, -W];
      const u1 = [Bp[0]!, Bp[1]!], l1 = Math.hypot(u1[0]!, u1[1]!);
      const d1 = [u1[0]! / l1, u1[1]! / l1];
      const u2 = [Cp[0]! - Bp[0]!, Cp[1]! - Bp[1]!], l2 = Math.hypot(u2[0]!, u2[1]!);
      const d2 = [u2[0]! / l2, u2[1]! / l2];
      const tipB = [Bp[0]! + d1[0]! * STUB, Bp[1]! + d1[1]! * STUB], tipC = [Cp[0]! + d2[0]! * STUB, Cp[1]! + d2[1]! * STUB];
      const legs: [number[], number[], number][] = [[[0, 0], Bp, 9], [Bp, tipB, 3], [tipB, Bp, 3], [Bp, Cp, 12], [Cp, tipC, 3], [tipC, Cp, 3], [Cp, [Lc, 0], 9]];
      const tgt: { t: number; n: number; tip?: boolean }[] = [];
      legs.forEach(([a, c, n], li) => { for (let i = 1; i <= n; i++) tgt.push({ t: lerp(a[0]!, c[0]!, i / n), n: lerp(a[1]!, c[1]!, i / n), tip: (li === 1 || li === 4) && i === n }); });
      tgt.forEach((q, i) => {
        const st = (Lc * (i + 1)) / tgt.length;
        const p = at(lerp(st, q.t, k), q.n * k);
        plan.push({ ...p, lift: 0, tip: q.tip && k > 0.98 });
      });
    } else {
      const r = 0.36 * Lc * k, n = 64;
      let t1 = -1;
      if (r > Lc / TAU + 0.05) {
        let lo = 0.0, hi = 0.25;
        for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; const g = (2 * m - 1) * Lc + 2 * r * Math.sin(TAU * m); if (g < 0) lo = m; else hi = m; }
        t1 = (lo + hi) / 2;
      }
      for (let i = 1; i <= n; i++) {
        const tau = i / n;
        const p = at(tau * Lc + r * Math.sin(TAU * tau), r * (1 - Math.cos(TAU * tau)));
        const lift = t1 > 0 ? 0.42 * k * Math.exp(-(((tau - (1 - t1)) / 0.06) ** 2)) : 0;
        plan.push({ ...p, lift });
      }
    }
    s = s1 + 0.01;
  });
  while (s < b.len) { pushBase(s); s += step; }
  pushBase(b.len);
  const pts: V3[] = plan.map((p) => [p.x, H(p.x, p.z) + 0.12 + p.lift, p.z]);
  const cum: number[] = [0];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1]!, c = pts[i]!; cum.push(cum[i - 1]! + Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2])); }
  const tips = plan.map((p, i) => (p.tip ? cum[i]! : -1)).filter((v) => v >= 0);
  const gi = plan.findIndex((p) => p.ghum);
  return { pts, cum, total: cum[cum.length - 1]!, tips, ghum: cum[Math.max(0, gi)]! };
}
const FULL = new Map<string, Line>();
/** the finished line for these counts (every reverse and loop in) */
export function fullLine(nz: number, nl: number): Line {
  const key = `${nz}:${nl}`;
  let l = FULL.get(key);
  if (!l) { const ss = sites(nz, nl); l = buildLine(ss, ss.map(() => 1)); FULL.set(key, l); }
  return l;
}
/** a point on the line at distance d along it */
export function lineAt(l: Line, d: number): V3 {
  const x = Math.min(Math.max(0, d), l.total);
  let lo = 0, hi = l.cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (l.cum[m]! <= x) lo = m; else hi = m; }
  const a = l.pts[lo]!, b = l.pts[hi]!, t = (x - l.cum[lo]!) / Math.max(1e-6, l.cum[hi]! - l.cum[lo]!);
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}
/** the line's plan heading (radians, the yaw that turns +x along it) at distance d */
export function lineYaw(l: Line, d: number): number {
  const a = lineAt(l, d - 0.3), b = lineAt(l, d + 0.3);
  return Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
}

/** the line drawn out to fraction `k` of its length: a pale formation band `w` wide with the dark track down its middle */
export const LineRibbon: React.FC<{ line: Line; k?: number; w?: number; color?: string; core?: boolean; lit?: number; upTo?: number; dy?: number }> = ({ line, k = 1, w = 1.0, color = "#f1e3b8", core = true, lit = 0.3, upTo, dy = -0.05 }) => {
  const L = upTo ?? line.total * clamp01(k);
  const geo = useMemo(() => {
    const mk = (width: number, dy: number) => {
      const pos: number[] = [], idx: number[] = [];
      const add = (a: V3, b: V3) => {
        const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1;
        const nx = (-dz / l) * width / 2, nz = (dx / l) * width / 2, ex = (dx / l) * width * 0.25, ez = (dz / l) * width * 0.25;
        const v = pos.length / 3;
        pos.push(a[0] + nx - ex, a[1] + dy, a[2] + nz - ez, a[0] - nx - ex, a[1] + dy, a[2] - nz - ez, b[0] + nx + ex, b[1] + dy, b[2] + nz + ez, b[0] - nx + ex, b[1] + dy, b[2] - nz + ez);
        idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
      };
      for (let i = 1; i < line.pts.length; i++) {
        if (line.cum[i - 1]! >= L) break;
        const a = line.pts[i - 1]!, b0 = line.pts[i]!;
        const t = clamp01((L - line.cum[i - 1]!) / Math.max(1e-6, line.cum[i]! - line.cum[i - 1]!));
        add(a, [lerp(a[0], b0[0], t), lerp(a[1], b0[1], t), lerp(a[2], b0[2], t)]);
      }
      if (!pos.length) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    return { band: mk(w, dy), track: core ? mk(w * 0.16, dy + 0.015) : null };
  }, [line, L, w, core, dy]);
  const mats = useMemo(() => ({
    band: new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: lit, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    track: new THREE.MeshStandardMaterial({ color: "#4a3a2c", roughness: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }),
  }), [color, lit]);
  const head = lineAt(line, L);
  return (
    <group>
      {geo.band && <mesh geometry={geo.band} material={mats.band} receiveShadow />}
      {geo.track && <mesh geometry={geo.track} material={mats.track} />}
      {k > 0.001 && k < 0.999 && upTo === undefined && (
        <sprite position={[head[0], head[1] + 0.6, head[2]]} scale={[5, 5, 1]}>
          <spriteMaterial map={glowTexture()} color="#ffe6a0" transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.9} />
        </sprite>
      )}
    </group>
  );
};

/** the straight what-if: the line's foot to Ghum in one straight run up the face, on the ground (a Line, for LineRibbon) */
const STRAIGHT = new Map<string, Line>();
export function straightLine(l: Line): Line {
  const key = `${l.total.toFixed(2)}`;
  const hit = STRAIGHT.get(key);
  if (hit) return hit;
  const a = lineAt(l, 0), b = lineAt(l, l.ghum);
  const pts: V3[] = [], cum: number[] = [];
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = lerp(a[0], b[0], t), z = lerp(a[2], b[2], t);
    const p: V3 = [x, H(x, z) + 0.12, z];
    if (pts.length) { const q = pts[pts.length - 1]!; cum.push(cum[cum.length - 1]! + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); } else cum.push(0);
    pts.push(p);
  }
  const out: Line = { pts, cum, total: cum[cum.length - 1]!, tips: [], ghum: cum[cum.length - 1]! };
  STRAIGHT.set(key, out);
  return out;
}

/** a warm glow that pulses over the little train, so it reads on the whole mountain; `s` its size in u, `k` 0..1 */
export const Beacon: React.FC<{ at: V3; t: number; k?: number; s?: number }> = ({ at, t, k = 1, s = 3 }) => {
  if (k <= 0.002) return null;
  const pulse = 1 + 0.12 * Math.sin(t * 0.3);
  return (
    <group position={[at[0], at[1] + s * 0.18, at[2]]}>
      <sprite scale={[s * pulse, s * pulse, 1]}>
        <spriteMaterial map={glowTexture()} color="#ffd36a" transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} opacity={0.7 * k} />
      </sprite>
      <sprite scale={[s * 0.16, s * 0.16, 1]}>
        <spriteMaterial map={glowTexture()} color="#fff4d0" transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} opacity={0.9 * k} />
      </sprite>
    </group>
  );
};

// ---- the train on the line -----------------------------------------------------------------------------------------

const SPAN = toyTrainSpan(2);
export const TRAIN_LEN = SPAN.len * TS;
/** the train's leading end and which way it faces after running q along the line: at every headshunt it runs in, stops
 * and backs out, so the end that leads changes (the stub is longer than the train) */
export function trainOnLine(l: Line, q: number): { lead: number; engineLeads: boolean } {
  let D = q, n = 0;
  for (const p of l.tips) { if (D >= p) { D += TRAIN_LEN; n++; } }
  return { lead: D, engineLeads: n % 2 === 0 };
}
/** q that puts the train's leading end at `lead` */
export function qFor(l: Line, lead: number): number {
  return lead - l.tips.filter((p) => p <= lead).length * TRAIN_LEN;
}

const place = (l: Line, p: number, off: number, dir: 1 | -1) => {
  const a = lineAt(l, p + dir * off), b = lineAt(l, p - dir * off);
  const vx = a[0] - b[0], vy = a[1] - b[1], vz = a[2] - b[2];
  return { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as V3, rot: [0, Math.atan2(-vz, vx), Math.atan2(vy, Math.hypot(vx, vz))] as [number, number, number] };
};
/** where the engine stands after running q (for cameras) */
export function engineOnLine(l: Line, q: number): V3 {
  const { lead, engineLeads } = trainOnLine(l, q);
  const p = engineLeads ? lead - (SPAN.x1 - 0) * TS : lead - (0 - SPAN.x0) * TS;
  return lineAt(l, p);
}

/** the toy train at true size on the line, after running q; `t` the story frame (puffs), `work` 0..1 */
export const LineTrain: React.FC<{ line: Line; q: number; t: number; work?: number; roll?: number }> = ({ line, q, t, work = 0.5, roll }) => {
  const { lead, engineLeads } = trainOnLine(line, q);
  const dir: 1 | -1 = engineLeads ? 1 : -1;
  const at = (xv: number) => (engineLeads ? lead - (SPAN.x1 - xv) * TS : lead - (xv - SPAN.x0) * TS);
  const r = roll ?? q / TS;
  const per = lerp(36, 9, clamp01(work));
  const e = place(line, at(0), TT.ax * TS, dir);
  return (
    <group>
      <group position={e.pos} rotation={e.rot} scale={TS}>
        <ToyEngine roll={dir * r} />
        {[0, 1, 2].map((j) => <Puff key={j} puff={(t / (3 * per) + j / 3) % 1} at={[TT.chimX, TT.chimTop - 0.05, 0]} />)}
      </group>
      {[0, 1].map((i) => {
        const c = place(line, at(coachX(i)), (TT.coachLen / 2 - 1.3) * TS, dir);
        return <group key={i} position={c.pos} rotation={c.rot} scale={TS}><ToyCoach roll={dir * r} seed={i} /></group>;
      })}
    </group>
  );
};

/** real track (true size) laid along the line between two distances, for the close shots at the stations */
export const TrackAlong: React.FC<{ line: Line; d0: number; d1: number }> = ({ line, d0, d1 }) => {
  const segs = useMemo(() => {
    const out: { p: V3; rot: [number, number, number]; len: number }[] = [];
    for (let d = d0; d < d1 - 0.05; d += 0.6) {
      const a = lineAt(line, d), b = lineAt(line, Math.min(d1, d + 0.6));
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], len = Math.hypot(vx, vy, vz);
      out.push({ p: a, rot: [0, Math.atan2(-vz, vx), Math.atan2(vy, Math.hypot(vx, vz))], len });
    }
    return out;
  }, [line, d0, d1]);
  return (
    <group>
      {segs.map((s, i) => (
        <group key={i} position={s.p} rotation={s.rot} scale={TS}><ToyTrack x0={-0.1} x1={s.len / TS + 0.1} /></group>
      ))}
    </group>
  );
};

// ---- boards, stations, towns ---------------------------------------------------------------------------------------

/** a painted board on two posts: `title` above, `text` big below (both from props; the figure comes from the script) */
export const Board: React.FC<{ at: V3; yaw: number; w: number; h: number; title: string; text: string; post?: number; k?: number; hit?: number; color?: string; ink?: string }> = ({
  at, yaw, w, h, title, text, post = 0.5, k = 1, hit = 0, color = "#f3c623", ink = "#141414",
}) => {
  const ready = useFontReady(700);
  const tex = useMemo(() => canvasTexture(`dhrb-${ready ? 1 : 0}-${title}-${text}-${color}`, 1024, Math.round((1024 * h) / w), (g) => {
    const W2 = 1024, H2 = Math.round((1024 * h) / w);
    g.fillStyle = color; g.fillRect(0, 0, W2, H2);
    g.strokeStyle = ink; g.lineWidth = 18; g.strokeRect(18, 18, W2 - 36, H2 - 36);
    g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle";
    const ft = Math.round(H2 * 0.24);
    g.font = `700 ${ft}px Poppins, sans-serif`;
    const tw = g.measureText(title).width;
    g.font = `700 ${Math.min(ft, Math.floor((ft * 900) / Math.max(1, tw)))}px Poppins, sans-serif`;
    g.fillText(title, W2 / 2, H2 * 0.27);
    const fb = Math.round(H2 * 0.44);
    g.font = `700 ${fb}px Poppins, sans-serif`;
    const bw = g.measureText(text).width;
    g.font = `700 ${Math.min(fb, Math.floor((fb * 920) / Math.max(1, bw)))}px Poppins, sans-serif`;
    g.fillText(text, W2 / 2, H2 * 0.68);
  }), [ready, title, text, w, h, color, ink]);
  const s = Math.max(0.001, clamp01(k));
  const punch = 1 + 0.08 * Math.max(0, 1 - Math.abs(hit) / 6);
  const postMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2b2d30", roughness: 0.6, metalness: 0.4 }), []);
  return (
    <group position={at} rotation-y={yaw}>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * w * 0.38, (post + h) / 2, -0.02 * w]} material={postMat} castShadow><boxGeometry args={[w * 0.035, post + h, w * 0.035]} /></mesh>
      ))}
      <group position={[0, post + h / 2, 0]} scale={[s * punch, s * punch, 1]}>
        <mesh position={[0, 0, -0.02 * w]} material={postMat} castShadow><boxGeometry args={[w * 1.04, h * 1.06, w * 0.02]} /></mesh>
        <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.7} /></mesh>
      </group>
    </group>
  );
};

const HOUSE_COLS = ["#e8e2d4", "#d9cdb4", "#c9d8d8", "#e4c9b8", "#f0ead8", "#c7b8a0"];
const ROOF_COLS = ["#a8402f", "#3f6f8a", "#5f7a3a", "#8a3a2a", "#6f6a63"];
type House = { x: number; z: number; w: number; d: number; h: number; yaw: number; c: number; r: number };
/** little hill-town houses (true size): walls and a pitched tin roof, instanced */
export const Houses: React.FC<{ list: House[] }> = ({ list }) => {
  const walls = useRef<THREE.InstancedMesh>(null), roofs = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => ({ w: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), r: new THREE.ConeGeometry(0.75, 0.45, 4).rotateY(Math.PI / 4).translate(0, 1.22, 0) }), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85 }), []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    list.forEach((h, i) => {
      q.setFromEuler(new THREE.Euler(0, h.yaw, 0));
      m.compose(new THREE.Vector3(h.x, H(h.x, h.z) - 0.05, h.z), q, new THREE.Vector3(h.w, h.h, h.d));
      walls.current?.setMatrixAt(i, m);
      roofs.current?.setMatrixAt(i, m);
      walls.current?.setColorAt(i, c.set(HOUSE_COLS[h.c % HOUSE_COLS.length]!));
      roofs.current?.setColorAt(i, c.set(ROOF_COLS[h.r % ROOF_COLS.length]!));
    });
    for (const r of [walls, roofs]) if (r.current) { r.current.instanceMatrix.needsUpdate = true; if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true; }
  }, [list]);
  return (
    <group>
      <instancedMesh ref={walls} args={[geo.w, mat, list.length]} castShadow receiveShadow />
      <instancedMesh ref={roofs} args={[geo.r, mat, list.length]} castShadow />
    </group>
  );
};
function town(cx: number, cz: number, r: number, n: number, seed: string, avoid: (x: number, z: number) => boolean): House[] {
  const out: House[] = [];
  for (let i = 0; out.length < n && i < n * 6; i++) {
    const a = rnd(`${seed}a${i}`) * TAU, rr = r * Math.sqrt(rnd(`${seed}r${i}`));
    const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
    if (avoid(x, z)) continue;
    const s = TS * (8 + rnd(`${seed}s${i}`) * 8);
    out.push({ x, z, w: s, d: s * (0.7 + rnd(`${seed}d${i}`) * 0.4), h: s * (0.8 + rnd(`${seed}h${i}`) * 0.9), yaw: rnd(`${seed}y${i}`) * 3, c: Math.floor(rnd(`${seed}c${i}`) * 6), r: Math.floor(rnd(`${seed}o${i}`) * 5) });
  }
  return out;
}

/** a hill station at distance d on the line: platform on the side, the station building with a red roof */
export const Station: React.FC<{ line: Line; d: number; side?: 1 | -1 }> = ({ line, d, side = 1 }) => {
  const p = lineAt(line, d), yaw = lineYaw(line, d);
  const mats = useMemo(() => ({
    plat: new THREE.MeshStandardMaterial({ color: "#b9b2a4", roughness: 0.9 }),
    wall: new THREE.MeshStandardMaterial({ color: "#efe6d2", roughness: 0.85 }),
    roof: new THREE.MeshStandardMaterial({ color: "#a33a2a", roughness: 0.6, metalness: 0.2 }),
    trim: new THREE.MeshStandardMaterial({ color: "#2f5f3a", roughness: 0.7 }),
  }), []);
  return (
    <group position={[p[0], p[1] - 0.04, p[2]]} rotation-y={yaw}>
      <mesh position={[0, 0.02, side * 0.42]} material={mats.plat} receiveShadow castShadow><boxGeometry args={[4.6, 0.09, 0.42]} /></mesh>
      <group position={[0.4, 0, side * 0.95]}>
        <mesh position={[0, 0.22, 0]} material={mats.wall} castShadow receiveShadow><boxGeometry args={[1.5, 0.44, 0.55]} /></mesh>
        {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[-0.6 + i * 0.3, 0.22, -side * 0.279]} material={mats.trim}><boxGeometry args={[0.12, 0.2, 0.01]} /></mesh>)}
        <mesh position={[0, 0.52, 0]} rotation-y={Math.PI / 4} scale={[1.6, 1, 0.62]} material={mats.roof} castShadow><coneGeometry args={[0.72, 0.28, 4]} /></mesh>
      </group>
      {/* the platform canopy posts */}
      {[-1.4, -0.4, 0.6, 1.6].map((x) => <mesh key={x} position={[x, 0.2, side * 0.58]} material={mats.trim}><boxGeometry args={[0.03, 0.34, 0.03]} /></mesh>)}
      <mesh position={[0.1, 0.39, side * 0.52]} material={mats.roof} castShadow><boxGeometry args={[3.4, 0.03, 0.36]} /></mesh>
    </group>
  );
};

// ---- the world ----------------------------------------------------------------------------------------------------

export const MT_SUN: V3 = [50, 40, 34];
const nearLine = (l: Line, x: number, z: number, r: number) => {
  for (let i = 0; i < l.pts.length; i += 2) { const p = l.pts[i]!; if (Math.abs(p[0] - x) < r && Math.abs(p[2] - z) < r) return true; }
  return false;
};
type Tree = { x: number; z: number; h: number; c: number };

/** the mountain, its forests and towns, the stations; the line itself is drawn by the beat (LineRibbon) */
export const Mountain: React.FC<{ line: Line }> = ({ line }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97 }), []);
  const plain = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8e9f55", roughness: 1 }), []);
  const trees = useMemo((): Tree[] => {
    const out: Tree[] = [];
    for (let i = 0; i < 3600; i++) {
      const x = lerp(-120, 120, rnd(`tx${i}`)), z = lerp(-150, 64, rnd(`tz${i}`));
      const y = H(x, z);
      if (y < 3 || y > 96 || nearLine(line, x, z, 2.2)) continue;
      if (Math.hypot(x - GHUM_XZ[0], z - GHUM_XZ[1]) < 5 || Math.hypot(x - 26, z + 72) < 7) continue;
      if (rnd(`tk${i}`) < 0.35 && y > 20 && y < 70) continue;
      out.push({ x, z, h: (11 + rnd(`th${i}`) * 9) * TS, c: rnd(`tc${i}`) });
    }
    return out;
  }, [line]);
  registerTrees(`mt${line.total.toFixed(1)}`, trees, H);
  const houses = useMemo(() => {
    const avoid = (x: number, z: number) => nearLine(line, x, z, 0.9);
    return [
      ...town(GHUM_XZ[0] + 2, GHUM_XZ[1] - 3, 5, 45, "gh", avoid),
      ...town(26, -72, 8, 110, "dj", avoid),
      ...town(-6, 118, 14, 120, "nj", avoid),
      ...town(-24, 40, 3, 10, "v1", avoid),
      ...town(14, 2, 3, 10, "v2", avoid),
    ];
  }, [line]);
  return (
    <group>
      <mesh geometry={terrainGeo()} material={mat} receiveShadow castShadow />
      <mesh position={[0, -0.15, 0]} rotation-x={-Math.PI / 2} material={plain} receiveShadow><circleGeometry args={[295, 64]} /></mesh>
      <Cedars trees={trees} id={`mt${line.total.toFixed(1)}`} />
      <Houses list={houses} />
      <Station line={line} d={line.ghum} side={-1} />
      <Station line={line} d={2.6} side={1} />
    </group>
  );
};

/** the stage for the climb and the payoff: morning sun from the east-south-east, haze only far away */
export const MountainWorld: React.FC<{ f: number; pose: Pose; focus?: V3 | null; overlay?: React.ReactNode; children: React.ReactNode }> = ({ f, pose, focus = null, overlay, children }) => {
  const d = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]);
  const near = Math.max(260, 2.1 * d);
  return (
    <Freeze frame={f}>
      <DayStage sun={MT_SUN} shadowBox={d < 20 ? 8 : Math.max(130, d * 1.15)} shadowAt={pose.look} quality="fast" softShadows={0} exposure={1.3}
        focus={focus} bokeh={2} fog={{ near, far: near + 650 }} fogColor="#cfdbe4" overlay={overlay}>
        <CamNow pose={pose} />
        {children}
      </DayStage>
    </Freeze>
  );
};

/** the climb's wide views (also where the payoff starts) */
export const CLIMB_A: Pose = { pos: [-4, 92, 246], look: [-2, 12, 36], fov: 40 };
export const CLIMB_B: Pose = { pos: [3, 128, 212], look: [4, 24, 2], fov: 40 };

/** the beat's figures (strings from the script) as counts: how many reverses and loops to draw */
export const countOf = (fig: string | undefined): number => {
  const m = (fig ?? "").match(/\d+/);
  return m ? parseInt(m[0], 10) : 0;
};

export default {};
