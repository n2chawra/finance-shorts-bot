// acts: how this video's moments drive the watch. Each `do` named in a beat's moments starts on its word; the crown's
// turns, the spring's coil, the run clock, the explode, the chronograph's buttons and which part glows are worked out
// here from the beat's own list, in time order, so every place that shows the movement (the bench, the barrel, the
// train model, the escapement model, the chronograph desk, the test lab) moves it the same way.
// Small shared props too: a question mark, a turning arrow, a loupe, tweezers.
import React from "react";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { k01, q, qs, type BeatCtx } from "./kit";
import type { Part, WatchState } from "./watch";

type Group = React.JSX.IntrinsicElements["group"];

/** crown turns: the crown's angle target (radians, added to what came before) and the frames it takes */
const WIND: Record<string, [number, number]> = {
  wind: [Math.PI * 4, 40], windmore: [Math.PI * 4, 36], windfull: [Math.PI * 6, 50], turn: [Math.PI * 2, 24], nudge: [Math.PI, 18],
};
/** the run clock's speed after each word (1 normal, slowed for the escapement) */
const SPEED: Record<string, number> = { run: 1, slow: 0.35, crawl: 0.15, stop: 0, halt: 0, fast: 2.2, restart: 1 };
/** parts a moment lights (the `do` is the part's name) */
const PARTS: Part[] = ["crown", "crownWheel", "ratchet", "click", "barrel", "spring", "centre", "third", "fourth", "escape", "pallet", "balance", "hairspring", "column", "coupling", "heart", "hammer", "hands", "chronoHand", "jewels"];
const LOW: Record<string, Part> = Object.fromEntries(PARTS.map((p) => [p.toLowerCase(), p]));

export const bump = (b: BeatCtx, name: string, dur = 20) => {
  if (!b.has(name)) return 0;
  const u = (b.f - b.at(name)) / dur;
  return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u);
};
export const jolt = (b: BeatCtx, name: string, amp = 0.06, dur = 22) => {
  if (!b.has(name) || b.f < b.at(name)) return 0;
  const u = (b.f - b.at(name)) / dur;
  return u > 1 ? 0 : amp * Math.sin(u * Math.PI * 5) * (1 - u);
};
export const anyK = (b: BeatCtx, names: string[], dur = 14) => Math.max(0, ...names.map((n) => b.k(n, dur)));

type Ev = { d: string; t: number };
const events = (b: BeatCtx): Ev[] => (b.prm.moments ?? []).map((m) => ({ d: m.do, t: b.fr(m.at) })).sort((a, c) => a.t - c.t);

/** The beat's starting watch: `start` (from params.watch) gives what holds before the first move. */
export type Start = { coil?: number; explode?: number; running?: boolean; speed?: number; chrono?: "off" | "on" | "held"; caseK?: number };

export function watchState(b: BeatCtx, start0: Start = {}): WatchState & { speed: number; ticks: number } {
  const given = ((b.prm as { watch?: Start }).watch ?? {});
  const st = { ...start0, ...given };
  const ev = events(b);
  // the crown: each wind adds its turns, eased over its frames
  let wind = 0;
  for (const e of ev) if (e.d in WIND) { const [to, dur] = WIND[e.d]!; wind += to * (e.t <= 2 ? 1 : k01(b.f, e.t, dur)); }
  // the spring: wound by the crown (a full wind is about six turns), let down by "release" and as the watch runs
  let coil = (st.coil ?? 0.5) + wind / (Math.PI * 14);
  const rel = b.has("release") ? k01(b.f, b.at("release"), 40) : 0;
  coil = coil * (1 - rel) + 0.02 * rel;
  const unwind = b.has("unwind") ? k01(b.f, b.at("unwind"), 60) : 0;
  coil = coil * (1 - 0.85 * unwind);
  coil = Math.max(0, Math.min(1, coil));
  // the run clock: integrated speed from the start, changed on each speed word
  let speed = st.running === false ? 0 : st.speed ?? 1;
  let run = 0, last = 0;
  for (const e of ev) {
    if (!(e.d in SPEED)) continue;
    const t = Math.max(0, Math.min(b.f, e.t));
    run += (t - last) * speed;
    last = t;
    if (e.t <= b.f) speed = SPEED[e.d]!;
  }
  run += (b.f - last) * speed;
  // the explode and assemble
  let explode = st.explode ?? 0;
  for (const e of ev) {
    if (e.d === "explode") explode = explode + (1 - explode) * (e.t <= 2 ? 1 : k01(b.f, e.t, 36));
    if (e.d === "assemble") explode = explode * (1 - (e.t <= 2 ? 1 : k01(b.f, e.t, 36)));
    if (e.d === "lift") explode = explode + (0.45 - explode) * (e.t <= 2 ? 1 : k01(b.f, e.t, 30));
  }
  // the part that glows: from its word until the next part's word (then it fades over 12 frames)
  const hl: Partial<Record<Part, number>> = {};
  const lits = ev.filter((e) => e.d.toLowerCase() in LOW);
  lits.forEach((e, i) => {
    const p = LOW[e.d.toLowerCase()]!;
    const on = e.t <= 2 ? 1 : k01(b.f, e.t, 10);
    const next = lits[i + 1];
    const off = next ? k01(b.f, next.t, 12) : 0;
    hl[p] = Math.max(hl[p] ?? 0, q(on * (1 - off)));
  });
  // the chronograph: start couples it and runs the hand, stop uncouples (the hand holds), reset drops the hammer
  let hand = 0, col = 0, couple = st.chrono === "on" ? 1 : 0, hammer = 0, from = 0;
  const handSpeed = 0.035;
  for (const e of ev) {
    if (!["chronostart", "chronostop", "chronoreset"].includes(e.d) || e.t > b.f) continue;
    if (couple) hand += (e.t - from) * handSpeed;
    from = e.t;
    const u = k01(b.f, e.t, 8);
    if (e.d === "chronostart") { col += u; couple = 1; }
    if (e.d === "chronostop") { col += u; couple = 0; }
    if (e.d === "chronoreset") { col += u; hammer = 1 - k01(b.f, e.t + 22, 10); hand = hand * (1 - k01(b.f, e.t, 6)); }
  }
  if (couple) hand += (b.f - from) * handSpeed;
  if (st.chrono === "held") hand = Math.max(hand, 2.2);
  const lockFork = speed === 0 && b.has("lock");
  return {
    f: b.f, wind, coil, run: run * 1, amp: 1.2, period: 30, explode, hl, ghost: {},
    chrono: { hand, col, couple, hammer }, caseK: st.caseK ?? 0, clickUp: b.has("release") ? q(Math.min(1, rel * 3)) : 0, lockFork,
    speed, ticks: Math.floor(run / 15),
  };
}

