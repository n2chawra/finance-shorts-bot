/**
 * The home kit's people who act (owner, 2026-12-29: "one tiny person standing still" → a person who runs in, skids,
 * kneels at the valve, carries the bucket). Built on the cast's `Char` (cast.tsx): its head, face, hair and torso,
 * leaned from the hips; the legs (two bones with a knee) and the arms are drawn here, so a pose can bend.
 *
 *   <Actor x={420} y={1500} s={150} pose="run" t={m.t} />                         // stride from t
 *   <Actor x={600} y={1500} s={150} pose="kneel" p={m.lerp([a, b], [0, 1])} t={m.t} hold="wrench" />
 *   const [hx, hy] = actorHand({ x: 600, y: 1500, s: 150, pose: "kneel", p: 1, t: 0 });   // put the valve there
 *
 * Exports
 *   POSES / Pose     "stand" | "walk" | "run" | "skid" | "kneel" | "crouch" | "reach" | "carry" | "bail"
 *   Actor            { x, y, s, pose, p?, t, dir?, face?, look?, skin?, top?, pants?, hair?, hairColor?, outfit?,
 *                      hold?, water?, beam?, shadow? }
 *                    (x, y) the feet line, `s` px per body unit (about 2.8 units tall, as Char). The figure faces
 *                    right; `dir` -1 mirrors it about x. `p` 0..1: walk, run, carry = the stride phase (left out:
 *                    it runs from `t`); reach, kneel, crouch = how far the arm has gone; skid = 0 running → 1
 *                    stopped; bail = 0 scooping → 1 tipping out. `t` story frames (breathing, slosh, blinks).
 *                    `hold`: "bucket" (`water` 0..1 in it) | "wrench" | "flashlight" (`beam` 0..1 its cone) | "mug"
 *                    | "towel" | "none"; carry and bail hold a bucket unless told otherwise. `outfit` tee, shirt or
 *                    suit (a kurta or dress is cut at the hips). `shadow` false drops the contact shadow.
 *   ActorBeam        the same props: only the flashlight's cone, to draw again after a `Grade` so it stays bright.
 *   actorHand(props) → [x, y] of the reaching (front) hand in scene coordinates.
 *   actorHead(props) → [x, y] of the head's centre in scene coordinates (a light on the face, a look target).
 *   leg(hip, foot, bendForward?, len?) → { knee, foot }: the two-bone solver (bones of `len` px each).
 */
import React, { useId } from "react";
import { Char } from "../cast";
import type { CharProps, FaceKind, Hair } from "../cast";
import { Ball, INK, Limb, shade } from "../kit";
import { ContactShadow } from "./light";

export const POSES = ["stand", "walk", "run", "skid", "kneel", "crouch", "reach", "carry", "bail"] as const;
export type Pose = (typeof POSES)[number];
export type Hold = "bucket" | "wrench" | "flashlight" | "mug" | "towel" | "none";
type V = [number, number];

export interface ActorProps {
  x: number; y: number; s: number;
  pose: Pose;
  p?: number;
  t: number;
  dir?: 1 | -1;
  face?: FaceKind;
  look?: [number, number];
  skin?: string; top?: string; pants?: string;
  hair?: Hair; hairColor?: string;
  outfit?: CharProps["outfit"];
  hold?: Hold;
  /** 0..1 water in the bucket */
  water?: number;
  /** 0..1 the flashlight's cone */
  beam?: number;
  shadow?: boolean;
}

// ------------------------------------------------------------------ the rig: every pose is these numbers (body units)

/** hips (hx, hy above the feet line), lean of the upper body (degrees, + forward), half the hip width; each ankle
 * (x forward, y up), its shoe's pitch and which way the toe points; each arm as [upper, fore] angles in the scene:
 * 0 hangs down, 90 points forward, 180 up, negative backward. `a`/`f` = the near (front) leg and arm, `b` = the far. */
interface Rig {
  hx: number; hy: number; lean: number; spread: number;
  ax: number; ay: number; ap: number; at: number;
  bx: number; by: number; bp: number; bt: number;
  f1: number; f2: number; b1: number; b2: number;
}

