// Breaker (2026-12-28, for v-20261228-21, how a home circuit breaker trips with no chip and no battery): a DIN-rail
// miniature circuit breaker (MCB) cut open in half, after the published section drawings of thermal-magnetic MCBs
// (ABB S200 / Schneider iC60 / Hager MCN catalogue cutaways, and US patent 1,629,640, Schachtner/Stotz, 1927): the two
// moulded case halves, the toggle lever on the front nose with its ON/OFF flag, the latch (pawl) the lever's link sets,
// the trip bar between the latch and the bimetal, the bimetal strip (two bonded metals) welded at its foot to the load
// side and fed through a copper braid from the moving contact arm, the solenoid coil with its steel plunger and striker
// pin above the contacts, the fixed and the moving silver contact, the opening spring, the arc runners and the arc chute
// of split steel plates, the two box terminals with their screws, and the DIN rail clip.
//
// Frame (millimetres in the file; `MCB.S` world units per mm, every exported point is already in world units): the
// breaker is drawn side-on, its cut face toward +z (the camera's default side), its front (the lever) toward +x, the DIN
// rail at the back (-x), line terminal on top (+y), load terminal at the bottom. The case is 18 mm across (z -9..9),
// the cut at z = 0. The current runs top terminal → coil → fixed contact → moving contact → braid → bimetal → bottom
// terminal (`mcbPath`).
//
//   `MCB`             the breaker (props below); `MCB` dims, `mcbPoint(name, state)`, `mcbPath(state)`, `mcbTip(state)`
//   `MCBClosed`       a whole closed breaker (cheap: case, lever, flag, screws) for the rest of a panel row
//   `BimetalStrip`    the two-layer strip alone (`bend`, `heat`, `apart`, `grow`), its foot at the origin, along +y
//   `BreakerPanel`    a home consumer unit: steel box, DIN rail, comb busbar, a row of `MCBClosed` running to -z, wires,
//                     an open door; the cut breaker goes at the origin, the row's +z end (`panelSlot(i)`)
//   `FieldLines`      glowing loops round a coil (a magnet's field), `k` 0..1
//   `ArcFlash`        a jagged arc between two points, moving into the chute and splitting between the plates
// Pure functions of their props: no clocks, no Math.random (seeded `rnd` only). No text or figure is drawn here.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry, bevelExtrude } from "./Bevel";
import { brushedAluminium, chrome, copper, paintedMetal, plastic, rubber, steel } from "./materials";
import { CoilSpring } from "./Desmo";
import { punch } from "./Turbofan";

type Group = React.JSX.IntrinsicElements["group"];
type P2 = [number, number];
const DEG = Math.PI / 180;
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;

/** Layout, in millimetres (S converts to world units). */
export const MCB = {
  S: 0.03,
  w: 18,
  /** the lever's pivot in the nose, and its angle ON / OFF (degrees, about z) */
  leverPivot: [28, 0] as P2, leverOn: 28, leverOff: -28,
  /** the solenoid: axis vertical at x, from y0 to y1, winding radius */
  coil: { x: -4, y0: 9, y1: 27, r: 6.2, turns: 13 },
  /** the moving contact arm: pivot, the tip touching the fixed contact when closed, the angle it opens by */
  armPivot: [11, -1] as P2, armTip: [-9.5, 4] as P2, armOpen: -20,
  fixed: [-9.5, 5.6] as P2,
  /** the bimetal: its welded foot and length (it bends toward +x, onto the trip bar) */
  strip: { x: 15, y0: -31, len: 21, push: 3.2 },
  /** the trip bar: pivot, its lower end by the strip's tip, its upper end under the latch */
  trip: { pivot: [19.5, -2] as P2, low: [18.6, -10.5] as P2, high: [19.8, 6] as P2 },
  latch: [20.5, 8] as P2,
  /** the arc chute: plates stacked in y between x0 and x1 */
  chute: { x0: -30, x1: -16, y0: -9, y1: 14, n: 9 },
  topTerm: [10, 35] as P2, botTerm: [10, -35] as P2,
  colors: { case: "#e4e2dc", caseIn: "#d3d0c8", lever: "#2b2e33", on: "#d8342c", off: "#2f9e4f", copper: "#d4834a", silver: "#d9dde2",
    brass: "#c9a24a", steel: "#8f969f", hot: "#ff6a2a", cur: "#ffcf5a", surge: "#fff4d6", field: "#58c8ff" },
} as const;

/** The state the named points and the current path depend on. */
export type MCBState = { lever?: number; contacts?: number; bend?: number; plunger?: number; trip?: number; latch?: number };

const S = MCB.S;
const rot = (p: P2, c: P2, a: number): P2 => {
  const s = Math.sin(a), co = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * co - y * s, c[1] + x * s + y * co];
};
const w3 = (p: P2, z = 0): V3 => [p[0] * S, p[1] * S, z * S];

/** The moving contact's tip (mm) for an opening 0 closed .. 1 open. */
export const armTipMm = (open: number): P2 => rot(MCB.armTip as unknown as P2, MCB.armPivot as unknown as P2, MCB.armOpen * DEG * c01(open));
/** The bimetal's free tip (mm) for a bend 0..1 (bend 1 just reaches the trip bar and pushes it). */
export function stripTipMm(bend: number): P2 {
  const { x, y0, len, push } = MCB.strip;
  const b = Math.max(0, bend);
  const dx = push * b, dy = -(dx * dx) / (2 * len);
  return [x + dx, y0 + len + dy];
}
/** The opening of the contacts in world units, the moving contact's tip. */
export const mcbTip = (s: MCBState = {}): V3 => w3(armTipMm(s.contacts ?? 0), 0);

