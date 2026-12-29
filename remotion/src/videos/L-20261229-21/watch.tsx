// watch: one hand-wound chronograph movement, opened from the back (after the layout every manual-wind calibre shares:
// a crown and stem, a crown wheel and ratchet wheel on the barrel, a click, the mainspring coiled in its barrel round an
// arbor, the going train (centre, third and fourth wheels), a club-tooth escape wheel, a pallet fork with two jewels, a
// balance wheel with its hairspring, and a chronograph's column wheel, coupling and heart-shaped reset cam). Everything
// is computed from one state: the crown's angle winds the ratchet and coils the spring; the run clock swings the balance,
// and every half swing the fork lets the escape wheel through half a tooth, and the train follows with fixed ratios
// (exaggerated so each wheel visibly turns; real ratios are far slower). Simplified, not to scale, no maker's marks.
// Axis: the movement lies in the x-y plane, its works facing +z (the dial faces -z); radius 3.
import React from "react";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { heartGeometry, spiralGeometry, wheelGeometry } from "../../three/WatchGeo";

type Group = React.JSX.IntrinsicElements["group"];

export const GOLD = "#d9b25a";
export const GILT = "#c79a3e";
export const STEELC = "#c8ccd4";
export const BLUE = "#3a5ec8";   // blued steel screws and hands
export const RUBY = "#e0294f";
export const PLATE = "#b9bdc6";
export const DIAL = "#16181d";

/** Where each part sits (x, y) and its radius. */
export const P = {
  plateR: 3,
  crown: [-3.55, 0.55] as [number, number],
  crownWheel: [-2.35, 1.15] as [number, number], crownWheelR: 0.42,
  barrel: [-1.05, 0.95] as [number, number], barrelR: 1.2, ratchetR: 1.0,
  click: [-0.05, 1.95] as [number, number],
  centre: [0.35, -0.1] as [number, number], centreR: 0.88,
  third: [-0.55, -1.45] as [number, number], thirdR: 0.68,
  fourth: [0.85, -1.75] as [number, number], fourthR: 0.6,
  escape: [1.85, -0.75] as [number, number], escapeR: 0.44,
  pallet: [2.05, 0.2] as [number, number],
  balance: [1.45, 1.45] as [number, number], balanceR: 0.9,
  column: [-1.9, -1.2] as [number, number],
  chrono: [0.35, -0.1] as [number, number],
};
/** z of each layer when assembled, and how far each lifts when the movement is exploded */
export const LAYER = { plate: 0, barrel: 0.35, train: 0.62, escape: 0.55, balance: 0.95, chrono: 1.15, dial: -0.25 };
export const LIFT = { barrel: 1.4, train: 2.6, escape: 3.6, balance: 4.8, chrono: 6.0, dial: -2.2 };

const xy = (a: [number, number], z: number): V3 => [a[0], a[1], z];

// ------------------------------------------------------------------ the state
export type WatchState = {
  f: number;
  /** crown angle (radians) turned so far */
  wind: number;
  /** how wound the mainspring is: 0 let down .. 1 fully wound */
  coil: number;
  /** run clock (frames of running, slowed); the balance swings and the train turns from it */
  run: number;
  /** balance swing amplitude, radians */
  amp?: number;
  /** frames per full balance swing */
  period?: number;
  /** 0 assembled .. 1 fully exploded */
  explode?: number;
  /** which parts glow, 0..1 */
  hl?: Partial<Record<Part, number>>;
  /** parts dimmed out (0 shown .. 1 hidden) */
  ghost?: Partial<Record<Part, number>>;
  /** chronograph: hand angle (radians), column wheel step, coupling engaged 0..1, hammer down 0..1 */
  chrono?: { hand: number; col: number; couple: number; hammer: number };
  /** the case, crystal and dial: 0 none .. 1 shown */
  caseK?: number;
  /** the click lifted off the ratchet (the spring lets down) */
  clickUp?: number;
  /** the fork held still (the escapement stopped) */
  lockFork?: boolean;
};
export type Part = "crown" | "crownWheel" | "ratchet" | "click" | "barrel" | "spring" | "centre" | "third" | "fourth" | "escape" | "pallet" | "balance" | "hairspring" | "column" | "coupling" | "heart" | "hammer" | "hands" | "chronoHand" | "jewels";