const TAU = Math.PI * 2;
const rad = (d: number) => (d * Math.PI) / 180;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (k: number) => { const q = c01(k); return q * q * (3 - 2 * q); };
const wrap = (v: number) => ((v % 1) + 1) % 1;

/** One foot of a stride: on the ground it slides back, in the air it lifts and swings forward. */
const step = (ph: number, reach: number, lift: number, kick: number) => {
  const sn = Math.sin(ph * TAU), cs = Math.cos(ph * TAU), up = Math.max(0, sn);
  return { x: -reach * cs, y: 0.1 + lift * up * (1 + kick * cs), pitch: up * (28 * cs + 34 * kick) };
};

const phaseOf = (a: ActorProps): number =>
  a.p ?? (a.pose === "run" ? wrap(a.t / 14) : a.pose === "walk" ? wrap(a.t / 26) : a.pose === "carry" ? wrap(a.t / 30) : a.pose === "stand" || a.pose === "bail" ? 0 : 1);

function rigOf(pose: Pose, p: number, t: number): Rig {
  const br = Math.sin(t / 20) * 0.006;
  switch (pose) {
    case "walk": {
      const a = step(p, 0.24, 0.1, 0), b = step(p + 0.5, 0.24, 0.1, 0), sw = 22 * Math.cos(p * TAU);
      return { hx: 0, hy: 0.985 - 0.02 * Math.cos(p * TAU * 2), lean: 4, spread: 0.04, ax: a.x + 0.03, ay: a.y, ap: a.pitch, at: 1, bx: b.x - 0.03, by: b.y, bp: b.pitch, bt: 1, f1: sw, f2: sw + 14, b1: -sw, b2: -sw + 14 };
    }
    case "run": {
      const a = step(p, 0.42, 0.3, 0.5), b = step(p + 0.5, 0.42, 0.3, 0.5), sw = 42 * Math.cos(p * TAU);
      return { hx: 0, hy: 0.95 + 0.03 * Math.cos(p * TAU * 2), lean: 12, spread: 0.03, ax: a.x + 0.04, ay: a.y, ap: a.pitch, at: 1, bx: b.x, by: b.y, bp: b.pitch, bt: 1, f1: sw, f2: sw + 85, b1: -sw, b2: -sw + 85 };
    }
    case "carry": {
      const a = step(p, 0.2, 0.08, 0), b = step(p + 0.5, 0.2, 0.08, 0), sw = Math.cos(p * TAU);
      return { hx: 0, hy: 0.975 - 0.015 * Math.cos(p * TAU * 2), lean: -5, spread: 0.04, ax: a.x + 0.03, ay: a.y, ap: a.pitch, at: 1, bx: b.x - 0.03, by: b.y, bp: b.pitch, bt: 1, f1: 5 + 2 * sw, f2: 3 + 2 * sw, b1: -34 - 6 * sw, b2: -58 - 6 * sw };
    }
    case "skid": {
      const run = rigOf("run", 0.58, t);
      const shake = Math.sin(t * 1.9) * 0.008 * Math.sin(Math.PI * c01(p));
      const brake: Rig = { hx: -0.05 + shake, hy: 0.84, lean: -14, spread: 0.05, ax: 0.52, ay: 0.12, ap: -28, at: 1, bx: -0.2, by: 0.1, bp: 0, bt: 1, f1: 134, f2: 214, b1: -72, b2: -38 };
      const k = ease(p);
      const out = { ...run };
      (Object.keys(run) as (keyof Rig)[]).forEach((key) => { out[key] = lerp(run[key], brake[key], k); });
      return out;
    }
    case "kneel": {
      const k = ease(p), turn = Math.sin(t / 4) * 3 * k;
      return { hx: 0, hy: 0.52 + br, lean: 28, spread: 0.03, ax: 0.38, ay: 0.1, ap: 0, at: 1, bx: -0.56, by: 0.12, bp: 80, bt: -1, f1: lerp(25, 65, k), f2: lerp(50, 85, k) + turn, b1: 15, b2: 42 };
    }
    case "crouch": {
      const k = ease(p);
      return { hx: 0, hy: 0.56 + br, lean: 22, spread: 0.04, ax: 0.2, ay: 0.1, ap: 0, at: 1, bx: -0.14, by: 0.13, bp: 18, bt: 1, f1: lerp(30, 62, k), f2: lerp(60, 88, k), b1: 18, b2: 48 };
    }
    case "reach": {
      const w = lerp(40, 125, c01(p));
      return { hx: 0, hy: 1.0 + br, lean: 5, spread: 0.06, ax: 0.16, ay: 0.1, ap: 0, at: 1, bx: -0.14, by: 0.1, bp: 0, bt: 1, f1: w, f2: w + 8, b1: -12, b2: -4 };
    }
    case "bail": {
      const k = ease(p), f1 = lerp(35, 80, k), f2 = lerp(45, 105, k);
      return { hx: -0.1, hy: 0.9, lean: lerp(48, 30, k), spread: 0.08, ax: 0.2, ay: 0.1, ap: 0, at: 1, bx: -0.2, by: 0.1, bp: 0, bt: 1, f1, f2, b1: f1 + 16, b2: f2 + 12 };
    }
    default:
      return { hx: 0, hy: 1.02 + br, lean: 0, spread: 0.1, ax: 0.12, ay: 0.1, ap: 0, at: 1, bx: -0.12, by: 0.1, bp: 0, bt: -1, f1: 10, f2: 6, b1: -10, b2: -6 };
  }
}