/** Named points, world units, the breaker at the origin. */
export function mcbPoint(name: "lever" | "leverTip" | "flag" | "coil" | "coilTop" | "plunger" | "pin" | "contacts" | "fixed" | "moving" | "arm" | "spring"
  | "strip" | "stripTip" | "trip" | "latch" | "chute" | "top" | "bottom" | "braid" | "rail" | "centre" | "front" | "back" | "empty", s: MCBState = {}): V3 {
  const lever = s.lever ?? 1, open = s.contacts ?? 0, bend = s.bend ?? 0, pl = s.plunger ?? 0;
  const { coil } = MCB;
  const la = (MCB.leverOff + (MCB.leverOn - MCB.leverOff) * c01(lever)) * DEG;
  switch (name) {
    case "lever": return w3(MCB.leverPivot as unknown as P2, 0);
    case "leverTip": return w3(rot([46, 0], MCB.leverPivot as unknown as P2, la), 0);
    case "flag": return w3([35, 13], 0);
    case "coil": return w3([coil.x, (coil.y0 + coil.y1) / 2], 0);
    case "coilTop": return w3([coil.x, coil.y1 + 2], 0);
    case "plunger": return w3([coil.x, coil.y1 - 3 - 5 * pl], 0);
    case "pin": return w3([coil.x, coil.y0 - 3 - 4 * pl], 0);
    case "contacts": { const t = armTipMm(open); return w3([(t[0] + MCB.fixed[0]) / 2, (t[1] + MCB.fixed[1]) / 2], 0); }
    case "fixed": return w3(MCB.fixed as unknown as P2, 0);
    case "moving": return w3(armTipMm(open), 0);
    case "arm": return w3(rot([0, 2.2], MCB.armPivot as unknown as P2, MCB.armOpen * DEG * c01(open)), 0);
    case "spring": return w3([1, -8], 0);
    case "strip": return w3([MCB.strip.x, MCB.strip.y0 + MCB.strip.len * 0.5], 0);
    case "stripTip": return w3(stripTipMm(bend), 0);
    case "trip": return w3(MCB.trip.pivot as unknown as P2, 0);
    case "latch": return w3(MCB.latch as unknown as P2, 0);
    case "chute": return w3([(MCB.chute.x0 + MCB.chute.x1) / 2, (MCB.chute.y0 + MCB.chute.y1) / 2], 0);
    case "top": return w3(MCB.topTerm as unknown as P2, 0);
    case "bottom": return w3(MCB.botTerm as unknown as P2, 0);
    case "braid": return w3([13, -6], 0);
    case "rail": return w3([-36, 0], 0);
    case "front": return w3([35, 0], 0);
    case "back": return w3([-30, 0], 0);
    case "empty": return w3([-20, -27], 0);
    default: return w3([0, 0], 0);
  }
}

/** The current's path through the breaker, world units (top terminal → coil → contacts → braid → strip → bottom). */
export function mcbPath(s: MCBState = {}): V3[] {
  const { coil } = MCB;
  const tip = armTipMm(s.contacts ?? 0);
  const st = stripTipMm(s.bend ?? 0);
  const pts: P2[] = [
    [10, 44], [10, 36], [4, 31], [coil.x + 3, coil.y1 + 1.5],
    // round the windings, top to bottom
    ...Array.from({ length: 9 }, (_, i): P2 => [coil.x + Math.cos(i * 1.6) * coil.r * 0.95, coil.y1 - ((coil.y1 - coil.y0) * i) / 8]),
    [-8, coil.y0 - 1], [-10, 7], MCB.fixed as unknown as P2, tip,
    rot([0, 1.2], MCB.armPivot as unknown as P2, MCB.armOpen * DEG * c01(s.contacts ?? 0)), [MCB.armPivot[0], MCB.armPivot[1]] as P2,
    [13.5, -5], st, [MCB.strip.x, MCB.strip.y0 + MCB.strip.len * 0.5], [MCB.strip.x, MCB.strip.y0 + 1], [12, -33], [10, -36], [10, -44],
  ];
  return pts.map((p) => w3(p, 0.6));
}

/** A point at u (0..1) along a polyline, by length. */
export function alongPath(pts: V3[], u: number): V3 {
  const seg: number[] = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1]!, b = pts[i]!; const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
  let d = c01(u) * tot;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]! || i === seg.length - 1) {
      const k = seg[i]! > 0 ? Math.min(1, d / seg[i]!) : 0, a = pts[i]!, b = pts[i + 1]!;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    }
    d -= seg[i]!;
  }
  return pts[pts.length - 1]!;
}

// ---- the case -----------------------------------------------------------------------------------------------------

/** The case's side profile (mm): the body, the front nose round the lever, the DIN rail notch at the back. */
const OUTLINE: P2[] = [[-35, -45], [21, -45], [21, -25], [24, -22], [35, -20], [35, 20], [24, 22], [21, 25], [21, 45], [-35, 45], [-35, 20], [-31, 19], [-31, -19], [-35, -20]];
const INNER: P2[] = [[-32.5, -42.5], [18.5, -42.5], [18.5, -23.5], [22.5, -19.5], [32.5, -17.8], [32.5, 17.8], [22.5, 19.5], [18.5, 23.5], [18.5, 42.5], [-32.5, 42.5], [-32.5, 21.5], [-28.5, 20.5], [-28.5, -20.5], [-32.5, -21.5]];
const shapeOf = (pts: P2[], hole?: P2[]) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  if (hole) s.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y)).reverse()));
  return s;
};