/** The escapement's motion from the run clock: balance angle, fork angle, escape wheel angle (radians). */
export function escapement(run: number, amp = 1.2, period = 30, lockFork = false) {
  const ph = run / period;
  const bal = amp * Math.sin(ph * Math.PI * 2);
  // the fork flicks across each time the balance passes its centre (twice a swing)
  const half = Math.floor(ph * 2 + 0.25);
  const within = ph * 2 + 0.25 - half;
  const flick = Math.min(1, within / 0.12);
  const side = (h: number) => (h % 2 === 0 ? 1 : -1);
  const fork = lockFork ? 0.16 : 0.16 * (side(half - 1) + (side(half) - side(half - 1)) * flick);
  // the escape wheel moves half a tooth (of 15) on each flick
  const tooth = (Math.PI * 2) / 15;
  const esc = -(half + flick) * tooth * 0.5 * (lockFork ? 0 : 1);
  return { bal, fork, esc, ticks: half };
}

/** The train's angles from the escape wheel's (exaggerated ratios so every wheel turns on screen). */
export function train(esc: number) {
  const fourth = -esc / 2.4;
  const third = -fourth / 2.2;
  const centre = -third / 2.0;
  const barrel = -centre / 2.0;
  return { fourth, third, centre, barrel, minute: centre, hour: centre / 12, seconds: fourth };
}

// ------------------------------------------------------------------ pieces
const lit = (base: ReturnType<typeof glow>, k: number | undefined, c: string = TECH.amber) => (k && k > 0.05 ? glow(c, Math.min(1, 0.55 + 0.45 * k)) : base);
const qz = (x: number) => Math.round(x * 20) / 20;

export const Jewel: React.FC<{ at: V3; r?: number; k?: number }> = ({ at, r = 0.07, k = 0 }) => (
  <group position={at}>
    <mesh material={mat("brushed", GOLD)} position={[0, 0, -0.01]}><cylinderGeometry args={[r * 1.8, r * 1.8, 0.04, 20]} /></mesh>
    <mesh rotation-x={Math.PI / 2} material={k > 0.05 ? glow(RUBY, 0.9) : mat("glass", RUBY, { transmission: 0.2, roughness: 0.1, emissive: RUBY, emissiveIntensity: 0.35 })}><cylinderGeometry args={[r, r, 0.05, 16]} /></mesh>
  </group>
);

/** A flat wheel lying in x-y, turning about z. */
export const Wheel: React.FC<Group & { n: number; r: number; depth?: number; angle?: number; color?: string; k?: number; holes?: number; kind?: "gear" | "club" | "ratchet"; pinion?: number; o?: number }> = ({ n, r, depth = 0.07, angle = 0, color = GOLD, k = 0, holes = 4, kind = "gear", pinion = 0.14, o = 1, ...g }) => {
  if (o <= 0.02) return null;
  const m = o < 0.98 ? mat("brushed", color, { transparent: true, opacity: qz(o) }) : lit(mat("brushed", color, { metalness: 0.9, roughness: 0.28 }), k);
  return (
    <group {...g}>
      <group rotation-z={angle}>
        <mesh geometry={wheelGeometry(n, r, depth, holes, kind)} material={m} castShadow />
        {/* arbor and pinion */}
        <mesh rotation-x={Math.PI / 2} material={mat("brushed", STEELC)}><cylinderGeometry args={[pinion, pinion, depth + 0.28, 12]} /></mesh>
        <mesh rotation-x={Math.PI / 2} position={[0, 0, -0.12]} material={mat("brushed", STEELC)}><cylinderGeometry args={[pinion * 1.25, pinion * 1.25, 0.08, 10]} /></mesh>
      </group>
    </group>
  );
};

