// The house kit (How Your House Works, 2026-12-26, first used by v-20261226-91): an ordinary American house cut open
// like a dollhouse, and the plumbing that runs through it. Every piece is a pure function of its props and `t`
// (story frames); figures never live here, the beat passes them in from params.fig.
//
//   Pipe        a pipe along a polyline, ink casing, the water inside filled from `k0` to `k` along its length, dashes
//               flowing while `flow` > 0
//   ToiletCut   a gravity toilet sliced in half (side view): tank, flapper, handle, bowl, the S-shaped trapway behind
//               the bowl that climbs to a crest and falls to the floor outlet; water levels and the siphon from props
//   HouseCut    a two-story house cut open: roof, attic, floors with joists, stud walls, rooms with their things,
//               foundation; `houseGeo` gives the points pipes are run between
//   Soil        the ground in section: layers, stones, a grass edge, an optional water table rising in it
//   StreetCut   the street in front of the house in section: road, curb, manhole cover
//   Clarifier   a treatment plant's round settling tank seen from above at an angle, its arm sweeping round
//   Bubbles, SoundRings   small life for air in water and a gurgle
import React from "react";
import { Ball, Block, Glow, INK, Limb, STROKE, rng, shade } from "./kit";
import { Tuft } from "./nature";

export const WATER = "#3fa9f5";
export const WATER_DEEP = "#1f7fd1";
export const PORCELAIN = "#f4f6fa";

type Pt = [number, number];
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** A dasharray (for a path with pathLength 1) that draws only the given [start, end] stretches. */
export function segDash(segs: [number, number][]): string {
  const s = segs.map(([a, b]) => [clamp01(a), clamp01(b)] as [number, number]).filter(([a, b]) => b > a).sort((p, q) => p[0] - q[0]);
  if (!s.length) return "0 2";
  const out: number[] = [0, s[0]![0]];
  s.forEach(([a, b], i) => {
    out.push(b - a);
    const next = s[i + 1];
    out.push(next ? Math.max(0, next[0] - b) : 2);
  });
  return out.map((v) => v.toFixed(4)).join(" ");
}

/** Dashes moving along [k0, k] of a path (water running): `phase` grows with time. */
const flowSegs = (k0: number, k: number, phase: number, dash = 0.035, gap = 0.05): [number, number][] => {
  const out: [number, number][] = [];
  const step = dash + gap;
  const start = k0 - (((phase % step) + step) % step);
  for (let a = start; a < k; a += step) out.push([Math.max(a, k0), Math.min(a + dash, k)]);
  return out;
};

