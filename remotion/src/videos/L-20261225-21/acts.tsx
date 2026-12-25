// acts: how this video's moments drive the lock. Each `do` named in a beat's moments starts on its word; the key's
// insertion, the plug's turn and the parts that brighten are worked out here from the beat's own list, in time order,
// so every place that shows the lock (the bench, inside a chamber, the door, the key wall, the corridor) moves it the
// same way. Small shared props too: a question mark, a ghost bar, a red ring, a desk lamp, a key ring.
import React from "react";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { k01, q, qs, type BeatCtx } from "./kit";
import { RIGHT, type LockProps, chamberX, R, stack } from "./lock";

type Group = React.JSX.IntrinsicElements["group"];

/** key insertion targets (0 out .. 1 home) and how long each move takes (frames) */
const INS: Record<string, [number, number]> = {
  halfin: [0.45, 30], tip: [0.12, 16], slowa: [0.32, 24], slowb: [0.6, 30], slowc: [0.84, 26], nearin: [0.94, 18],
  slidein: [1, 34], seat: [1, 8], lift: [1, 30], jump: [1, 10], roomkey: [1, 30], masterkey: [1, 30], fine: [0.5, 24],
  keyout: [0, 26], snapdown: [0, 14], drop: [0, 10], keypeek: [0.16, 14], ins: [1, 26], swap: [1, 1],
};
/** plug turn targets, radians */
const TURN: Record<string, [number, number]> = {
  turn: [Math.PI / 2, 26], turnshow: [Math.PI / 2, 26], catch: [Math.PI / 2, 26], turnb: [Math.PI / 2, 26], turnflat: [Math.PI / 2, 26],
  turnhome: [0, 22], turnback: [0, 22], straight: [0, 16],
};

export function seq(b: BeatCtx, table: Record<string, [number, number]>, v0: number, gate?: (name: string) => boolean): number {
  const ev = (b.prm.moments ?? []).map((m) => ({ d: m.do, t: b.fr(m.at) })).filter((e) => e.d in table && (!gate || gate(e.d))).sort((a, c) => a.t - c.t);
  let v = v0;
  for (const e of ev) {
    const [to, dur] = table[e.d]!;
    if (e.t <= 2) { v = to; continue; }
    v = v + (to - v) * k01(b.f, e.t, dur);
  }
  return v;
}

/** a bump 0..1..0 over `dur` frames from the action's word */
export const bump = (b: BeatCtx, name: string, dur = 20) => {
  if (!b.has(name)) return 0;
  const u = (b.f - b.at(name)) / dur;
  return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u);
};
/** a decaying shake from the action's word */
export const jolt = (b: BeatCtx, name: string, amp = 0.06, dur = 22) => {
  if (!b.has(name) || b.f < b.at(name)) return 0;
  const u = (b.f - b.at(name)) / dur;
  return u > 1 ? 0 : amp * Math.sin(u * Math.PI * 5) * (1 - u);
};
export const anyK = (b: BeatCtx, names: string[], dur = 14) => Math.max(0, ...names.map((n) => b.k(n, dur)));

/** The lock's state for this beat from its moments. `start` gives what holds before the first move. */
export function lockState(b: BeatCtx, start0: { ins?: number; turn?: number; cuts?: number[]; bitting?: number[]; master?: { i: number } } = {}): LockProps & { blocked: boolean; redK: number } {
  const given = ((b.prm as { lock?: { ins?: number; turn?: number } }).lock ?? {});
  const start = { ...start0, ...given };
  const keyMoves = (b.prm.moments ?? []).map((m) => m.do).filter((d) => d in INS);
  const firstIn = keyMoves.length ? INS[keyMoves[0]!]![0] : null;
  const ins0 = start.ins ?? (firstIn === null ? 0 : firstIn > 0.3 && !["keyout", "snapdown", "drop", "keypeek"].includes(keyMoves[0]!) ? 0 : 1);
  let ins = seq(b, INS, ins0);
  const bitting = start.bitting ?? RIGHT;
  const cuts = start.cuts ?? RIGHT;
  const all = Array.from({ length: 5 }, (_, i) => stack(i, ins, bitting, cuts, start.master).ok).every(Boolean);
  let turn = seq(b, TURN, start.turn ?? 0, () => all);
  turn += jolt(b, "stuck", 0.05) + jolt(b, "stuckb", 0.05) + jolt(b, "shake", 0.08, 30) + jolt(b, "thud", 0.07, 16) + 0.12 * bump(b, "wiggle", 30);
  if (b.has("keypeek") && b.f > b.at("keypeek") + 16) ins = Math.max(0, ins - k01(b.f, b.at("keypeek") + 16, 12) * 0.16);
  const line = Math.max(anyK(b, ["line", "align", "gapclear", "holesline", "level", "linesall", "lowbreak", "highbreak"], 16) * 0.75, 0) + 0.25 * bump(b, "lineflash", 18) + 0.2 * bump(b, "align", 12);
  const redK = Math.max(b.k("red", 10) * (1 - 0.4 * b.k("align", 10)), 0);
  const blocked = !all;
  return {
    f: b.f, ins, bitting, cuts, turn, master: start.master,
    line: Math.min(1, line + (b.has("lineflash") ? 0.4 * b.k("lineflash", 10) : 0)),
    drivers: 0.8 * anyK(b, ["drivers", "straddle", "upperhalf", "stay"]) * (1 - 0.6 * b.k("keypins", 10) * (b.has("drivers") && b.at("drivers") < b.at("keypins") ? 1 : 0)),
    keypins: 0.8 * anyK(b, ["keypins", "lowerhalf", "ride", "seatsweep", "tops", "longpin", "shortpin"]),
    springs: Math.max(bump(b, "springs", 24), 0.7 * bump(b, "squeeze", 30)),
    plugK: Math.max(0.7 * bump(b, "plug", 30), 0.5 * bump(b, "plugspin", 40), 0.5 * bump(b, "wiggle", 30)),
    housingK: Math.max(bump(b, "housing", 30), 0.6 * bump(b, "holes", 30)),
    split: 0.14 * Math.max(b.k("split", 14), b.k("splitall", 14)) * (1 - b.k("slidein", 20)) + 0.06 * bump(b, "breakpulse", 24),
    ticks: Math.max(b.k("breaks", 12), b.k("seatsweep", 20) * 0.6, bump(b, "breakpulse", 30)),
    hl: {}, blocked, redK,
  };
}