/** The mainspring barrel: a toothed drum (open-faced so the spring shows), the spring coiled round its arbor. */
export const Barrel: React.FC<Group & { coil: number; angle: number; arbor: number; k?: number; kSpring?: number; open?: number; o?: number }> = ({ coil, angle, arbor, k = 0, kSpring = 0, open = 1, o = 1, ...g }) => {
  const R = P.barrelR;
  const springM = kSpring > 0.05 ? glow("#9fd8ff", Math.min(1, 0.5 + 0.5 * kSpring)) : mat("white", "#9aa4b5", { metalness: 0.85, roughness: 0.25 });
  return (
    <group {...g}>
      <group rotation-z={angle}>
        {/* the drum's floor and toothed rim */}
        <mesh position={[0, 0, -0.18]} material={mat("brushed", GILT)}><cylinderGeometry args={[R * 0.96, R * 0.96, 0.05, 48]} /></mesh>
        <mesh rotation-x={Math.PI / 2} position={[0, 0, -0.18]} material={mat("brushed", GILT)}><cylinderGeometry args={[R * 0.96, R * 0.96, 0.05, 48]} /></mesh>
        <Wheel n={84} r={R} depth={0.12} holes={0} color={GILT} k={k} position={[0, 0, -0.1]} pinion={0.01} />
        {/* the drum wall, cut away on the camera side when open */}
        <mesh rotation-x={Math.PI / 2} material={mat("brushed", GILT, { side: 2 })}>
          <cylinderGeometry args={[R * 0.93, R * 0.93, 0.34, 48, 1, true, 0, Math.PI * 2 * (1 - 0.55 * open)]} />
        </mesh>
        {/* the barrel's lid, lifted off when open */}
        {open < 0.98 && <mesh position={[0, 1.7 * open, 0.19 - 0.5 * open]} rotation-x={Math.PI / 2 - 0.9 * open} material={mat("brushed", GILT, { transparent: open > 0.02, opacity: qz(1 - open * 0.7) })}><cylinderGeometry args={[R * 0.93, R * 0.93, 0.04, 48]} /></mesh>}
      </group>
      {/* the spring: inner end hooked on the arbor (turned by the ratchet), outer end on the drum wall */}
      <group rotation-z={arbor}>
        <mesh geometry={spiralGeometry("main", 6.5, 0.24, R * 0.88, 0.022, coil < 0.5 ? 0.5 + (0.5 - coil) : 0.5 - (coil - 0.5) * 1, 0.09)} material={o < 0.98 ? mat("white", "#9aa4b5", { metalness: 0.85, roughness: 0.25, transparent: true, opacity: qz(o) }) : springM} />
        <mesh rotation-x={Math.PI / 2} material={mat("brushed", STEELC)}><cylinderGeometry args={[0.22, 0.22, 0.42, 20]} /></mesh>
      </group>
    </group>
  );
};

/** The crown and stem, along x at the movement's left edge; knurled, turning about x. */
export const Crown: React.FC<Group & { angle: number; k?: number; pull?: number }> = ({ angle, k = 0, pull = 0, ...g }) => (
  <group {...g}>
    <group position={[-pull * 0.25, 0, 0]} rotation-x={angle}>
      <mesh rotation-z={Math.PI / 2} position={[0.55, 0, 0]} material={mat("brushed", STEELC)}><cylinderGeometry args={[0.06, 0.06, 1.3, 10]} /></mesh>
      <mesh rotation-z={Math.PI / 2} material={lit(mat("brushed", STEELC, { metalness: 1, roughness: 0.25 }), k)}><cylinderGeometry args={[0.42, 0.42, 0.42, 28]} /></mesh>
      {Array.from({ length: 18 }, (_, i) => (
        <group key={`r${i}`} rotation-x={(i / 18) * Math.PI * 2}>
          <mesh position={[0, 0.43, 0]} material={mat("brushed", "#9aa1ad")}><boxGeometry args={[0.4, 0.05, 0.06]} /></mesh>
        </group>
      ))}
    </group>
  </group>
);