/** One case half: the outer wall `z0..z1` with its rim (the half's inside is open toward the cut). */
const CaseHalf: React.FC<{ side: 1 | -1; m: THREE.Material; inner: THREE.Material; ribs?: boolean }> = ({ side, m, inner, ribs = true }) => {
  const plate = useMemo(() => bevelExtrude(shapeOf(OUTLINE), 2, 0.4), []);
  const rim = useMemo(() => bevelExtrude(shapeOf(OUTLINE, INNER), 8.4, 0.35), []);
  return (
    <group>
      <mesh geometry={plate} position={[0, 0, side * 8]} material={m} {...sh} />
      <mesh geometry={rim} position={[0, 0, side * 4.8]} material={m} {...sh} />
      {ribs && (
        <group position={[0, 0, side * 4.2]}>
          {/* moulded pockets: the chute's walls, the coil's seat, the strip's chamber, the mechanism's bosses */}
          {([[-23, 15.6, 15, 1.2], [-23, -10.6, 15, 1.2], [-15.2, 2.5, 1.2, 25], [-4, 6.6, 15, 1.1], [7.5, -20, 1.2, 22], [-8, -22, 22, 1.2], [1, -33, 18, 1.2], [1, 30, 18, 1.2]] as const).map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0]} material={inner} {...sh}><BevelGeometry args={[w, h, 7]} radius={0.3} /></mesh>
          ))}
          {([[11, -1], [19.5, -2], [28, 0], [1, -16]] as const).map(([x, y], i) => (
            <mesh key={`b${i}`} position={[x, y, -side * 0.5]} rotation-x={Math.PI / 2} material={inner} {...sh}><cylinderGeometry args={[2.2, 2.4, 7, 20]} /></mesh>
          ))}
        </group>
      )}
    </group>
  );
};

/** A terminal: the brass box clamp, its steel screw coming in from the front shoulder, a wire's stripped end in it. */
const Terminal: React.FC<{ at: P2; up: 1 | -1; wire?: boolean; lit?: THREE.Material }> = ({ at, up, wire = true, lit }) => {
  const brass = chrome(MCB.colors.brass);
  const st = steel("#b8bec6");
  return (
    <group position={[at[0], at[1], 0]}>
      {/* the clamp box round the wire */}
      <mesh position={[0, up * 1, 0]} material={lit ?? brass} {...sh}><BevelGeometry args={[9, 7, 8]} radius={0.6} /></mesh>
      <mesh position={[0, up * 1, 0]} material={mat("clay", "#2a2622")}><boxGeometry args={[6, 4.4, 8.2]} /></mesh>
      {/* the screw along x, its head on the shoulder at x = 21, a slot in it */}
      <mesh position={[6.5, up * 1, 0]} rotation-z={Math.PI / 2} material={st} {...sh}><cylinderGeometry args={[1.6, 1.6, 9, 16]} /></mesh>
      <mesh position={[10.8, up * 1, 0]} rotation-z={Math.PI / 2} material={st} {...sh}><cylinderGeometry args={[3, 3, 1.8, 24]} /></mesh>
      <mesh position={[11.8, up * 1, 0]} material={mat("clay", "#3a3e44")}><boxGeometry args={[0.4, 5, 0.8]} /></mesh>
      {wire && (
        <group>
          <mesh position={[0, up * 2.5, 0]} material={lit ?? copper(MCB.colors.copper)} {...sh}><cylinderGeometry args={[1.4, 1.4, 6, 14]} /></mesh>
          <mesh position={[0, up * 11, 0]} material={plastic(up > 0 ? "#2a2b2f" : "#2a2b2f")} {...sh}><cylinderGeometry args={[2.3, 2.3, 11, 18]} /></mesh>
        </group>
      )}
    </group>
  );
};

/** A tube along points (mm). */
const Tube: React.FC<{ pts: P2[]; r: number; m: THREE.Material; z?: number; k?: string }> = ({ pts, r, m, z = 0, k }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, z))), Math.max(8, pts.length * 8), r, 8, false),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [k ?? JSON.stringify(pts), r, z]);
  return <mesh geometry={geo} material={m} {...sh} />;
};

/** A flat copper strap along points (mm): a chain of bevelled bars, `w` thick, `d` deep. */
const Strap: React.FC<{ pts: P2[]; w?: number; d?: number; m: THREE.Material }> = ({ pts, w = 1.4, d = 5, m }) => (
  <group>
    {pts.slice(1).map((b, i) => {
      const a = pts[i]!;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return (
        <mesh key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]} rotation-z={Math.atan2(b[1] - a[1], b[0] - a[0])} material={m} {...sh}>
          <BevelGeometry args={[len + w, w, d]} radius={0.25} />
        </mesh>
      );
    })}
  </group>
);

// ---- the bimetal --------------------------------------------------------------------------------------------------

/** The bimetal strip alone (mm), its foot at the origin, standing along +y, `len` long, bending toward +x by `bend`
 * (1 = the tip moves `push` mm). Two layers: the high-expansion copper-coloured one on -x, the low-expansion steel one
 * on +x. `heat` 0..1 warms both toward red-orange; `apart` 0..1 parts the layers (they're shown unbonded, straight);
 * `grow` 0..1 then makes the copper layer longer (by up to 2.4 mm) while the steel one stays; `lit` lights the copper
 * layer; `edge` puts a thin bright seam on the bond. */
export const BimetalStrip: React.FC<Group & { len?: number; bend?: number; push?: number; heat?: number; apart?: number; grow?: number; lit?: number; edge?: number; thick?: number; depth?: number }> = ({
  len = MCB.strip.len, bend = 0, push = MCB.strip.push, heat = 0, apart = 0, grow = 0, lit = 0, edge = 0, thick = 0.75, depth = 5, ...g
}) => {
  const hq = q(heat, 10), lq = q(lit, 10);
  const cu = mat("brushed", lq > 0 ? "#f0a060" : "#c98a52", { metalness: 0.9, roughness: 0.32, emissive: hq > 0 ? MCB.colors.hot : lq > 0 ? "#ff9a40" : "#000000", emissiveIntensity: Math.max(hq * 0.9, lq * 0.7) });
  const fe = mat("brushed", "#9aa1aa", { metalness: 0.95, roughness: 0.36, emissive: hq > 0 ? MCB.colors.hot : "#000000", emissiveIntensity: hq * 0.55 });
  const n = 14;
  const b = Math.max(0, bend);
  const curv = b > 0.001 ? (2 * push * b) / (len * len) : 0;       // tip deflection ≈ κL²/2
  const seg = (layerX: number, L: number, m: THREE.Material, key: string, straight: boolean) => (
    <group key={key}>
      {Array.from({ length: n }, (_, i) => {
        const s0 = (i / n) * L, s1 = ((i + 1) / n) * L, sm = (s0 + s1) / 2;
        // the strip's centre line bends as a circle arc of curvature curv toward +x (layer offset across it)
        const th = straight ? 0 : curv * sm;
        const cx = straight ? layerX : (curv > 0 ? (1 - Math.cos(th)) / curv : 0) + layerX * Math.cos(th);
        const cy = straight ? sm : (curv > 0 ? Math.sin(th) / curv : sm) - layerX * Math.sin(th);
        return (
          <mesh key={i} position={[cx, cy, 0]} rotation-z={-th} material={m} castShadow receiveShadow>
            <boxGeometry args={[thick * 0.5, (s1 - s0) * 1.04, depth]} />
          </mesh>
        );
      })}
    </group>
  );
  const gap = 0.9 * c01(apart);
  const straight = apart > 0.02;
  return (
    <group {...g}>
      {seg(-thick * 0.25 - gap, len + 2.4 * c01(grow), cu, "cu", straight)}
      {seg(thick * 0.25 + gap, len, fe, "fe", straight)}
      {edge > 0.05 && !straight && seg(0, len, glow("#ffe2b0", q(edge * 0.8)), "edge", false)}
    </group>
  );
};