/** A rounded polyline as a path. */
export function polyPath(points: Pt[], round = 0): string {
  if (points.length < 2) return "";
  if (!round) return "M" + points.map((p) => p.join(",")).join(" L");
  let d = `M${points[0]![0]},${points[0]![1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1]!, [x, y] = points[i]!, [nx, ny] = points[i + 1]!;
    const l1 = Math.hypot(x - px, y - py), l2 = Math.hypot(nx - x, ny - y);
    const r = Math.min(round, l1 / 2, l2 / 2);
    const a: Pt = [x + ((px - x) / l1) * r, y + ((py - y) / l1) * r];
    const b: Pt = [x + ((nx - x) / l2) * r, y + ((ny - y) / l2) * r];
    d += ` L${a[0]},${a[1]} Q${x},${y} ${b[0]},${b[1]}`;
  }
  const last = points[points.length - 1]!;
  return d + ` L${last[0]},${last[1]}`;
}

/**
 * A pipe along `points`: an ink casing, the pipe wall in `color`, the water inside from `k0` to `k` (0..1 of the
 * length), with light dashes flowing along the water while `flow` (speed) > 0. `glow` lights the water.
 *   <Pipe points={[[100, 900], [600, 940]]} w={46} k={m.lerp([a, a + 30], [0, 1])} flow={1} t={m.t} />
 */
export const Pipe: React.FC<{
  points: Pt[]; w?: number; k?: number; k0?: number; color?: string; water?: string; flow?: number; t?: number; round?: number;
  glow?: number; empty?: string; opacity?: number;
}> = ({ points, w = 40, k = 0, k0 = 0, color = "#d9dde3", water = WATER, flow = 0, t = 0, round = 40, glow = 0, empty = "#4b5466", opacity = 1 }) => {
  const d = polyPath(points, round);
  const inner = w * 0.62;
  return (
    <g opacity={opacity}>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + STROKE * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={empty} strokeWidth={inner} strokeLinecap="butt" strokeLinejoin="round" />
      {glow > 0 && k > k0 ? <path d={d} pathLength={1} fill="none" stroke={water} strokeWidth={inner * 2.2} strokeDasharray={segDash([[k0, k]])} opacity={0.25 * glow} strokeLinecap="round" /> : null}
      {k > k0 ? <path d={d} pathLength={1} fill="none" stroke={water} strokeWidth={inner} strokeDasharray={segDash([[k0, k]])} strokeLinecap="butt" strokeLinejoin="round" /> : null}
      {flow > 0 && k > k0 ? (
        <path d={d} pathLength={1} fill="none" stroke="#ffffff" strokeWidth={inner * 0.28} opacity={0.75} strokeLinecap="round"
          strokeDasharray={segDash(flowSegs(k0, k, (t / 30) * 0.25 * flow))} />
      ) : null}
      {/* the shine along the pipe wall */}
      <path d={d} fill="none" stroke="#ffffff" strokeWidth={w * 0.1} opacity={0.35} transform={`translate(0 ${-w * 0.36})`} strokeLinecap="round" />
    </g>
  );
};

/** Rising air bubbles inside an area (x, y, w, h), `k` 0..1 how many, drifting up with `t`. */
export const Bubbles: React.FC<{ x: number; y: number; w: number; h: number; k: number; t: number; seed?: string; r?: number }> = ({ x, y, w, h, k, t, seed = "bub", r = 12 }) => {
  if (k <= 0) return null;
  const R = rng(seed);
  const n = Math.round(14 * clamp01(k));
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const bx = x + R() * w, sp = 0.6 + R() * 1.2, ph = R();
        const cyc = ((t * sp) / 60 + ph) % 1;
        const by = y + h - cyc * h;
        const rr = r * (0.5 + R() * 0.8) * (0.6 + 0.4 * cyc);
        return <circle key={i} cx={bx + Math.sin(t / 9 + i) * 6} cy={by} r={rr} fill="#ffffff" opacity={0.85 * (1 - cyc * 0.6)} stroke={INK} strokeWidth={2.5} />;
      })}
    </g>
  );
};

/** Sound rings (a gurgle, a knock): `p` 0..1 runs three arcs out from (x, y). */
export const SoundRings: React.FC<{ x: number; y: number; r?: number; p: number; color?: string }> = ({ x, y, r = 60, p, color = "#ffffff" }) => {
  if (p <= 0 || p >= 1.6) return null;
  return (
    <g data-probe="skip">
      {[0, 0.25, 0.5].map((d, i) => {
        const q = clamp01((p - d) / 0.9);
        if (q <= 0 || q >= 1) return null;
        const rr = r * (0.6 + 2.2 * q);
        return <path key={i} d={`M${x - rr},${y} A${rr},${rr} 0 0 1 ${x + rr},${y}`} fill="none" stroke={color} strokeWidth={10 * (1 - q) + 2} opacity={1 - q} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ the toilet

/** The toilet's geometry (side view, the tank at the back on the left, the bowl facing right), in px from its
 * origin (x, y) = the floor under the bowl, s px per unit. The trapway runs from the bowl's sump back and up to the
 * crest, then down to the floor outlet. */
export function toiletGeo(x: number, y: number, s: number) {
  const P = (ux: number, uy: number): Pt => [x + ux * s, y - uy * s];
  return {
    P,
    trap: [P(0.15, 0.62), P(-0.15, 0.5), P(-0.42, 0.72), P(-0.52, 1.12), P(-0.72, 1.12), P(-0.82, 0.8), P(-0.82, -0.05)] as Pt[],
    crest: P(-0.6, 1.16),
    sump: P(0.12, 0.62),
    bowl: P(0.35, 1.0),
    tank: P(-0.95, 2.45),
    flap: P(-0.95, 1.98),
    handle: P(-0.3, 2.78),
    outlet: P(-0.82, -0.05),
    /** where along the trap path the crest is (0..1) */
    crestK: 0.56,
  };
}

/**
 * A gravity toilet sliced in half. `tank` 0..1 its water level, `flap` 0..1 how open the flapper is (`handle` 0..1
 * how far the handle is pushed), `bowl` 0..1 the bowl's water (0.55 is the level at rest), `trap` 0..1 how far the
 * water reaches along the trapway from the sump and `trapFrom` where it starts (a column breaking away), `flow` its
 * running speed, `rim` 0..1 water jetting from the rim, `air` 0..1 bubbles in the trap, `glowBend` 0..1 lights the bend.
 */
export const ToiletCut: React.FC<{
  x: number; y: number; s: number; t: number; tank?: number; flap?: number; handle?: number; bowl?: number; trap?: number;
  trapFrom?: number; flow?: number; rim?: number; air?: number; glowBend?: number; water?: string;
  /** the outside handle turns down when pushed, as a real front handle does (default: it turns up) */
  handleDown?: boolean;
}> = ({ x, y, s, t, tank = 1, flap = 0, handle = 0, bowl = 0.55, trap = 0.5, trapFrom = 0, flow = 0, rim = 0, air = 0, glowBend = 0, water = WATER, handleDown = false }) => {
  const g = toiletGeo(x, y, s);
  const P = g.P;
  const cav = "#6f7b90";
  const body = `M${P(-1.05, 0).join(",")} L${P(-0.95, 0.9).join(",")} Q${P(-1.05, 1.5).join(",")} ${P(-0.55, 1.58).join(",")} L${P(1.15, 1.58).join(",")}
    Q${P(1.25, 1.5).join(",")} ${P(1.1, 1.2).join(",")} Q${P(0.85, 0.55).join(",")} ${P(0.45, 0.4).join(",")} L${P(0.5, 0).join(",")} Z`;
  // the bowl's inside: a basin from the rim down to the sump
  const basin = `M${P(-0.3, 1.5).join(",")} L${P(1.05, 1.5).join(",")} Q${P(0.95, 0.75).join(",")} ${P(0.3, 0.56).join(",")} L${P(0.05, 0.52).join(",")} Q${P(-0.2, 0.9).join(",")} ${P(-0.3, 1.5).join(",")} Z`;
  const lvl = 0.52 + clamp01(bowl) * 0.82; // bowl water surface height in units
  const bowlClip = `tcb-${Math.round(x)}-${Math.round(y)}`;
  const trapD = polyPath(g.trap, s * 0.18);
  const tw = s * 0.26;
  const tankTop = 2.98, tankBot = 1.96;
  const tl = tankBot + 0.04 + (tankTop - 0.12 - tankBot) * clamp01(tank);
  const wob = Math.sin(t / 7) * s * 0.012;
  const hAng = (handleDown ? 28 : -28) * clamp01(handle);
  return (
    <g>
      {/* the floor outlet flange */}
      <Block x={P(-1.0, 0.02)[0]} y={y - 6} w={s * 0.36} h={s * 0.14} fill="#9aa3b2" shadow="bottom" sw={4} />
      {/* porcelain body */}
      <path d={body} fill={PORCELAIN} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <path d={`M${P(0.5, 0.02).join(",")} L${P(0.45, 0.4).join(",")} Q${P(0.85, 0.55).join(",")} ${P(1.1, 1.2).join(",")}`} fill="none" stroke={shade(PORCELAIN, -0.14)} strokeWidth={s * 0.08} opacity={0.7} />
      {/* the basin cut open */}
      <path d={basin} fill={cav} stroke={INK} strokeWidth={4} />
      <defs><clipPath id={bowlClip}><path d={basin} /></clipPath></defs>
      <g clipPath={`url(#${bowlClip})`}>
        <rect x={P(-0.4, lvl)[0]} y={P(0, lvl)[1] + wob} width={s * 1.6} height={s * 1.2} fill={water} />
        <rect x={P(-0.4, lvl)[0]} y={P(0, lvl)[1] + wob} width={s * 1.6} height={s * 0.05} fill="#ffffff" opacity={0.55} />
      </g>
      {/* the trapway: an S-shaped channel behind the bowl */}
      {glowBend > 0 ? <path d={trapD} fill="none" stroke="#fff6a8" strokeWidth={tw * 2.2} opacity={0.35 * glowBend} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={trapD} fill="none" stroke={INK} strokeWidth={tw + 8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={trapD} fill="none" stroke={cav} strokeWidth={tw} strokeLinecap="round" strokeLinejoin="round" />
      {trap > trapFrom ? <path d={trapD} pathLength={1} fill="none" stroke={water} strokeWidth={tw * 0.98} strokeDasharray={segDash([[trapFrom, trap]])} strokeLinejoin="round" /> : null}
      {flow > 0 && trap > trapFrom ? <path d={trapD} pathLength={1} fill="none" stroke="#ffffff" strokeWidth={tw * 0.2} opacity={0.8} strokeLinecap="round" strokeDasharray={segDash(flowSegs(trapFrom, trap, (t / 30) * 0.3 * flow))} /> : null}
      {air > 0 ? <Bubbles x={P(-0.75, 0.6)[0]} y={P(0, 1.25)[1]} w={s * 0.55} h={s * 0.7} k={air} t={t} seed={`tair${Math.round(x)}`} r={s * 0.04} /> : null}
      {/* the rim and its jets */}
      <Block x={P(-0.35, 1.68)[0]} y={P(0, 1.68)[1]} w={s * 1.55} h={s * 0.12} fill="#e9edf3" r={s * 0.05} shadow="bottom" sw={4} />
      {rim > 0 ? Array.from({ length: 5 }, (_, i) => {
        const jx = P(-0.15 + i * 0.27, 1.5)[0];
        const len = s * (0.25 + 0.35 * rim) * (1 + 0.2 * Math.sin(t / 3 + i));
        return <Limb key={i} a={[jx, P(0, 1.5)[1]]} b={[jx + (i - 2) * 6, P(0, 1.5)[1] + len]} w={s * 0.05} color={water} sw={3} />;
      }) : null}
      {/* tank */}
      <Block x={P(-1.65, tankTop)[0]} y={P(0, tankTop)[1]} w={s * 1.4} h={s * (tankTop - tankBot + 0.08)} fill={PORCELAIN} r={s * 0.06} shadow="right" />
      <rect x={P(-1.57, tankTop - 0.08)[0]} y={P(0, tankTop - 0.08)[1]} width={s * 1.24} height={s * (tankTop - tankBot - 0.1)} fill={cav} stroke={INK} strokeWidth={4} />
      <rect x={P(-1.57, tl)[0]} y={P(0, tl)[1] + wob * 0.6} width={s * 1.24} height={Math.max(0, s * (tl - tankBot - 0.02))} fill={water} />
      <rect x={P(-1.57, tl)[0]} y={P(0, tl)[1] + wob * 0.6} width={s * 1.24} height={s * 0.04} fill="#ffffff" opacity={0.5} />
      {/* the overflow tube and the fill valve */}
      <Limb a={P(-0.65, 2.0)} b={P(-0.65, 2.75)} w={s * 0.07} color="#e0e4ea" sw={3} />
      <Limb a={P(-1.42, 2.0)} b={P(-1.42, 2.6)} w={s * 0.09} color="#8d97a8" sw={3} />
      <Ball x={P(-1.42, 2.6)[0]} y={P(0, 2.6)[1]} r={s * 0.08} fill="#8d97a8" sw={3} />
      {/* the hole into the bowl and the rubber flapper on a hinge */}
      <rect x={P(-1.1, 1.99)[0]} y={P(0, 1.99)[1]} width={s * 0.3} height={s * 0.12} fill={INK} />
      <g transform={`rotate(${-62 * clamp01(flap)} ${P(-1.12, 2.02)[0]} ${P(0, 2.02)[1]})`}>
        <rect x={P(-1.14, 2.08)[0]} y={P(0, 2.08)[1]} width={s * 0.38} height={s * 0.08} rx={s * 0.03} fill="#c8352b" stroke={INK} strokeWidth={4} />
      </g>
      {/* the chain from the flapper to the lever arm, the lever on the handle */}
      {(() => {
        const piv = P(-0.42, 2.78);
        const tip = P(-0.95 , 2.78 + 0.32 * clamp01(handle));
        const fl: Pt = [P(-1.0, 2.1)[0] + 0.15 * s * clamp01(flap), P(0, 2.1 + 0.25 * clamp01(flap))[1]];
        return (
          <g>
            <line x1={tip[0]} y1={tip[1]} x2={fl[0]} y2={fl[1]} stroke="#b8bec9" strokeWidth={4} strokeDasharray="6 5" />
            <Limb a={piv} b={tip} w={s * 0.06} color="#a7afbd" sw={3} />
          </g>
        );
      })()}
      <g transform={`rotate(${hAng} ${P(-0.28, 2.78)[0]} ${P(0, 2.78)[1]})`}>
        <Limb a={P(-0.28, 2.78)} b={P(-0.02, 2.78)} w={s * 0.08} color="#c9ced8" sw={4} />
      </g>
      {/* lid and seat */}
      <Block x={P(-0.4, 1.8)[0]} y={P(0, 1.8)[1]} w={s * 1.5} h={s * 0.1} fill="#ffffff" r={s * 0.04} shadow="bottom" sw={4} />
    </g>
  );
};

// ------------------------------------------------------------------ the house

/** Points of a two-story house cut open: (x, y) is its left foundation corner on the ground line, `w` its width. */
export function houseGeo(x: number, y: number, w: number) {
  const H = w * 0.34;
  const f1 = y, f2 = y - H, ceil2 = y - 2 * H, peak = ceil2 - w * 0.36;
  const stackX = x + w * 0.42;
  const roofAt = (px: number) => ceil2 - w * 0.36 * (1 - Math.abs((2 * (px - x)) / w - 1));
  return {
    H, f1, f2, ceil2, peak, stackX,
    /** the upstairs toilet's floor point */
    toilet: [x + w * 0.2, f2] as Pt,
    /** the drain under the upstairs floor, sloping down to the stack */
    drain: [[x + w * 0.2, f2 + 14], [x + w * 0.2, f2 + 46], [stackX, f2 + 78]] as Pt[],
    /** the main stack down to the building drain under the slab and out under the lawn */
    stack: [[stackX, f2 + 78], [stackX, y + 70], [x + w + w * 0.15, y + 110]] as Pt[],
    /** the vent: the stack up through the attic and out of the roof */
    vent: [[stackX, f2 + 78], [stackX, roofAt(stackX) - 70]] as Pt[],
    roofAt,
    w, x, y,
  };
}

/**
 * A two-story American house cut open like a dollhouse: pitched roof with shingles and an attic, siding cut to show
 * the stud walls, a floor with joists between the stories, the slab and footing below. Upstairs a bathroom (a small
 * toilet, tub and sink) and a bedroom; downstairs a kitchen and a living room. `light` 0..1 dims it (night), `hideToilet`
 * leaves the toilet out (a beat draws its own), `siding` its colour.
 */
export const HouseCut: React.FC<{ x: number; y: number; w: number; t: number; siding?: string; roof?: string; light?: number; hideToilet?: boolean; floorOpen?: number }> = ({
  x, y, w, t, siding = "#8fb8d8", roof = "#5a4a6a", light = 1, hideToilet = false, floorOpen = 1,
}) => {
  const g = houseGeo(x, y, w);
  const { H, f2, ceil2, peak } = g;
  const wall = w * 0.035;
  const room = "#f3ead8", room2 = "#e8eef2";
  const joistH = H * 0.12;
  const rooms = (
    <g>
      {/* upstairs: bathroom (left) and bedroom (right) */}
      <rect x={x + wall} y={ceil2} width={w * 0.47 - wall} height={H - joistH} fill={room2} />
      <rect x={x + w * 0.47 + wall / 2} y={ceil2} width={w * 0.53 - wall * 1.5} height={H - joistH} fill={room} />
      {/* tiles */}
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={x + wall} y1={ceil2 + (H - joistH) * (0.45 + i * 0.09)} x2={x + w * 0.47} y2={ceil2 + (H - joistH) * (0.45 + i * 0.09)} stroke="#c9d6e0" strokeWidth={3} />)}
      {/* downstairs: kitchen (left), living room (right) */}
      <rect x={x + wall} y={f2} width={w * 0.47 - wall} height={H} fill="#f6e2c4" />
      <rect x={x + w * 0.47 + wall / 2} y={f2} width={w * 0.53 - wall * 1.5} height={H} fill="#ecdcc8" />
      {/* tub and sink upstairs */}
      <Block x={x + w * 0.27} y={f2 - joistH - H * 0.26} w={w * 0.17} h={H * 0.26} fill="#ffffff" r={18} shadow="bottom" sw={5} />
      {!hideToilet ? (
        <g>
          <Block x={x + w * 0.06} y={f2 - joistH - H * 0.42} w={w * 0.05} h={H * 0.42} fill="#ffffff" shadow="right" sw={4} />
          <Block x={x + w * 0.13} y={f2 - joistH - H * 0.46} w={w * 0.07} h={H * 0.2} fill="#ffffff" r={6} shadow="right" sw={4} />
          <Block x={x + w * 0.15} y={f2 - joistH - H * 0.27} w={w * 0.11} h={H * 0.27} fill="#ffffff" r={10} shadow="right" sw={4} />
        </g>
      ) : null}
      {/* bed and lamp upstairs */}
      <Block x={x + w * 0.58} y={f2 - joistH - H * 0.22} w={w * 0.3} h={H * 0.22} fill="#e46a5a" r={12} shadow="bottom" sw={5} />
      <Block x={x + w * 0.56} y={f2 - joistH - H * 0.4} w={w * 0.04} h={H * 0.4} fill="#7a5638" shadow="right" sw={4} />
      <Block x={x + w * 0.62} y={f2 - joistH - H * 0.3} w={w * 0.1} h={H * 0.08} fill="#ffffff" r={10} shadow="bottom" sw={4} />
      <Glow x={x + w * 0.8} y={ceil2 + H * 0.25} r={w * 0.08} color="#ffd27a" o={0.6 * light} />
      {/* kitchen counter, fridge */}
      <Block x={x + w * 0.05} y={y - H * 0.36} w={w * 0.28} h={H * 0.36} fill="#6b8f71" shadow="right" sw={5} />
      <Block x={x + w * 0.05} y={y - H * 0.4} w={w * 0.28} h={H * 0.05} fill="#d8d2c6" shadow="bottom" sw={4} />
      <Block x={x + w * 0.35} y={y - H * 0.72} w={w * 0.1} h={H * 0.72} fill="#e9edf2" r={8} shadow="right" sw={5} />
      {/* sofa and window downstairs */}
      <Block x={x + w * 0.56} y={y - H * 0.3} w={w * 0.3} h={H * 0.3} fill="#4f7ec2" r={16} shadow="bottom" sw={5} />
      <Block x={x + w * 0.62} y={f2 + H * 0.18} w={w * 0.2} h={H * 0.3} fill="#bfe3ff" shadow={false} sw={5} />
    </g>
  );
  return (
    <g>
      {/* the roof: attic triangle, rafters, shingles */}
      <polygon points={`${x - w * 0.06},${ceil2 + 4} ${x + w / 2},${peak - 20} ${x + w * 1.06},${ceil2 + 4}`} fill={INK} />
      <polygon points={`${x - w * 0.04},${ceil2} ${x + w / 2},${peak - 10} ${x + w * 1.04},${ceil2}`} fill={roof} />
      <polygon points={`${x + w * 0.04},${ceil2} ${x + w / 2},${peak + 24} ${x + w * 0.96},${ceil2}`} fill="#d9c49a" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 7 }, (_, i) => {
        const px = x + w * (0.12 + i * 0.127);
        return <line key={i} x1={px} y1={ceil2} x2={px} y2={g.roofAt(px) + 30} stroke="#b89a68" strokeWidth={8} />;
      })}
      <rect x={x + w * 0.12} y={ceil2 - H * 0.16} width={w * 0.76} height={H * 0.14} fill="#f1d9a8" opacity={0.7} />
      {/* rooms */}
      {rooms}
      {/* the floor between the stories: subfloor and joists */}
      <rect x={x} y={f2 - joistH} width={w} height={joistH} fill={floorOpen > 0.5 ? "#3b3346" : "#c9a27a"} />
      {floorOpen > 0.02 ? Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={x + w * (0.04 + i * 0.115)} y={f2 - joistH} width={w * 0.035} height={joistH} fill="#c9a27a" stroke={INK} strokeWidth={3} opacity={floorOpen} />
      )) : null}
      <rect x={x} y={f2 - joistH} width={w} height={joistH * 0.22} fill="#a8805a" stroke={INK} strokeWidth={4} />
      {/* the ceiling line under the attic */}
      <rect x={x} y={ceil2 - 10} width={w} height={14} fill="#c9a27a" stroke={INK} strokeWidth={4} />
      {/* outer walls: siding cut open to the studs */}
      {[x, x + w - wall].map((wx, i) => (
        <g key={i}>
          <rect x={wx} y={ceil2} width={wall} height={2 * H} fill={siding} stroke={INK} strokeWidth={5} />
          {Array.from({ length: 12 }, (_, j) => <line key={j} x1={wx} y1={ceil2 + j * (2 * H / 12)} x2={wx + wall} y2={ceil2 + j * (2 * H / 12)} stroke={shade(siding, -0.2)} strokeWidth={3} />)}
        </g>
      ))}
      {/* inner wall between the rooms */}
      <rect x={x + w * 0.47 - wall / 4} y={ceil2} width={wall / 2} height={2 * H} fill="#d7c3a5" stroke={INK} strokeWidth={4} />
      {/* slab and footing */}
      <Block x={x - w * 0.02} y={y} w={w * 1.04} h={w * 0.05} fill="#b9b4ac" shadow="bottom" sw={5} />
      <Block x={x - w * 0.02} y={y + w * 0.05} w={w * 0.08} h={w * 0.12} fill="#a59f96" shadow="right" sw={5} />
      <Block x={x + w * 0.94} y={y + w * 0.05} w={w * 0.08} h={w * 0.12} fill="#a59f96" shadow="right" sw={5} />
      {/* soft light in the windows breathing a hair */}
      <Glow x={x + w * 0.72} y={f2 + H * 0.33} r={w * 0.12} color="#fff1c2" o={(0.35 + 0.05 * Math.sin(t / 40)) * light} />
    </g>
  );
};