/** The click: a small steel pawl pressed by a spring into the ratchet's teeth. */
export const Click: React.FC<Group & { up?: number; tick?: number; k?: number }> = ({ up = 0, tick = 0, k = 0, ...g }) => (
  <group {...g}>
    <group rotation-z={-0.35 + 0.35 * up + 0.08 * tick}>
      <mesh position={[-0.28, 0, 0]} material={lit(mat("brushed", STEELC), k)}><BevelGeometry args={[0.6, 0.14, 0.08]} /></mesh>
      <mesh position={[-0.58, -0.06, 0]} rotation-z={0.6} material={lit(mat("brushed", STEELC), k)}><BevelGeometry args={[0.16, 0.12, 0.08]} /></mesh>
      <mesh rotation-x={Math.PI / 2} material={mat("brushed", BLUE)}><cylinderGeometry args={[0.07, 0.07, 0.12, 12]} /></mesh>
    </group>
  </group>
);

/** The pallet fork: a lever pivoting at its centre, two ruby pallets on the escape wheel's side and a forked end
 * at the balance's roller. `dir` points from the pivot to the escape wheel. */
export const Fork: React.FC<Group & { angle: number; k?: number; toward: number }> = ({ angle, k = 0, toward, ...g }) => (
  <group {...g}>
    <group rotation-z={toward + angle}>
      <mesh position={[0.05, 0, 0]} material={lit(mat("brushed", STEELC, { metalness: 1, roughness: 0.2 }), k)}><BevelGeometry args={[1.25, 0.12, 0.06]} /></mesh>
      {/* the anchor arms with their two jewels */}
      <mesh position={[0.45, 0.17, 0]} rotation-z={0.9} material={lit(mat("brushed", STEELC), k)}><BevelGeometry args={[0.42, 0.09, 0.06]} /></mesh>
      <mesh position={[0.45, -0.17, 0]} rotation-z={-0.9} material={lit(mat("brushed", STEELC), k)}><BevelGeometry args={[0.42, 0.09, 0.06]} /></mesh>
      <mesh position={[0.62, 0.33, 0]} material={k > 0.05 ? glow(RUBY, 0.95) : mat("glass", RUBY, { emissive: RUBY, emissiveIntensity: 0.4 })}><boxGeometry args={[0.08, 0.16, 0.08]} /></mesh>
      <mesh position={[0.62, -0.33, 0]} material={k > 0.05 ? glow(RUBY, 0.95) : mat("glass", RUBY, { emissive: RUBY, emissiveIntensity: 0.4 })}><boxGeometry args={[0.08, 0.16, 0.08]} /></mesh>
      {/* the fork's horns at the far end */}
      <mesh position={[-0.6, 0.08, 0]} material={lit(mat("brushed", STEELC), k)}><BevelGeometry args={[0.22, 0.05, 0.06]} /></mesh>
      <mesh position={[-0.6, -0.08, 0]} material={lit(mat("brushed", STEELC), k)}><BevelGeometry args={[0.22, 0.05, 0.06]} /></mesh>
      <mesh rotation-x={Math.PI / 2} material={mat("brushed", STEELC)}><cylinderGeometry args={[0.05, 0.05, 0.3, 10]} /></mesh>
    </group>
  </group>
);