/** A question mark standing at `at`, rising in on `k`. */
export const Ask: React.FC<{ k: number; at: V3; s?: number }> = ({ k, at, s = 1 }) => (k <= 0.02 ? null : (
  <group position={[at[0], at[1] + 0.5 * k, at[2]]} scale={qs(k) * s}>
    <mesh material={glow(TECH.amber, 1)}><torusGeometry args={[0.35, 0.08, 8, 24, Math.PI * 1.3]} /></mesh>
    <mesh position={[0.05, -0.55, 0]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.14, 0.35, 0.1]} /></mesh>
    <mesh position={[0.05, -0.95, 0]} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
  </group>
));

/** A red ring closing round a point (upright, facing +z). */
export const RedRing: React.FC<{ k: number; at: V3; r?: number; color?: string }> = ({ k, at, r = 0.45, color = "#ff4a3d" }) => (k <= 0.02 ? null : (
  <mesh position={at} scale={qs(1.6 - 0.6 * k)} material={glow(color, q(0.9 * k))}><torusGeometry args={[r, 0.035, 8, 48]} /></mesh>
));

/** A ghost steel bar slid through plug and housing at chamber 2's place, showing what a top tumbler does. */
export const GhostBar: React.FC<{ k: number; x?: number }> = ({ k, x = chamberX(2) - 0.5 }) => (k <= 0.02 ? null : (
  <mesh position={[x, R, 0.5 - 0.3 * k]} material={glow("#ffb04a", q(0.45 * k))}><boxGeometry args={[0.22, 0.9 * k + 0.05, 0.22]} /></mesh>
));

/** A brass desk lamp on a heavy base, its head swinging by `swing` radians, a warm pool of light under it. */
export const DeskLamp: React.FC<Group & { swing?: number; on?: number }> = ({ swing = 0, on = 1, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0.08, 0]} material={mat("white", "#b08a3c")}><cylinderGeometry args={[0.7, 0.8, 0.16, 32]} /></mesh>
    <mesh position={[0, 1.6, 0]} material={mat("white", "#b08a3c")}><cylinderGeometry args={[0.06, 0.06, 3.1, 12]} /></mesh>
    <group position={[0, 3.1, 0]} rotation-z={-0.9 + swing}>
      <mesh position={[0.9, 0, 0]} rotation-z={Math.PI / 2} material={mat("white", "#b08a3c")}><cylinderGeometry args={[0.05, 0.05, 1.8, 12]} /></mesh>
      <group position={[1.8, 0, 0]} rotation-z={-0.8}>
        <mesh material={mat("glossy", "#1d3b2c")}><cylinderGeometry args={[0.25, 0.65, 0.7, 28, 1, true]} /></mesh>
        <mesh position={[0, -0.3, 0]} material={glow("#ffe2a8", q(on))}><sphereGeometry args={[0.2, 16, 12]} /></mesh>
        <pointLight position={[0, -0.6, 0]} intensity={q(on) * 9} distance={12} color="#ffd9a0" />
      </group>
    </group>
  </group>
);

/** A steel key ring with a few plain keys hanging from it. */
export const KeyRing: React.FC<Group & { f: number; jingle?: number; n?: number; lit?: number }> = ({ f, jingle = 0, n = 4, lit = 0, ...g }) => (
  <group {...g} rotation-z={jingle * 0.25 * Math.sin(f * 0.5)}>
    <mesh material={mat("white", "#cfd4dc")}><torusGeometry args={[0.5, 0.05, 10, 40]} /></mesh>
    {Array.from({ length: n }, (_, i) => {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.38 + jingle * 0.1 * Math.sin(f * 0.6 + i);
      return (
        <group key={i} position={[0.5 * Math.cos(a), 0.5 * Math.sin(a), 0.02 * i]} rotation-z={a + Math.PI / 2}>
          <mesh position={[0, -0.35, 0]} material={mat("white", i === 0 && lit > 0.02 ? "#ffcf6a" : i % 2 ? "#c9a24a" : "#c3c8d0", { emissive: i === 0 ? "#ffb340" : "#000000", emissiveIntensity: i === 0 ? q(lit) : 0 })}><BevelGeometry args={[0.45, 0.5, 0.08]} /></mesh>
          <mesh position={[0, -1.15, 0]} material={mat("white", i % 2 ? "#c9a24a" : "#c3c8d0")}><BevelGeometry args={[0.16, 1.2, 0.06]} /></mesh>
        </group>
      );
    })}
  </group>
);

/** A sweep of light along the row of chambers: a bright bead moving x from front to back over `k` 0..1. */
export const RowSweep: React.FC<{ k: number; y?: number }> = ({ k, y = R + 0.6 }) => (k <= 0.02 || k >= 0.98 ? null : (
  <mesh position={[-0.5 - 4.9 * k, y, 0.35]} material={glow(TECH.white, 0.9)}><sphereGeometry args={[0.12, 12, 8]} /></mesh>
));

export default Ask;