/** Two bones of `len` px from `hip` to `foot`: where the knee is. `bendForward` puts the knee toward +x (the way the
 * figure faces before it is mirrored). A foot out of reach is pulled in along the same line. */
export function leg(hip: V, foot: V, bendForward = true, len = 60): { knee: V; foot: V } {
  let dx = foot[0] - hip[0], dy = foot[1] - hip[1], d = Math.hypot(dx, dy) || 1e-6;
  const max = len * 2 * 0.999;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  const h = Math.sqrt(Math.max(0, len * len - (d * d) / 4));
  let px = -dy / d, py = dx / d;
  if (Math.abs(px) < 1e-4 ? py > 0 : px * (bendForward ? 1 : -1) < 0) { px = -px; py = -py; }
  return { knee: [hip[0] + dx / 2 + px * h, hip[1] + dy / 2 + py * h], foot: [hip[0] + dx, hip[1] + dy] };
}

/** Every joint of the figure in scene pixels, before the mirror. */
function solve(a: ActorProps) {
  const { x, y, s, pose, t } = a;
  const p = phaseOf(a), r = rigOf(pose, p, t);
  const U = (ux: number, uy: number): V => [x + ux * s, y - uy * s];
  const H = U(r.hx, r.hy);
  const cs = Math.cos(rad(r.lean)), sn = Math.sin(rad(r.lean));
  /** a point of the leaning upper body: units from the hips, y down */
  const up = (dx: number, dy: number): V => [H[0] + (dx * cs - dy * sn) * s, H[1] + (dx * sn + dy * cs) * s];
  const arm = (side: 1 | -1, w1: number, w2: number) => {
    const sh = up(0.2 * side, -0.64);
    const e: V = [sh[0] + Math.sin(rad(w1)) * 0.4 * s, sh[1] + Math.cos(rad(w1)) * 0.4 * s];
    const h: V = [e[0] + Math.sin(rad(w2)) * 0.38 * s, e[1] + Math.cos(rad(w2)) * 0.38 * s];
    return { sh, e, h };
  };
  return {
    r, p, H,
    F: arm(1, r.f1, r.f2), B: arm(-1, r.b1, r.b2),
    legA: leg(U(r.hx + r.spread, r.hy), U(r.ax, r.ay), true, 0.46 * s),
    legB: leg(U(r.hx - r.spread, r.hy), U(r.bx, r.by), true, 0.46 * s),
    head: up(0, -1.28),
  };
}

const flip = (a: ActorProps, pt: V): V => [a.x + (a.dir ?? 1) * (pt[0] - a.x), pt[1]];