/** The balance wheel with its timing screws, roller and impulse jewel, and the hairspring under it. */
export const Balance: React.FC<Group & { angle: number; k?: number; kSpring?: number; amp?: number }> = ({ angle, k = 0, kSpring = 0, amp = 1.2, ...g }) => {
  const R = P.balanceR;
  const m = lit(mat("brushed", GOLD, { metalness: 1, roughness: 0.22 }), k);
  // the hairspring breathes: its outer turns open and close with the swing
  const breath = Math.round((0.5 + 0.35 * (angle / Math.max(0.1, amp))) * 12) / 12;
  return (
    <group {...g}>
      <group rotation-z={angle}>
        <mesh material={m} castShadow><torusGeometry args={[R, 0.07, 10, 64]} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} rotation-z={(i / 3) * Math.PI * 2} material={m}><boxGeometry args={[0.06, R * 2, 0.05]} /></mesh>)}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <mesh key={i} position={[Math.cos(a) * (R + 0.08), Math.sin(a) * (R + 0.08), 0]} rotation-z={a - Math.PI / 2} material={mat("brushed", i % 3 ? GOLD : BLUE)}><cylinderGeometry args={[0.045, 0.045, 0.12, 8]} /></mesh>;
        })}
        {/* roller with the impulse jewel */}
        <mesh rotation-x={Math.PI / 2} position={[0, 0, -0.12]} material={mat("brushed", STEELC)}><cylinderGeometry args={[0.16, 0.16, 0.05, 20]} /></mesh>
        <mesh position={[0.14, -0.1, -0.12]} material={glow(RUBY, 0.85)}><boxGeometry args={[0.05, 0.05, 0.08]} /></mesh>
        <mesh rotation-x={Math.PI / 2} material={mat("brushed", STEELC)}><cylinderGeometry args={[0.05, 0.05, 0.5, 10]} /></mesh>
      </group>
      <group position={[0, 0, -0.07]} rotation-z={angle * 0.35}>
        <mesh geometry={spiralGeometry("hair", 11, 0.1, R * 0.58, 0.008, breath)} material={kSpring > 0.05 ? glow("#8fd0ff", Math.min(1, 0.55 + 0.45 * kSpring)) : mat("white", BLUE, { metalness: 0.8, roughness: 0.3 })} />
      </group>
    </group>
  );
};

/** The column wheel: a castle of six columns that turns one step per push of the button. */
export const ColumnWheel: React.FC<Group & { step: number; k?: number }> = ({ step, k = 0, ...g }) => (
  <group {...g}>
    <group rotation-z={step * (Math.PI / 3)}>
      <Wheel n={18} r={0.42} depth={0.06} holes={0} kind="ratchet" color={STEELC} k={k} pinion={0.06} />
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0.14]} material={lit(mat("brushed", STEELC, { metalness: 1, roughness: 0.2 }), k)}><BevelGeometry args={[0.12, 0.12, 0.22]} /></mesh>;
      })}
      <mesh position={[0, 0, 0.27]} rotation-x={Math.PI / 2} material={mat("brushed", BLUE)}><cylinderGeometry args={[0.1, 0.1, 0.05, 16]} /></mesh>
    </group>
  </group>
);

/** The movement's bottom plate: a disc with a perlage pattern of circles and the jewel settings. */
export const Plate: React.FC<{ o?: number; k?: number }> = ({ o = 1, k = 0 }) => (
  <group>
    <mesh rotation-x={Math.PI / 2} position={[0, 0, -0.1]} material={k > 0.05 ? glow("#6c7890", 0.6) : mat("brushed", PLATE, { metalness: 0.85, roughness: 0.4, transparent: o < 0.98, opacity: qz(o) })} receiveShadow>
      <cylinderGeometry args={[P.plateR, P.plateR, 0.2, 96]} />
    </mesh>
    {o > 0.5 && Array.from({ length: 70 }, (_, i) => {
      const a = i * 2.39996, rr = 0.35 * Math.sqrt(i + 0.5);
      if (rr > 2.85) return null;
      return <mesh key={i} position={[Math.cos(a) * rr, Math.sin(a) * rr, 0.004]} material={mat("brushed", "#a9aeb8")}><ringGeometry args={[0.1, 0.16, 20]} /></mesh>;
    })}
  </group>
);