// ------------------------------------------------------------------ small shared props
/** A glowing question mark that pops up and bobs. */
export const Ask: React.FC<{ k: number; at: V3; s?: number }> = ({ k, at, s = 1 }) => {
  if (k <= 0.02) return null;
  return (
    <group position={at} scale={qs(k) * s}>
      <mesh position={[0, 0.25, 0]} material={glow(TECH.amber, 0.95)}><torusGeometry args={[0.28, 0.07, 8, 24, Math.PI * 1.4]} /></mesh>
      <mesh position={[0.02, -0.12, 0]} material={glow(TECH.amber, 0.95)}><boxGeometry args={[0.12, 0.26, 0.08]} /></mesh>
      <mesh position={[0.02, -0.48, 0]} material={glow(TECH.amber, 0.95)}><sphereGeometry args={[0.08, 12, 8]} /></mesh>
    </group>
  );
};

/** A curved arrow round an axis (z), showing which way something turns; `k` draws it on. */
export const TurnArrow: React.FC<Group & { k: number; r?: number; color?: string; dir?: 1 | -1 }> = ({ k, r = 0.8, color = TECH.cyan, dir = 1, ...g }) => {
  if (k <= 0.02) return null;
  const arc = Math.PI * 1.3 * q(k);
  return (
    <group {...g} scale={[dir, 1, 1]}>
      <mesh material={glow(color, 0.9)}><torusGeometry args={[r, 0.035, 6, 40, Math.max(0.05, arc)]} /></mesh>
      <mesh position={[Math.cos(arc) * r, Math.sin(arc) * r, 0]} rotation-z={arc} material={glow(color, 0.95)}><coneGeometry args={[0.1, 0.24, 10]} /></mesh>
    </group>
  );
};

/** A watchmaker's loupe: a black tube with a glass lens. */
export const Loupe: React.FC<Group & { k?: number }> = ({ k = 0, ...g }) => (
  <group {...g}>
    <mesh rotation-x={Math.PI / 2} material={mat("blackPlastic")}><cylinderGeometry args={[0.55, 0.45, 0.7, 28, 1, true]} /></mesh>
    <mesh rotation-x={Math.PI / 2} position={[0, 0.36, 0]} material={mat("glass", "#cfeaff", { transparent: true, opacity: 0.35, emissive: "#9fd8ff", emissiveIntensity: q(0.3 * k) })}><cylinderGeometry args={[0.5, 0.5, 0.04, 28]} /></mesh>
  </group>
);

/** Fine steel tweezers. */
export const Tweezers: React.FC<Group & { open?: number }> = ({ open = 0.2, ...g }) => (
  <group {...g}>
    {[1, -1].map((s, i) => (
      <mesh key={i} position={[0, s * 0.06 * (1 + open), 0]} rotation-z={s * 0.05 * (1 + open)} material={mat("brushed", "#d6dae2")}><BevelGeometry args={[2.6, 0.07, 0.05]} /></mesh>
    ))}
  </group>
);

/** A thermometer-like gauge column: a glass tube and a coloured column `k` 0..1 high. */
export const Gauge: React.FC<Group & { k: number; color?: string; h?: number }> = ({ k, color = "#ff6a3d", h = 3, ...g }) => (
  <group {...g}>
    <mesh material={mat("glass", "#e8f4ff", { transparent: true, opacity: 0.3 })}><cylinderGeometry args={[0.16, 0.16, h, 16]} /></mesh>
    <mesh position={[0, -h / 2 + (h * qs(k)) / 2, 0]} scale={[1, qs(k), 1]} material={glow(color, 0.9)}><cylinderGeometry args={[0.09, 0.09, h, 12]} /></mesh>
    <mesh position={[0, -h / 2 - 0.15, 0]} material={glow(color, 0.9)}><sphereGeometry args={[0.24, 16, 12]} /></mesh>
  </group>
);

/** A soft glow-ring that opens round a point once (where something hits, locks or lets go). */
export const Ping: React.FC<{ f: number; start: number; at: V3; r?: number; color?: string; dur?: number }> = ({ f, start, at, r = 0.6, color = TECH.amber, dur = 20 }) => {
  if (f < start || f > start + dur) return null;
  const u = (f - start) / dur;
  return <mesh position={at} material={glow(color, q(0.9 * (1 - u)))}><torusGeometry args={[r * (0.5 + 0.8 * u), 0.025, 6, 40]} /></mesh>;
};

export default Ask;