/** The reaching (front) hand in scene coordinates: put the valve, the handle or the switch exactly there. */
export function actorHand(a: ActorProps): V { return flip(a, solve(a).F.h); }
/** The head's centre in scene coordinates. */
export function actorHead(a: ActorProps): V { return flip(a, solve(a).head); }

const holdOf = (a: ActorProps): Hold => a.hold ?? (a.pose === "carry" || a.pose === "bail" ? "bucket" : "none");

// ------------------------------------------------------------------ what the hand holds

const METAL = "#aab4c0", WATER = "#5fb7ea", PAIL = "#e9edf2";

const Bucket: React.FC<{ h: V; s: number; sw: number; water: number; t: number; tip: number; floor: number; id: string }> = ({ h, s, sw, water, t, tip, floor, id }) => {
  const [hx, hy] = h;
  const top = 0.2 * s, bot = 0.14 * s, ry = hy + 0.16 * s, ht = 0.4 * s;
  const body = `${hx - top},${ry} ${hx + top},${ry} ${hx + bot},${ry + ht} ${hx - bot},${ry + ht}`;
  const w = c01(water), lvl = ry + ht * (1 - w * 0.88), sl = Math.sin(t / 4) * 0.035 * s * (w > 0 ? 1 : 0);
  const pour = w > 0.02 ? c01((tip - 55) / 30) : 0;
  const lip: V = [hx + top * Math.cos(rad(tip)) - (ry - hy) * Math.sin(rad(tip)), hy + top * Math.sin(rad(tip)) + (ry - hy) * Math.cos(rad(tip))];
  return (
    <g>
      {pour > 0 ? (
        <g fill="none" strokeLinecap="round">
          <path d={`M ${lip[0]} ${lip[1]} Q ${lip[0] + 0.16 * s} ${lip[1] + 0.05 * s} ${lip[0] + 0.2 * s} ${floor}`} stroke={INK} strokeWidth={0.08 * s * pour + sw * 2} />
          <path d={`M ${lip[0]} ${lip[1]} Q ${lip[0] + 0.16 * s} ${lip[1] + 0.05 * s} ${lip[0] + 0.2 * s} ${floor}`} stroke={WATER} strokeWidth={0.08 * s * pour} />
          <path d={`M ${lip[0] + 0.02 * s} ${lip[1]} Q ${lip[0] + 0.15 * s} ${lip[1] + 0.07 * s} ${lip[0] + 0.185 * s} ${floor}`} stroke="#d6f0ff" strokeWidth={0.02 * s * pour} strokeDasharray={`${0.12 * s} ${0.09 * s}`} strokeDashoffset={-t * 0.05 * s} />
        </g>
      ) : null}
      <g transform={`rotate(${tip} ${hx} ${hy})`}>
        <defs><clipPath id={`${id}-bk`}><polygon points={body} /></clipPath></defs>
        <path d={`M ${hx - top} ${ry} Q ${hx} ${hy - 0.16 * s} ${hx + top} ${ry}`} fill="none" stroke={INK} strokeWidth={sw * 1.5} strokeLinecap="round" />
        <polygon points={body} fill={shade(PAIL, -0.3)} />
        <g clipPath={`url(#${id}-bk)`}>
          {w > 0.01 ? <polygon points={`${hx - top},${lvl - sl} ${hx},${lvl + sl * 0.4} ${hx + top},${lvl + sl} ${hx + top},${ry + ht} ${hx - top},${ry + ht}`} fill={WATER} /> : null}
          {w > 0.01 ? <line x1={hx - top} y1={lvl - sl} x2={hx + top} y2={lvl + sl} stroke="#d6f0ff" strokeWidth={sw} /> : null}
          <polygon points={body} fill={PAIL} opacity={0.42} />
          <rect x={hx + top * 0.45} y={ry} width={top} height={ht} fill={INK} opacity={0.16} />
          <rect x={hx - top * 0.72} y={ry + ht * 0.12} width={top * 0.16} height={ht * 0.6} rx={top * 0.08} fill="#ffffff" opacity={0.5} />
        </g>
        <polygon points={body} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <rect x={hx - top - sw} y={ry - 0.025 * s} width={(top + sw) * 2} height={0.05 * s} rx={0.025 * s} fill={PAIL} stroke={INK} strokeWidth={sw} />
      </g>
    </g>
  );
};