/** The dial side: a black chronograph dial with three small dials, baton markers and hands; its own crystal. */
export const Dial: React.FC<Group & { minute: number; hour: number; seconds: number; chrono: number; k?: number; kChrono?: number }> = ({ minute, hour, seconds, chrono, k = 0, kChrono = 0, ...g }) => {
  const hand = (len: number, w: number, a: number, c: string, z: number, mk = 0) => (
    <group rotation-z={-a} position={[0, 0, z]}>
      <mesh position={[0, len / 2 - 0.12, 0]} material={mk > 0.05 ? glow(TECH.amber, Math.min(1, 0.6 + 0.4 * mk)) : mat("white", c, { roughness: 0.3, metalness: 0.6 })}><BevelGeometry args={[w, len, 0.03]} /></mesh>
    </group>
  );
  return (
    <group {...g}>
      <mesh rotation-x={Math.PI / 2} material={mat("white", DIAL, { roughness: 0.55, metalness: 0.1 })}><cylinderGeometry args={[2.9, 2.9, 0.06, 96]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <mesh key={i} position={[Math.sin(a) * 2.45, Math.cos(a) * 2.45, 0.04]} rotation-z={-a} material={mat("white", "#eef1f6", { emissive: "#cfe6d8", emissiveIntensity: 0.25 })}><boxGeometry args={[0.1, 0.42, 0.02]} /></mesh>;
      })}
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i / 60) * Math.PI * 2;
        return <mesh key={`t${i}`} position={[Math.sin(a) * 2.78, Math.cos(a) * 2.78, 0.04]} rotation-z={-a} material={mat("white", "#c9ced8")}><boxGeometry args={[0.025, 0.14, 0.01]} /></mesh>;
      })}
      {[[-1.25, 0], [1.25, 0], [0, -1.25]].map(([x, y], i) => (
        <group key={`s${i}`} position={[x!, y!, 0.04]}>
          <mesh material={mat("white", "#0c0d10")}><circleGeometry args={[0.62, 40]} /></mesh>
          <mesh material={mat("white", "#9aa1ad")}><ringGeometry args={[0.58, 0.62, 40]} /></mesh>
          {i === 0 && hand(0.55, 0.05, seconds, "#e8ecf3", 0.02, k)}
        </group>
      ))}
      {hand(1.9, 0.16, hour, "#e8ecf3", 0.06, k)}
      {hand(2.55, 0.11, minute, "#e8ecf3", 0.08, k)}
      {hand(2.75, 0.04, chrono, "#f2f4f8", 0.1, kChrono)}
      <mesh position={[0, 0, 0.12]} rotation-x={Math.PI / 2} material={mat("brushed", STEELC)}><cylinderGeometry args={[0.1, 0.1, 0.06, 16]} /></mesh>
    </group>
  );
};