// ------------------------------------------------------------------ the ground

/**
 * The ground in section from `y` (the surface) down `h`: grass along the top, brown soil in bands, stones. `water`
 * (a y in px, or undefined) is a water table: below it the soil is soaked blue with glints that drift.
 */
export const Soil: React.FC<{ x: number; y: number; w: number; h: number; t: number; water?: number; seed?: string; grass?: boolean; wet?: number }> = ({
  x, y, w, h, t, water, seed = "soil", grass = true, wet = 0,
}) => {
  const R = rng(seed);
  const stones = Array.from({ length: Math.round((w * h) / 26000) }, () => ({ x: x + R() * w, y: y + 30 + R() * (h - 40), r: 8 + R() * 22, c: R() }));
  const tufts = Array.from({ length: Math.round(w / 90) }, (_, i) => x + 30 + i * 90 + R() * 30);
  const soil = wet > 0 ? shade("#8a6040", -0.25 * wet) : "#8a6040";
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={soil} />
      <rect x={x} y={y + h * 0.35} width={w} height={h * 0.65} fill={shade(soil, -0.12)} />
      <rect x={x} y={y + h * 0.7} width={w} height={h * 0.3} fill={shade(soil, -0.22)} />
      {stones.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx={s.r} ry={s.r * 0.7} fill={s.c > 0.5 ? "#a58a6e" : "#6e553f"} stroke={INK} strokeWidth={3} />)}
      {water !== undefined && water < y + h ? (
        <g>
          <rect x={x} y={Math.max(y, water)} width={w} height={y + h - Math.max(y, water)} fill={WATER} opacity={0.42} />
          <path d={`M${x},${Math.max(y, water)} ${Array.from({ length: Math.ceil(w / 40) + 1 }, (_, i) => `L${x + i * 40},${Math.max(y, water) + Math.sin(t / 8 + i) * 5}`).join(" ")}`} fill="none" stroke="#bfe6ff" strokeWidth={6} />
          {Array.from({ length: Math.round(w / 70) }, (_, i) => {
            const gx = x + ((i * 70 + t * 0.8) % w), gy = Math.max(y, water) + 30 + ((i * 53) % Math.max(30, y + h - Math.max(y, water) - 40));
            return <circle key={i} cx={gx} cy={gy} r={5} fill="#e6f6ff" opacity={0.7} data-probe="skip" />;
          })}
        </g>
      ) : null}
      {grass ? (
        <g>
          <rect x={x} y={y - 18} width={w} height={26} fill="#5daa4a" stroke={INK} strokeWidth={5} />
          {tufts.map((tx, i) => <Tuft key={i} x={tx} y={y - 10} w={60} h={34} k={1} t={t} seed={i + 1} />)}
        </g>
      ) : null}
    </g>
  );
};