const beamPts = (h: V, s: number, rot: number): { tip: V; pts: V[] } => {
  const cs = Math.cos(rad(rot)), sn = Math.sin(rad(rot));
  const at = (u: number, v: number): V => [h[0] + (u * cs - v * sn) * s, h[1] + (u * sn + v * cs) * s];
  return { tip: at(0.3, 0), pts: [at(0.3, -0.07), at(4.6, -1.25), at(4.6, 1.25), at(0.3, 0.07)] };
};

const Cone: React.FC<{ h: V; s: number; rot: number; o: number; id: string }> = ({ h, s, rot, o, id }) => {
  if (o <= 0.002) return null;
  const b = beamPts(h, s, rot), far: V = [(b.pts[1]![0] + b.pts[2]![0]) / 2, (b.pts[1]![1] + b.pts[2]![1]) / 2];
  return (
    <g style={{ mixBlendMode: "screen" }} opacity={Math.min(1, o) * 0.75} data-probe="skip">
      <defs>
        <linearGradient id={`${id}-cg`} gradientUnits="userSpaceOnUse" x1={b.tip[0]} y1={b.tip[1]} x2={far[0]} y2={far[1]}>
          <stop offset="0" stopColor="#fff2c2" stopOpacity="1" /><stop offset="0.5" stopColor="#ffe9a8" stopOpacity="0.5" /><stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-cb`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={Math.max(2, s * 0.05)} /></filter>
      </defs>
      <polygon points={b.pts.map((q) => q.join(",")).join(" ")} fill={`url(#${id}-cg)`} filter={`url(#${id}-cb)`} />
    </g>
  );
};

const Held: React.FC<{ kind: Hold; h: V; s: number; sw: number; rot: number; a: ActorProps; tip: number; id: string }> = ({ kind, h, s, sw, rot, a, tip, id }) => {
  const [hx, hy] = h;
  if (kind === "bucket") return <Bucket h={h} s={s} sw={sw} water={a.water ?? 0} t={a.t} tip={tip} floor={a.y} id={id} />;
  if (kind === "flashlight") {
    return (
      <g>
        <g transform={`rotate(${rot} ${hx} ${hy})`}>
          <rect x={hx - 0.1 * s} y={hy - 0.045 * s} width={0.3 * s} height={0.09 * s} rx={0.02 * s} fill="#3b4256" stroke={INK} strokeWidth={sw} />
          <polygon points={`${hx + 0.18 * s},${hy - 0.045 * s} ${hx + 0.3 * s},${hy - 0.085 * s} ${hx + 0.3 * s},${hy + 0.085 * s} ${hx + 0.18 * s},${hy + 0.045 * s}`} fill="#596178" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          <rect x={hx + 0.285 * s} y={hy - 0.075 * s} width={0.03 * s} height={0.15 * s} rx={0.012 * s} fill={(a.beam ?? 0) > 0.02 ? "#fff2c2" : "#c9d3e0"} stroke={INK} strokeWidth={sw * 0.7} />
        </g>
        <Cone h={h} s={s} rot={rot} o={a.beam ?? 0} id={id} />
      </g>
    );
  }
  if (kind === "wrench") {
    const jx = hx + 0.34 * s, r = 0.065 * s, a0 = rad(38), a1 = rad(322);
    const jaw = `M ${jx + r * Math.cos(a0)} ${hy + r * Math.sin(a0)} A ${r} ${r} 0 1 1 ${jx + r * Math.cos(a1)} ${hy + r * Math.sin(a1)}`;
    return (
      <g transform={`rotate(${rot} ${hx} ${hy})`}>
        <Limb a={[hx - 0.1 * s, hy]} b={[jx - r, hy]} w={0.05 * s} color={METAL} sw={sw} />
        <path d={jaw} fill="none" stroke={INK} strokeWidth={0.055 * s + sw * 2} />
        <path d={jaw} fill="none" stroke={METAL} strokeWidth={0.055 * s} />
      </g>
    );
  }
  if (kind === "mug") {
    const st = (dx: number, ph: number) => {
      const x0 = hx + dx * s, y0 = hy - 0.14 * s, wv = Math.sin(a.t / 9 + ph) * 0.03 * s;
      return <path d={`M ${x0} ${y0} q ${wv} ${-0.07 * s} 0 ${-0.14 * s} q ${-wv} ${-0.07 * s} 0 ${-0.14 * s}`} fill="none" stroke="#ffffff" strokeWidth={sw} strokeLinecap="round" opacity={0.45} />;
    };
    return (
      <g>
        {st(-0.03, 0)}{st(0.035, 2)}
        <circle cx={hx - 0.085 * s} cy={hy - 0.02 * s} r={0.045 * s} fill="none" stroke={INK} strokeWidth={sw * 2.4} />
        <circle cx={hx - 0.085 * s} cy={hy - 0.02 * s} r={0.045 * s} fill="none" stroke="#f1ece2" strokeWidth={sw * 0.9} />
        <rect x={hx - 0.075 * s} y={hy - 0.11 * s} width={0.15 * s} height={0.17 * s} rx={0.025 * s} fill="#f1ece2" stroke={INK} strokeWidth={sw} />
        <rect x={hx + 0.03 * s} y={hy - 0.1 * s} width={0.035 * s} height={0.15 * s} fill={INK} opacity={0.14} />
      </g>
    );
  }
  if (kind === "towel") {
    const sway = Math.sin(a.t / 9) * 0.025 * s;
    const d = `M ${hx - 0.1 * s} ${hy - 0.03 * s} L ${hx + 0.1 * s} ${hy - 0.03 * s} L ${hx + 0.13 * s + sway} ${hy + 0.5 * s} Q ${hx + 0.05 * s + sway} ${hy + 0.46 * s} ${hx + sway} ${hy + 0.5 * s} Q ${hx - 0.05 * s + sway} ${hy + 0.54 * s} ${hx - 0.11 * s + sway} ${hy + 0.48 * s} Z`;
    return (
      <g>
        <path d={d} fill="#ece6da" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <line x1={hx - 0.1 * s + sway * 0.8} y1={hy + 0.38 * s} x2={hx + 0.12 * s + sway * 0.8} y2={hy + 0.39 * s} stroke="#d96a5b" strokeWidth={sw * 1.4} />
      </g>
    );
  }
  return null;
};

// ------------------------------------------------------------------ the figure

const LegDraw: React.FC<{ j: { knee: V; foot: V }; hip: V; s: number; sw: number; color: string; pitch: number; toe: number }> = ({ j, hip, s, sw, color, pitch, toe }) => {
  const line = `${hip.join(",")} ${j.knee.join(",")} ${j.foot.join(",")}`;
  return (
    <g>
      <polyline points={line} fill="none" stroke={INK} strokeWidth={0.12 * s + sw * 2} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={line} fill="none" stroke={color} strokeWidth={0.12 * s} strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`rotate(${pitch} ${j.foot[0]} ${j.foot[1]})`}>
        <ellipse cx={j.foot[0] + toe * 0.04 * s} cy={j.foot[1] + 0.05 * s} rx={0.13 * s} ry={0.07 * s} fill={INK} stroke={INK} strokeWidth={sw} />
      </g>
    </g>
  );
};