// ---- small parts --------------------------------------------------------------------------------------------------

/** Glowing loops round a coil whose axis is +y at the origin (mm): `k` 0..1 grows them out, `r` the coil's radius,
 * `h` its length. */
export const FieldLines: React.FC<Group & { k: number; r?: number; h?: number; color?: string; f?: number }> = ({ k, r = MCB.coil.r, h = MCB.coil.y1 - MCB.coil.y0, color = MCB.colors.field, f = 0, ...g }) => {
  const kq = q(k, 10);
  if (kq <= 0) return null;
  const m = glow(color, Math.max(0.15, 0.75 * kq));
  return (
    <group {...g}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + f * 0.01;
        const w = r * (1.6 + 0.35 * (i % 3)) * (0.5 + 0.5 * kq);
        return (
          <group key={i} rotation-y={a}>
            <mesh position={[w * 0.55, 0, 0]} scale={[w * 0.55, h * (0.8 + 0.15 * (i % 2)) * (0.6 + 0.4 * kq) / 2, 1]} material={m} userData={{ noClip: true }}>
              <torusGeometry args={[1, 0.022, 6, 48]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** A jagged arc of light (mm) between a top and a bottom point, `k` 0..1: born at the contacts (0), stretched along the
 * runners into the chute (0.3..0.6), split into short arcs between the plates (0.6..0.9), gone at 1. */
export const ArcFlash: React.FC<{ k: number; f: number; top: P2; bottom: P2; seed?: string }> = ({ k, f, top, bottom, seed = "arc" }) => {
  if (k <= 0.01 || k >= 1) return null;
  const { chute } = MCB;
  const into = c01((k - 0.15) / 0.45);
  const x = top[0] + ((chute.x1 + chute.x0) / 2 - top[0]) * into;
  const fade = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1;
  const split = k > 0.6;
  const yTop = top[1] + (chute.y1 - 1 - top[1]) * into, yBot = bottom[1] + (chute.y0 + 1 - bottom[1]) * into;
  const n = 12;
  const pts: P2[] = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const jit = (rnd(seed, i + Math.floor(f / 2) * 31) - 0.5) * (split ? 1.2 : 2.6);
    return [x + jit + (1 - Math.abs(2 * t - 1)) * (split ? 0 : -2 * into), yTop + (yBot - yTop) * t];
  });
  const core = glow("#e9f2ff", q(fade, 10));
  const halo = glow("#7fb6ff", q(fade * 0.45, 10));
  const plateY = (i: number) => chute.y0 + ((chute.y1 - chute.y0) * i) / (chute.n - 1);
  return (
    <group position={[0, 0, 0.5]}>
      {pts.slice(1).map((b, i) => {
        const a = pts[i]!;
        if (split) {
          // skip the bits that cross a plate: the arc is cut into one short arc per gap
          const my = (a[1] + b[1]) / 2;
          if (Array.from({ length: chute.n }, (_, j) => plateY(j)).some((py) => Math.abs(py - my) < 0.7)) return null;
        }
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return (
          <group key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]} rotation-z={Math.atan2(b[1] - a[1], b[0] - a[0])}>
            <mesh material={core} rotation-z={Math.PI / 2} userData={{ noClip: true }}><cylinderGeometry args={[0.28, 0.28, len, 6]} /></mesh>
            <mesh material={halo} rotation-z={Math.PI / 2} userData={{ noClip: true }}><cylinderGeometry args={[0.9, 0.9, len, 8]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// ---- the breaker --------------------------------------------------------------------------------------------------

export type MCBProps = Group & {
  /** 1 ON (up) .. 0 OFF (down) */
  lever?: number;
  /** 0 closed .. 1 open */
  contacts?: number;
  /** the bimetal's bend 0..1 (1 touches and pushes the trip bar) and its warmth */
  bend?: number;
  heat?: number;
  /** the plunger 0 rest .. 1 shot down into the coil, its pin out the bottom onto the arm */
  plunger?: number;
  /** windings lit, 0..1 one by one from the top; `field` the field loops */
  coilLit?: number;
  field?: number;
  /** the trip bar's turn 0..1 and the latch let go 0..1 */
  trip?: number;
  latch?: number;
  /** the arc in the gap (see ArcFlash) */
  arc?: number;
  /** the copper path glowing with current 0..1, `hot` colours it orange (heat) instead of gold */
  current?: number;
  hotPath?: number;
  /** the front case half: 0 on .. 1 slid away toward +z and gone */
  open?: number;
  /** the back half: 1 solid .. 0 x-ray (only the parts) */
  back?: number;
  /** light individual parts: strip, coil, contacts, latch, spring, trip bar, plunger */
  stripLit?: number;
  latchLit?: number;
  springLit?: number;
  contactLit?: number;
  plungerLit?: number;
  /** dim parts 0..1 (the coil side dark while the strip side glows) */
  coilDim?: number;
  stripDim?: number;
  /** the opening spring: 1 stretched (charged) .. 0 pulled short */
  spring?: number;
  /** the strip's layers shown parted (`stripApart`) and the copper one grown (`stripGrow`), see BimetalStrip */
  stripApart?: number;
  stripGrow?: number;
  f?: number;
  hit?: number | number[];
  /** the DIN rail behind it (default on) */
  rail?: boolean;
};

/** The miniature circuit breaker cut open (see the header for its frame). */
export const MCBreaker: React.FC<MCBProps> = ({
  lever = 1, contacts = 0, bend = 0, heat = 0, plunger = 0, coilLit = 0, field = 0, trip, latch, arc = 0, current = 0, hotPath = 0,
  open = 1, back = 1, stripLit = 0, latchLit = 0, springLit = 0, contactLit = 0, plungerLit = 0, coilDim = 0, stripDim = 0,
  spring, stripApart = 0, stripGrow = 0, f = 0, hit, rail = true, ...g
}) => {
  const C = MCB.colors;
  const k = 1 + 0.03 * punch(f, hit);
  const caseM = plastic(C.case);
  const caseIn = plastic(C.caseIn);
  const cq = q(current, 10), hq = q(hotPath, 10);
  const curColor = hq > 0.5 ? C.hot : C.cur;
  const cu = cq > 0 ? mat("brushed", "#e09a62", { metalness: 0.9, roughness: 0.3, emissive: curColor, emissiveIntensity: cq * 0.9 }) : copper(C.copper);
  const silver = q(contactLit) > 0 ? mat("brushed", C.silver, { emissive: "#ffe9b8", emissiveIntensity: q(contactLit) * 1.2 }) : chrome(C.silver);
  const st = steel(C.steel);
  const darkSteel = steel("#6c737c");
  const plasticPart = (lit: number, base = "#5a5e66") => (q(lit) > 0 ? mat("glossy", base, { emissive: "#ffb340", emissiveIntensity: q(lit) * 1.1 }) : plastic(base));
  // the mechanism's state
  const tr = trip ?? c01((bend - 0.85) / 0.15);
  const la = latch ?? tr;
  const springK = spring ?? 1 - c01(contacts);
  const leverA = (MCB.leverOff + (MCB.leverOn - MCB.leverOff) * c01(lever)) * DEG;
  const armA = MCB.armOpen * DEG * c01(contacts);
  const { coil, chute } = MCB;
  // windings: lit one by one from the top
  const turnMat = (i: number) => {
    const lit = c01(coilLit * (coil.turns + 2) - i);
    const dim = q(coilDim, 5);
    if (q(lit) > 0) return mat("brushed", "#f2a868", { metalness: 0.8, roughness: 0.3, emissive: "#ffb340", emissiveIntensity: q(lit) * 1.2 });
    if (cq > 0 && !hq) return cu;
    return dim > 0 ? mat("brushed", "#6a4a34", { metalness: 0.8, roughness: 0.45 }) : copper("#c77a45");
  };
  const tipNow = armTipMm(contacts);
  const st0 = stripTipMm(bend);
  const tripPivot = MCB.trip.pivot as unknown as P2;
  const tripA = -14 * DEG * c01(tr);
  const pinY = coil.y0 - 3 - 4 * c01(plunger);
  const ghostPlate = useMemo(() => bevelExtrude(shapeOf(OUTLINE), 2, 0.4), []);
  return (
    <group {...g} scale={k}>
      <group scale={S}>
        {/* ---- the case: the back half stays, the front half slides away ---- */}
        {back > 0.05 ? <CaseHalf side={-1} m={back < 0.95 ? mat("white", C.case, { transparent: true, opacity: q(back), depthWrite: back > 0.6 }) : caseM} inner={caseIn} /> :
          <group><mesh geometry={ghostPlate} position={[0, 0, -8]} material={xray("#9fd0ff", 0.6)} /></group>}
        {open < 0.98 && (
          <group position={[0, 0, 70 * open]} rotation-y={-0.25 * open}>
            <CaseHalf side={1} m={open > 0.02 ? mat("white", C.case, { transparent: true, opacity: q(1 - open * 0.9), depthWrite: open < 0.4 }) : caseM} inner={caseIn} ribs={false} />
            {/* its outer face: the maker's moulded label recess and the terminal access holes */}
            <mesh position={[-6, 0, 9.2]} material={plastic("#cfccc4")}><BevelGeometry args={[30, 44, 0.6]} radius={0.2} /></mesh>
          </group>
        )}
        {/* ---- the DIN rail and the clip ---- */}
        {rail && (
          <group position={[-34, 0, 0]}>
            <mesh position={[-3.2, 0, 0]} material={brushedAluminium("#b9bec6")} {...sh}><boxGeometry args={[1, 35, 120]} /></mesh>
            <mesh position={[-0.5, 17, 0]} material={brushedAluminium("#b9bec6")} {...sh}><boxGeometry args={[5.5, 1, 120]} /></mesh>
            <mesh position={[-0.5, -17, 0]} material={brushedAluminium("#b9bec6")} {...sh}><boxGeometry args={[5.5, 1, 120]} /></mesh>
            <mesh position={[0, -27, 0]} material={plastic("#d8d5cd")} {...sh}><BevelGeometry args={[5, 12, 10]} radius={0.5} /></mesh>
          </group>
        )}
        {/* ---- the lever, its link to the latch, the ON/OFF flag ---- */}
        <group position={[MCB.leverPivot[0], MCB.leverPivot[1], 0]} rotation-z={leverA}>
          <mesh rotation-x={Math.PI / 2} material={plastic(C.lever)} {...sh}><cylinderGeometry args={[5, 5, 12, 28]} /></mesh>
          <mesh position={[11, 0, 0]} material={plastic(C.lever)} {...sh}><BevelGeometry args={[16, 6.5, 11]} radius={1.6} /></mesh>
          <mesh position={[18.4, 0, 0]} material={plastic("#3a3e44")}><boxGeometry args={[0.6, 6, 10.4]} /></mesh>
          {/* the link crank */}
          <mesh position={[-3.5, -2.5, 0]} material={st}><cylinderGeometry args={[0.7, 0.7, 7, 10]} /></mesh>
        </group>
        <Tube pts={[rot([24.5, -2.5], MCB.leverPivot as unknown as P2, leverA), [MCB.latch[0] + 1, MCB.latch[1] - 1 - 2 * c01(la)]]} r={0.55} m={st} k={`link${q(lever, 20)}${q(la, 10)}`} />
        <mesh position={[34.6, 13, 0]} material={glow(lever > 0.5 ? C.on : C.off, 0.95)}><boxGeometry args={[1, 4, 6]} /></mesh>
        {/* ---- the latch (a pawl) and the trip bar ---- */}
        <group position={[MCB.latch[0], MCB.latch[1], 0]} rotation-z={-32 * DEG * c01(la)}>
          <mesh position={[-1.5, 0, 0]} material={plasticPart(latchLit, "#3d4f6a")} {...sh}><BevelGeometry args={[7, 3, 5]} radius={0.5} /></mesh>
          <mesh position={[-4.6, -1.4, 0]} rotation-z={0.6} material={st} {...sh}><boxGeometry args={[2.2, 1.2, 4.6]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={st}><cylinderGeometry args={[0.9, 0.9, 6.5, 12]} /></mesh>
        </group>
        <group position={[tripPivot[0], tripPivot[1], 0]} rotation-z={tripA}>
          <mesh position={[-0.2, -4.3, 0]} material={plasticPart(c01(tr) * 0.7, "#6b5a46")} {...sh}><BevelGeometry args={[2.2, 11, 4.5]} radius={0.5} /></mesh>
          <mesh position={[0.2, 4, 0]} material={plasticPart(c01(tr) * 0.7, "#6b5a46")} {...sh}><BevelGeometry args={[2, 8, 4.5]} radius={0.5} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={st}><cylinderGeometry args={[0.8, 0.8, 6, 12]} /></mesh>
        </group>
        {/* ---- the moving contact arm on its pivot, its silver contact, the opening spring ---- */}
        <group position={[MCB.armPivot[0], MCB.armPivot[1], 0]} rotation-z={armA}>
          <Strap pts={[[0, 0], [-9, 2.5], [MCB.armTip[0] - MCB.armPivot[0], MCB.armTip[1] - MCB.armPivot[1] - 1]]} w={1.6} d={4.6} m={cu} />
          <mesh position={[MCB.armTip[0] - MCB.armPivot[0], MCB.armTip[1] - MCB.armPivot[1] - 0.2, 0]} material={silver} {...sh}><cylinderGeometry args={[1.6, 1.6, 1.2, 18]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={st}><cylinderGeometry args={[1.2, 1.2, 6.4, 14]} /></mesh>
          {/* the lower arc runner rides with the arm toward the chute */}
          <Strap pts={[[MCB.armTip[0] - MCB.armPivot[0] - 1, MCB.armTip[1] - MCB.armPivot[1] - 2], [chute.x1 - MCB.armPivot[0] + 1, chute.y0 + 1 - MCB.armPivot[1]]]} w={0.8} d={4} m={st} />
        </group>
        {(() => {
          const top = rot([1, 1.6], MCB.armPivot as unknown as P2, armA);
          const h = top[1] - -16;
          const sq = q(springLit);
          return (
            <group position={[1, -16, 0]}>
              <CoilSpring h={Math.max(4, h)} r={1.6} turns={Math.round(7 + 3 * c01(springK))} wire={0.32} lit={sq} color="#ffb340" />
            </group>
          );
        })()}
        {/* ---- the fixed contact on its bracket from the coil, the upper arc runner into the chute ---- */}
        <Strap pts={[[coil.x - 4, coil.y0 - 0.5], [-9.5, 6.4], [MCB.fixed[0] - 1, MCB.fixed[1] + 0.6]]} w={1.6} d={5} m={cu} />
        <mesh position={[MCB.fixed[0], MCB.fixed[1] + 0.3, 0]} material={silver} {...sh}><cylinderGeometry args={[1.7, 1.7, 1.2, 18]} /></mesh>
        <Strap pts={[[MCB.fixed[0] - 1.5, MCB.fixed[1] + 1.5], [chute.x1 - 1, chute.y1 - 1]]} w={0.8} d={4} m={st} />
        {/* ---- the arc chute: split steel plates with their V notch toward the contacts, in a fibre holder ---- */}
        {Array.from({ length: chute.n }, (_, i) => {
          const y = chute.y0 + ((chute.y1 - chute.y0) * i) / (chute.n - 1);
          return (
            <group key={i} position={[(chute.x0 + chute.x1) / 2, y, 0]}>
              <mesh position={[-1.5, 0, 0]} material={darkSteel} {...sh}><boxGeometry args={[chute.x1 - chute.x0 - 3, 0.7, 9]} /></mesh>
              <mesh position={[(chute.x1 - chute.x0) / 2 - 1.5, 0, 3]} material={darkSteel} {...sh}><boxGeometry args={[3, 0.7, 3]} /></mesh>
              <mesh position={[(chute.x1 - chute.x0) / 2 - 1.5, 0, -3]} material={darkSteel} {...sh}><boxGeometry args={[3, 0.7, 3]} /></mesh>
            </group>
          );
        })}
        <mesh position={[chute.x0 - 0.8, (chute.y0 + chute.y1) / 2, 0]} material={plastic("#4a3a2c")} {...sh}><BevelGeometry args={[1.6, chute.y1 - chute.y0 + 3, 10]} radius={0.3} /></mesh>
        <ArcFlash k={arc} f={f} top={[MCB.fixed[0], MCB.fixed[1] + 1]} bottom={[tipNow[0], tipNow[1] - 1]} />
        {/* ---- the solenoid: bobbin, windings, steel yoke, plunger, striker pin ---- */}
        <group position={[coil.x, 0, 0]}>
          <mesh position={[0, (coil.y0 + coil.y1) / 2, 0]} material={plastic("#3a3a3e")} {...sh}><cylinderGeometry args={[3.3, 3.3, coil.y1 - coil.y0, 24, 1, true]} /></mesh>
          {[coil.y0, coil.y1].map((y, i) => <mesh key={i} position={[0, y, 0]} material={plastic("#3a3a3e")} {...sh}><cylinderGeometry args={[coil.r + 1, coil.r + 1, 1, 28]} /></mesh>)}
          {Array.from({ length: coil.turns }, (_, i) => (
            <mesh key={i} position={[0, coil.y1 - 1.3 - ((coil.y1 - coil.y0 - 2.6) * i) / (coil.turns - 1), 0]} rotation-x={Math.PI / 2} material={turnMat(i)} {...sh}>
              <torusGeometry args={[coil.r - 0.9, 0.68, 8, 32]} />
            </mesh>
          ))}
          {/* the yoke: a steel frame round the coil (top, two sides cut by the section) */}
          <mesh position={[0, coil.y1 + 1.4, 0]} material={st} {...sh}><BevelGeometry args={[coil.r * 2 + 4, 1.6, 8]} radius={0.3} /></mesh>
          <mesh position={[coil.r + 1.8, (coil.y0 + coil.y1) / 2 + 0.7, 0]} material={st} {...sh}><BevelGeometry args={[1.4, coil.y1 - coil.y0 + 2.6, 8]} radius={0.3} /></mesh>
          <mesh position={[-coil.r - 1.8, (coil.y0 + coil.y1) / 2 + 0.7, 0]} material={st} {...sh}><BevelGeometry args={[1.4, coil.y1 - coil.y0 + 2.6, 8]} radius={0.3} /></mesh>
          {/* the plunger (steel slug) and the fixed pole piece it's pulled onto; the pin through the pole to the arm */}
          <mesh position={[0, coil.y0 + 4, 0]} material={darkSteel} {...sh}><cylinderGeometry args={[2.6, 2.6, 6, 20]} /></mesh>
          <mesh position={[0, coil.y1 - 3.5 - 5 * c01(plunger), 0]} material={q(plungerLit) > 0 ? mat("brushed", "#c9d0d8", { emissive: "#7fd8ff", emissiveIntensity: q(plungerLit) }) : st} {...sh}>
            <cylinderGeometry args={[2.6, 2.6, 8, 20]} />
          </mesh>
          <mesh position={[0, (coil.y1 - 3.5 - 5 * c01(plunger) + pinY) / 2 - 1.5, 0]} material={chrome("#d7dce2")} {...sh}>
            <cylinderGeometry args={[0.7, 0.7, Math.max(1, coil.y1 - 3.5 - 5 * c01(plunger) - pinY - 3), 10]} />
          </mesh>
          <mesh position={[0, pinY, 0]} material={chrome("#d7dce2")}><sphereGeometry args={[0.9, 12, 8]} /></mesh>
          <group position={[0, (coil.y0 + coil.y1) / 2, 0]}><FieldLines k={field} f={f} /></group>
        </group>
        {/* the coil's lead up to the top terminal */}
        <Strap pts={[[coil.x + coil.r - 1, coil.y1 - 1], [3, 30], [MCB.topTerm[0] - 2, MCB.topTerm[1] - 2]]} w={1.4} d={5} m={cu} />
        {/* ---- the bimetal on its copper foot, its braid from the arm, the calibration screw ---- */}
        <group position={[MCB.strip.x, MCB.strip.y0, 0]}>
          <BimetalStrip bend={bend} heat={Math.max(heat, 0)} lit={stripLit} apart={stripApart} grow={stripGrow} />
          {q(stripDim, 5) > 0 && <mesh position={[0, MCB.strip.len / 2, 0]} material={mat("white", "#000000", { transparent: true, opacity: q(stripDim * 0.6), depthWrite: false })}><boxGeometry args={[3, MCB.strip.len, 6]} /></mesh>}
        </group>
        <Strap pts={[[MCB.strip.x, MCB.strip.y0 + 1], [MCB.strip.x, MCB.strip.y0 - 1], [12, -33], [MCB.botTerm[0] + 1, MCB.botTerm[1] + 2]]} w={1.8} d={5.5} m={cu} />
        <Tube pts={[rot([2, 0.5], MCB.armPivot as unknown as P2, armA), [14, -2], [st0[0] - 0.5, st0[1] + 0.5]]} r={0.9} m={cq > 0 ? cu : mat("brushed", "#b5724a", { roughness: 0.55, metalness: 0.8 })} k={`braid${q(contacts, 20)}${q(bend, 20)}`} />
        <mesh position={[MCB.strip.x + 4.2, MCB.strip.y0 + 4, 0]} rotation-z={Math.PI / 2} material={st} {...sh}><cylinderGeometry args={[0.9, 0.9, 6, 12]} /></mesh>
        <mesh position={[MCB.strip.x + 7.2, MCB.strip.y0 + 4, 0]} rotation-z={Math.PI / 2} material={st} {...sh}><cylinderGeometry args={[1.7, 1.7, 1.4, 16]} /></mesh>
        {/* ---- the terminals ---- */}
        <Terminal at={MCB.topTerm as unknown as P2} up={1} lit={cq > 0 ? cu : undefined} />
        <Terminal at={MCB.botTerm as unknown as P2} up={-1} lit={cq > 0 ? cu : undefined} />
      </group>
    </group>
  );
};

/** A whole closed breaker (mm-based like MCBreaker, cut face toward +z): case, lever, flag, the two terminal screws and
 * wires. Cheap: for the rest of a panel row. */
export const MCBClosed: React.FC<Group & { lever?: number; lit?: number }> = ({ lever = 1, lit = 0, ...g }) => {
  const body = useMemo(() => bevelExtrude(shapeOf(OUTLINE), MCB.w - 0.4, 0.6), []);
  const la = (MCB.leverOff + (MCB.leverOn - MCB.leverOff) * c01(lever)) * DEG;
  return (
    <group {...g}>
      <group scale={S}>
        <mesh geometry={body} material={plastic(MCB.colors.case)} {...sh} />
        <group position={[MCB.leverPivot[0], MCB.leverPivot[1], 0]} rotation-z={la}>
          <mesh position={[11, 0, 0]} material={plastic(MCB.colors.lever)} {...sh}><BevelGeometry args={[16, 6.5, 11]} radius={1.6} /></mesh>
        </group>
        <mesh position={[35.2, 13, 0]} material={glow(lever > 0.5 ? MCB.colors.on : MCB.colors.off, 0.9)}><boxGeometry args={[0.6, 4, 6]} /></mesh>
        {q(lit) > 0 && <mesh position={[35.3, -10, 0]} material={glow("#ffcf5a", q(lit))}><boxGeometry args={[0.4, 3, 3]} /></mesh>}
        {[35, -35].map((y) => (
          <group key={y}>
            <mesh position={[21.4, y + (y > 0 ? 1 : -1), 0]} rotation-z={Math.PI / 2} material={steel("#b8bec6")}><cylinderGeometry args={[3, 3, 1.4, 20]} /></mesh>
            <mesh position={[10, y + (y > 0 ? 11 : -11), 0]} material={plastic("#2a2b2f")} {...sh}><cylinderGeometry args={[2.3, 2.3, 14, 14]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/** Where slot i of a panel row sits (world): slot 0 is the origin (the cut breaker), the row runs toward -z. */
export const panelSlot = (i: number): V3 => [0, 0, -i * MCB.w * S];

/** A home consumer unit round a row of breakers, world units: the steel box (its +z side cut away so the cut breaker's
 * face shows), the DIN rail, a comb busbar along the tops, `n` closed breakers in slots 1..n (`levers` per slot, 1 ON), the
 * load wires leaving through the bottom, the open door to the left and a printed circuit list on it (blank lines only).
 * Slot 0 (the origin) is left for the cut-open breaker. `lit` lights the busbar with current. */
export const BreakerPanel: React.FC<Group & { n?: number; levers?: number[]; lit?: number; door?: number }> = ({ n = 9, levers, lit = 0, door = 1, ...g }) => {
  const box = paintedMetal("#e9e8e4");
  const inner = paintedMetal("#cfd2d6");
  const zEnd = -(n + 1.2) * MCB.w * S, zStart = 0.9 * MCB.w * S;
  const zw = zStart - zEnd, zc = (zStart + zEnd) / 2;
  const busM = q(lit) > 0 ? mat("brushed", "#e09a62", { emissive: "#ffcf5a", emissiveIntensity: q(lit) * 0.9 }) : copper();
  return (
    <group {...g}>
      {/* the back plate on the wall, the top, bottom and the far (-z) side */}
      <mesh position={[-1.45, 0, zc]} material={inner} {...sh}><BevelGeometry args={[0.08, 4.2, zw]} radius={0.02} /></mesh>
      <mesh position={[-0.35, 2.12, zc]} material={box} {...sh}><BevelGeometry args={[2.3, 0.08, zw]} radius={0.02} /></mesh>
      <mesh position={[-0.35, -2.12, zc]} material={box} {...sh}><BevelGeometry args={[2.3, 0.08, zw]} radius={0.02} /></mesh>
      <mesh position={[-0.35, 0, zEnd]} material={box} {...sh}><BevelGeometry args={[2.3, 4.3, 0.08]} radius={0.02} /></mesh>
      {/* knockouts on the bottom, cable glands */}
      {Array.from({ length: Math.max(2, Math.floor(n / 2)) }, (_, i) => (
        <mesh key={i} position={[-0.6, -2.17, -i * 2 * MCB.w * S - 0.3]} material={rubber("#1e1f22")}><cylinderGeometry args={[0.1, 0.1, 0.05, 16]} /></mesh>
      ))}
      {/* the DIN rail and the comb busbar over the tops */}
      <mesh position={[-1.15, 0, zc]} material={brushedAluminium("#b9bec6")} {...sh}><boxGeometry args={[0.04, 1.05, zw - 0.1]} /></mesh>
      <mesh position={[0.3, 1.62, zc + 0.1]} material={busM} {...sh}><BevelGeometry args={[0.12, 0.06, zw - 0.3]} radius={0.01} /></mesh>
      {Array.from({ length: n + 1 }, (_, i) => (
        <mesh key={i} position={[0.3, 1.45, panelSlot(i)[2]]} material={busM}><boxGeometry args={[0.1, 0.3, 0.08]} /></mesh>
      ))}
      {/* the row */}
      {Array.from({ length: n }, (_, i) => <MCBClosed key={i} position={panelSlot(i + 1)} lever={levers?.[i] ?? 1} />)}
      {/* the incoming main cable from the top */}
      <mesh position={[0.1, 2.6, zEnd + 0.4]} material={plastic("#2c2e33")} {...sh}><cylinderGeometry args={[0.13, 0.13, 1.1, 16]} /></mesh>
      {/* the door, swung open on the -z hinge */}
      <group position={[1.0, 0, zEnd]} rotation-y={-1.9 * c01(door)}>
        <mesh position={[0, 0, (zw + 0.2) / 2]} material={box} {...sh}><BevelGeometry args={[0.06, 4.4, zw + 0.2]} radius={0.02} /></mesh>
        <mesh position={[0.04, 0.4, (zw + 0.2) / 2]} material={plastic("#f4f1e6")}><boxGeometry args={[0.01, 2.4, zw * 0.6]} /></mesh>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0.05, 1.4 - i * 0.28, (zw + 0.2) / 2]} material={mat("clay", "#9aa0a8")}><boxGeometry args={[0.005, 0.015, zw * 0.5]} /></mesh>)}
      </group>
    </group>
  );
};

export default MCBreaker;