/** The case: a steel ring with lugs, the two chronograph pushers beside the crown, a domed crystal. */
export const Case: React.FC<Group & { k?: number; push?: [number, number]; glass?: number }> = ({ k = 0, push = [0, 0], glass = 1, ...g }) => (
  <group {...g}>
    <mesh material={lit(mat("brushed", STEELC, { metalness: 1, roughness: 0.25 }), k, TECH.cyan)}><torusGeometry args={[3.2, 0.32, 16, 96]} /></mesh>
    {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy], i) => (
      <mesh key={i} position={[sx! * 1.7, sy! * 3.25, 0]} rotation-z={sx! * sy! * 0.25} material={mat("brushed", STEELC)}><BevelGeometry args={[0.6, 1.1, 0.5]} /></mesh>
    ))}
    {[0.55, -0.55].map((y, i) => (
      <group key={`p${i}`} rotation-z={(i ? -1 : 1) * 0.55}>
        <mesh position={[3.7 - 0.22 * push[i]!, 0, 0]} rotation-z={Math.PI / 2} material={lit(mat("brushed", STEELC), push[i]! > 0.3 ? push[i] : 0)}><cylinderGeometry args={[0.18, 0.18, 0.5, 20]} /></mesh>
      </group>
    ))}
    {glass > 0.02 && <mesh position={[0, 0, 0.35]} scale={[1, 1, 0.12]} material={mat("glass", "#dff2ff", { transparent: true, opacity: qz(0.18 * glass), roughness: 0.02 })}><sphereGeometry args={[3.0, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>}
  </group>
);

/** The whole movement from one state. */
export const Movement: React.FC<Group & { s: WatchState; dial?: boolean; chronoParts?: boolean; plate?: boolean }> = ({ s, dial = false, chronoParts = true, plate = true, ...g }) => {
  const e = s.explode ?? 0;
  const hl = s.hl ?? {}, gh = s.ghost ?? {};
  const { bal, fork, esc } = escapement(s.run, s.amp ?? 1.2, s.period ?? 30, s.lockFork);
  const tr = train(esc);
  const arbor = -s.wind * 0.22;
  const crownWheel = s.wind * 0.6;
  const ticks = Math.floor((-arbor) / ((Math.PI * 2) / 40));
  const tick = ((-arbor) / ((Math.PI * 2) / 40)) % 1;
  const o = (p: Part) => 1 - (gh[p] ?? 0);
  const z = (layer: keyof typeof LIFT) => LAYER[layer] + LIFT[layer] * e;
  const ch = s.chrono ?? { hand: 0, col: 0, couple: 0, hammer: 0 };
  return (
    <group {...g}>
      {plate && <Plate o={1 - 0.6 * e} />}
      <Crown angle={s.wind} k={hl.crown} position={xy(P.crown, 0.25)} />
      {o("crownWheel") > 0.05 && <Wheel n={24} r={P.crownWheelR} angle={crownWheel} k={hl.crownWheel} kind="ratchet" holes={0} color={STEELC} position={xy(P.crownWheel, z("barrel") + 0.24)} o={o("crownWheel")} />}
      <Barrel coil={s.coil} angle={tr.barrel} arbor={arbor} k={hl.barrel} kSpring={hl.spring} open={1} position={xy(P.barrel, z("barrel"))} o={o("spring")} />
      {o("ratchet") > 0.05 && <Wheel n={40} r={P.ratchetR} angle={arbor} k={hl.ratchet} kind="ratchet" holes={5} color={STEELC} position={xy(P.barrel, z("barrel") + 0.32)} o={o("ratchet") * (1 - 0.0)} />}
      {o("click") > 0.05 && <Click up={s.clickUp ?? 0} tick={ticks % 2 ? tick : 0} k={hl.click} position={xy(P.click, z("barrel") + 0.33)} />}
      <Wheel n={80} r={P.centreR} angle={tr.centre} k={hl.centre} position={xy(P.centre, z("train") + 0.1)} o={o("centre")} />
      <Wheel n={75} r={P.thirdR} angle={tr.third} k={hl.third} position={xy(P.third, z("train"))} o={o("third")} />
      <Wheel n={70} r={P.fourthR} angle={tr.fourth} k={hl.fourth} position={xy(P.fourth, z("train") + 0.12)} o={o("fourth")} />
      <Wheel n={15} r={P.escapeR} angle={esc} k={hl.escape} kind="club" holes={3} color={STEELC} position={xy(P.escape, z("escape"))} o={o("escape")} />
      {o("pallet") > 0.05 && <Fork angle={fork} k={hl.pallet} toward={Math.atan2(P.escape[1] - P.pallet[1], P.escape[0] - P.pallet[0])} position={xy(P.pallet, z("escape") + 0.05)} />}
      {o("balance") > 0.05 && <Balance angle={bal} k={hl.balance} kSpring={hl.hairspring} amp={s.amp ?? 1.2} position={xy(P.balance, z("balance"))} />}
      {/* jewels at the pivots */}
      {[P.centre, P.third, P.fourth, P.escape, P.pallet, P.balance].map((a, i) => <Jewel key={i} at={xy(a, -0.0 + 0.012)} k={hl.jewels} />)}
      {chronoParts && (
        <group>
          {o("column") > 0.05 && <ColumnWheel step={ch.col} k={hl.column} position={xy(P.column, z("chrono"))} />}
          {/* the coupling lever from the column wheel to the chronograph wheel over the centre */}
          {o("coupling") > 0.05 && (
            <group position={xy(P.column, z("chrono") + 0.2)} rotation-z={Math.atan2(P.chrono[1] - P.column[1], P.chrono[0] - P.column[0]) - 0.12 * (1 - ch.couple)}>
              <mesh position={[1.1, 0, 0]} material={lit(mat("brushed", STEELC), hl.coupling)}><BevelGeometry args={[1.9, 0.12, 0.06]} /></mesh>
              <mesh position={[2.05, 0, 0]} material={lit(mat("brushed", GOLD), hl.coupling)}><cylinderGeometry args={[0.1, 0.1, 0.12, 12]} /></mesh>
            </group>
          )}
          {o("heart") > 0.05 && (
            <group position={xy(P.chrono, z("chrono") + 0.25)}>
              <Wheel n={90} r={0.95} depth={0.05} angle={-ch.hand} k={hl.chronoHand} color={GILT} holes={6} pinion={0.05} />
              <mesh rotation-z={-ch.hand} position={[0, 0, 0.07]} geometry={heartGeometry(0.34, 0.07)} material={lit(mat("brushed", STEELC, { metalness: 1, roughness: 0.2 }), hl.heart)} />
            </group>
          )}
          {o("hammer") > 0.05 && (
            <group position={[P.chrono[0] - 1.25, P.chrono[1] - 0.7, z("chrono") + 0.32]} rotation-z={0.55 - 0.42 * ch.hammer}>
              <mesh position={[0.6, 0, 0]} material={lit(mat("brushed", STEELC), hl.hammer)}><BevelGeometry args={[1.3, 0.16, 0.07]} /></mesh>
              <mesh position={[1.25, 0.02, 0]} material={lit(mat("brushed", BLUE), hl.hammer)}><BevelGeometry args={[0.18, 0.3, 0.07]} /></mesh>
            </group>
          )}
        </group>
      )}
      {dial && <Dial minute={tr.minute} hour={tr.hour} seconds={tr.seconds} chrono={ch.hand} k={hl.hands} kChrono={hl.chronoHand} position={[0, 0, z("dial") - 0.1]} rotation-y={Math.PI} />}
      {(s.caseK ?? 0) > 0.02 && <group scale={qz(0.9 + 0.1 * (s.caseK ?? 0))}><Case k={0} glass={0} position={[0, 0, 0.2]} /></group>}
    </group>
  );
};

/** The finished watch seen from the dial side, in its case, on its strap: the hero object. */
export const Watch: React.FC<Group & { s: WatchState; push?: [number, number]; strap?: boolean; glass?: number }> = ({ s, push = [0, 0], strap = true, glass = 1, ...g }) => {
  const { esc } = escapement(s.run, s.amp ?? 1.2, s.period ?? 30, s.lockFork);
  const tr = train(esc);
  const ch = s.chrono ?? { hand: 0, col: 0, couple: 0, hammer: 0 };
  return (
    <group {...g}>
      <Dial minute={tr.minute} hour={tr.hour} seconds={tr.seconds} chrono={ch.hand} k={s.hl?.hands} kChrono={s.hl?.chronoHand} position={[0, 0, 0.05]} />
      <Case k={s.hl?.crown ? 0 : 0} push={push} glass={glass} position={[0, 0, 0]} />
      {/* the crown at 3 o'clock, between the pushers */}
      <Crown angle={-s.wind} k={s.hl?.crown} position={[3.95, 0, 0]} rotation-z={Math.PI} />
      <mesh position={[0, 0, -0.32]} rotation-x={Math.PI / 2} material={mat("brushed", STEELC)}><cylinderGeometry args={[3.05, 3.05, 0.3, 64]} /></mesh>
      {strap && [1, -1].map((sy, i) => (
        <mesh key={i} position={[0, sy * 5.0, -0.15]} material={mat("rubber", "#20242c")}><BevelGeometry args={[2.3, 3.0, 0.22]} /></mesh>
      ))}
    </group>
  );
};

export const at3 = xy;

export default Movement;