/** The forearm's direction as an SVG rotation (0 = pointing right). */
const aim = (w2: number) => 90 - w2;

/** Only the flashlight's cone of an `Actor` with the same props: draw it after the `Grade`, so the beam stays bright. */
export const ActorBeam: React.FC<ActorProps> = (a) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (holdOf(a) !== "flashlight" || (a.beam ?? 0) <= 0.002) return null;
  const g = solve(a);
  return (
    <g transform={a.dir === -1 ? `translate(${2 * a.x} 0) scale(-1 1)` : undefined}>
      <Cone h={g.F.h} s={a.s} rot={aim(g.r.f2)} o={a.beam ?? 0} id={`ab${id}`} />
    </g>
  );
};

export const Actor: React.FC<ActorProps> = (a) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const {
    x, y, s, pose, t, dir = 1, skin = "#c98652", top = "#5d7fb8", pants = "#39456b", hair = "side", hairColor = "#2f2836",
    outfit = "shirt", shadow = true,
  } = a;
  const g = solve(a), r = g.r;
  const sw = Math.max(3, s * 0.022);
  const id = `act${uid}`;
  const face: FaceKind = a.face ?? (pose === "skid" ? "shock" : pose === "run" ? "worried" : "neutral");
  const look: [number, number] = a.look ? [a.look[0] * dir, a.look[1]] : pose === "kneel" || pose === "crouch" || pose === "bail" ? [0.8, 0.7] : [0.8, 0.1];
  const sleeve = outfit === "tee" ? skin : top;
  const hold = holdOf(a);
  const cx = g.H[0], cy = g.H[1] + 1.02 * s;
  const hw = 0.22 * s + sw / 2 + 0.5;
  const tip = pose === "bail" ? lerp(-12, 112, ease(g.p)) : pose === "carry" ? Math.sin(g.p * TAU) * 5 : pose === "run" || pose === "walk" ? Math.sin(g.p * TAU) * 8 : 0;
  const armDraw = (j: { sh: V; e: V; h: V }, hand = true) => (
    <g>
      <Limb a={j.sh} b={j.e} w={0.11 * s} color={top} sw={sw} />
      <Limb a={j.e} b={j.h} w={0.09 * s} color={sleeve} sw={sw} />
      {hand ? <Ball x={j.h[0]} y={j.h[1]} r={0.07 * s} fill={skin} sw={sw} /> : null}
    </g>
  );
  const dust = pose === "skid" ? Math.sin(Math.PI * c01(g.p)) : 0;
  const sx = x + ((r.ax + r.bx) * 0.3 + r.hx * 0.4) * s;
  return (
    <g transform={dir === -1 ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
      <defs>
        {/* Char's head and torso only: its straight legs and its arms (held out sideways) are cut away */}
        <clipPath id={id}>
          <rect x={cx - 3 * s} y={cy - 4.4 * s} width={6 * s} height={2.6 * s} />
          <rect x={cx - hw} y={cy - 1.81 * s} width={hw * 2} height={0.85 * s + sw / 2 + 0.5} />
        </clipPath>
      </defs>
      {shadow ? <ContactShadow x={sx} y={y + 0.02 * s} rx={(0.36 + Math.abs(r.ax - r.bx) * 0.5) * s} o={0.3} /> : null}
      <LegDraw j={g.legB} hip={[g.H[0] - r.spread * s, g.H[1]]} s={s} sw={sw} color={shade(pants, -0.16)} pitch={r.bp} toe={r.bt} />
      <LegDraw j={g.legA} hip={[g.H[0] + r.spread * s, g.H[1]]} s={s} sw={sw} color={pants} pitch={r.ap} toe={r.at} />
      {dust > 0.05 ? [0, 1, 2].map((i) => (
        <circle key={i} cx={g.legA.foot[0] + (0.2 + i * 0.16) * s} cy={y - (0.04 + i * 0.07 * dust) * s} r={(0.07 + i * 0.03) * s * dust} fill="#e4ddcf" stroke={INK} strokeWidth={sw * 0.6} opacity={0.75 * dust} />
      )) : null}
      <g transform={`rotate(${r.lean} ${g.H[0]} ${g.H[1]})`}>
        <g clipPath={`url(#${id})`}>
          <Char x={cx} y={cy} s={s} skin={skin} top={top} pants={pants} hair={hair} hairColor={hairColor} outfit={outfit}
            face={face} look={look} tilt={-r.lean * 0.55} armL={[90, 90]} armR={[90, 90]} blink={wrap(t / 97) < 0.04} sweat={pose === "skid" && g.p > 0.5} />
        </g>
      </g>
      {armDraw(g.B)}
      {armDraw(g.F, false)}
      <Held kind={hold} h={g.F.h} s={s} sw={sw} rot={aim(r.f2)} a={a} tip={tip} id={id} />
      <Ball x={g.F.h[0]} y={g.F.h[1]} r={0.07 * s} fill={skin} sw={sw} />
    </g>
  );
};