/** The street in section at surface `y`: asphalt with a lane line, a curb, and a manhole cover at `mx`. */
export const StreetCut: React.FC<{ x: number; y: number; w: number; mx?: number }> = ({ x, y, w, mx }) => (
  <g>
    <rect x={x} y={y - 40} width={w} height={46} fill="#3e4250" stroke={INK} strokeWidth={5} />
    {Array.from({ length: Math.ceil(w / 160) }, (_, i) => <rect key={i} x={x + 40 + i * 160} y={y - 22} width={80} height={10} fill="#f2d14b" />)}
    <Block x={x - 30} y={y - 62} w={34} h={68} fill="#c9c4bb" shadow="right" sw={5} />
    {mx !== undefined ? <Block x={mx - 70} y={y - 46} w={140} h={14} fill="#5b5f6b" r={6} shadow="bottom" sw={5} /> : null}
  </g>
);

/**
 * A treatment plant's round settling tank seen from above at an angle: a concrete ring, water inside, a bridge arm
 * turning slowly round the middle (`t`), `k` 0..1 how much water has come in, `glow` lights the water.
 */
export const Clarifier: React.FC<{ x: number; y: number; r: number; t: number; k?: number; glow?: number }> = ({ x, y, r, t, k = 1, glow = 0 }) => {
  const ry = r * 0.42;
  const a = (t / 90) * Math.PI;
  const ax = Math.cos(a) * r * 0.92, ay = Math.sin(a) * ry * 0.92;
  return (
    <g>
      <ellipse cx={x} cy={y + r * 0.22} rx={r * 1.04} ry={ry * 1.04} fill={INK} />
      <rect x={x - r * 1.04} y={y} width={r * 2.08} height={r * 0.22} fill="#a9a59d" stroke={INK} strokeWidth={5} />
      <ellipse cx={x} cy={y} rx={r} ry={ry} fill="#b7b2a9" stroke={INK} strokeWidth={6} />
      <ellipse cx={x} cy={y} rx={r * 0.9} ry={ry * 0.9} fill={shade(WATER, -0.1 + 0.15 * (1 - k))} opacity={0.4 + 0.6 * k} />
      {glow > 0 ? <ellipse cx={x} cy={y} rx={r * 0.9} ry={ry * 0.9} fill="#bfe6ff" opacity={0.3 * glow} /> : null}
      {[0.35, 0.6, 0.82].map((q, i) => <ellipse key={i} cx={x} cy={y} rx={r * q} ry={ry * q} fill="none" stroke="#e6f6ff" strokeWidth={3} opacity={0.5} strokeDasharray="18 16" strokeDashoffset={-t * (1 + i)} />)}
      <Limb a={[x - ax, y - ay]} b={[x + ax, y + ay]} w={14} color="#f0b23a" sw={4} />
      <Ball x={x} y={y} r={r * 0.1} fill="#d9d4ca" sw={4} />
    </g>
  );
};
