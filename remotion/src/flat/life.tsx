/**
 * Life for small things (owner, 2026-12-04: every pin, label, arrow, stamp, counter, ring, sign and flag "pops in and
 * then sits dead still"). A thing on screen has a life: it ARRIVES with weight (falls or slams, squashes on landing,
 * an impact ring), it REACTS on its spoken word (`hit`: a punch, a wiggle, a ring), it IDLES while it waits (a small
 * breath or bob, never enough to blur a word), and it LEAVES (`out`: a quick anticipation, then shrink and fade).
 *
 *   const L = life(t, fps, { k: m.pop(f), hit: m.at("word"), out: m.at("next") });   // the numbers, for your own drawing
 *   <Alive x={540} y={900} k={m.pop(f)} hit={m.at("word")} ring="#ffd84a">…your shapes…</Alive>
 *   <Stamp x={540} y={700} text="CLOSED" k={m.pop(f)} />
 *   <Ring x={540} y={800} r={120} k={m.lerp([f, f + 12], [0, 1])} hit={m.at("here")} />
 *   <FlowArrow from={[200, 900]} to={[800, 900]} k={m.pop(f)} hit={m.at("push")} />
 *   <Sign x={540} y={1200} text={fig.place} k={m.pop(f)} />
 *   <Ticker x={340} y={600} w={400} h={180} label="PEOPLE" value={fig.after} from={fig.before} at={m.at("now")} k={m.pop(f)} />
 *
 * Everything runs on the beat's story clock (`useClock`: the kit's `Stage` provides it, `p.frame`), so `hit` and
 * `out` are `m.at("word")` frames. Every value is a pure function of the clock and the props: no random, no Date.
 * `k` is the thing's usual 0..1 entrance (`m.pop(frame)`); the kit's `motion().pop` notes how many frames each value
 * it returns is into its spring (`sinceOf`), so a plain `k={m.pop(f)}` also tells a thing WHEN it landed, and old
 * call sites get landings, rings and dust with no change. Figures are never computed here: values are strings.
 *
 * This file imports nothing from kit.tsx (kit.tsx imports it, and flags.tsx, which tests load in Node, uses it).
 */
import React, { createContext, useContext, useId } from "react";
import { Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { textWidth } from "../design/fit";

// the kit's house constants (kit.tsx exports the same INK and STROKE; this file can't import kit.tsx)
const INK = "#1d1a2b";
const STROKE = 6;
const FONT = "Poppins";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const shade = (hex: string, amt: number): string => {
  const n = parseInt(hex.replace("#", "").slice(0, 6).padEnd(6, "0"), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};
/** A stable 0..1 from a seed (a phase, a period). */
const hash01 = (seed: string | number): number => {
  const s = String(seed);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return (h % 10007) / 10007;
};
const easeOut = Easing.out(Easing.cubic);
const easeIn = Easing.in(Easing.cubic);

// ------------------------------------------------------------------ the story clock

/** The beat's story clock ({ t: p.frame, fps }), provided by the kit's `Stage`. */
export const ClockCtx = createContext<{ t: number; fps: number } | null>(null);

/** The story clock inside a `Stage`; outside one (a test sheet, another kit), the composition's own frame. */
export function useClock(): { t: number; fps: number } {
  const c = useContext(ClockCtx);
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return c ?? { t: f, fps };
}

// ------------------------------------------------------------------ when a spring value landed

/* motion().pop(from) returns spring(t - from). A spring value is (to float precision) unique to how many frames it is
 * into its spring, so the kit notes each value it hands out with that age. A component given `k={m.pop(f)}` looks it
 * up and knows how long ago its thing arrived: a fact about the spring, never about the order frames are drawn in,
 * so renders stay deterministic. A value it doesn't know (a lerp, a scaled pop) just isn't found. */
const SINCE = new Map<number, number>();

/** Note a spring value and how many frames into its spring it is (motion().pop calls this). */
export function notePop(k: number, since: number): void {
  if (!(k > 0) || !isFinite(since)) return;
  if (SINCE.size > 4096) {
    let n = 0;
    for (const key of SINCE.keys()) {
      SINCE.delete(key);
      if (++n >= 2048) break;
    }
  }
  SINCE.set(k, since);
}

/** How many frames into its spring a `k` from motion().pop is; undefined for any other number. */
export function sinceOf(k: number): number | undefined {
  return SINCE.get(k);
}

// ------------------------------------------------------------------ life()

export type LifeOpts = {
  /** the entrance, 0..1 (usually m.pop(frame); a spring's overshoot past 1 becomes the landing squash) */
  k?: number;
  /** the frame it starts arriving, when `k` isn't straight from m.pop (otherwise found from k) */
  enter?: number;
  /** the frame of its spoken word: a punch, a wiggle, a ring */
  hit?: number;
  /** the frame it leaves: a quick anticipation, then it shrinks and fades in ~8 frames */
  out?: number;
  /** idle strength once landed, 0 (still) .. 1 (a ±3 px bob, a 1.2% breath, a ±0.6° sway) */
  idle?: number;
  /** phase and period of the idle, so neighbours don't bob in step */
  seed?: string | number;
  /** how hard `hit` punches (scale), default 0.18 */
  punch?: number;
};

export type Life = {
  /** the whole scale: entrance × punch × leave × breath (1 at rest) */
  s: number;
  /** punch × leave only, no entrance, no breath (for text: its resting size stays exact) */
  pop: number;
  /** the idle breath alone (1 ± 0.012) */
  breath: number;
  /** squash and stretch (multiply into a scale about the thing's foot or centre) */
  sx: number; sy: number;
  /** a vertical offset in px (idle bob, the leave's dip) */
  dy: number;
  /** rotation in degrees (hit wiggle, idle sway) */
  rot: number;
  /** opacity */
  o: number;
  /** an impact ring's progress 0..1 (landing or hit); 0 when none */
  ring: number;
  /** a sideways shake in px (landing slam) */
  shake: number;
  /** the hit's envelope, 0..1..0 over ~10 frames (for a hop, a flash, a push) */
  bump: number;
  /** frames since it landed: negative while arriving, Infinity for a thing that was always there */
  landed: number;
  /** frames since it began arriving, when known */
  since?: number;
};

/**
 * The life of a small thing at story frame `t`. Pure: the same inputs give the same numbers.
 *   const L = life(m.t, m.fps, { k: m.pop(f), hit: m.at("word"), idle: 1, seed: "pin-a" });
 *   <g transform={`translate(${x + L.shake} ${y + L.dy}) rotate(${L.rot}) scale(${L.s * L.sx} ${L.s * L.sy})`} opacity={L.o}>…</g>
 */
export function life(t: number, fps: number, o: LifeOpts): Life {
  const k = o.k ?? 1;
  const since = o.enter !== undefined ? t - o.enter : sinceOf(k);
  const landAt = fps * 0.15;   // the kit's default pop first reaches 1 about 0.15 s in
  const landed = since !== undefined ? since - landAt : k >= 0.999 ? Infinity : -1;
  const R = fps * 0.5;         // an impact ring's life

  // arrival: stretched while it flies in, squashed by the spring's overshoot when it lands
  const over = k - 1;
  const sq = k > 0.9 ? Math.max(-0.1, Math.min(0.2, over * 1.6)) : 0;
  const st = k < 1 && (since === undefined || since < landAt) ? 0.12 * Math.sin(Math.PI * clamp01(k)) : 0;
  let sx = 1 + sq - st * 0.5, sy = 1 - sq + st;
  const parity = Math.floor(t) % 2 ? 1 : -1;
  let shake = over > 0 ? over * 28 * parity : 0;
  if (landed >= 0 && landed < 3) shake += 4 * (1 - landed / 3) * parity;
  let ring = landed >= 0 && landed < R ? landed / R : 0;

  let pop = 1, rot = 0, dy = 0, bump = 0, op = clamp01(k * 2);

  // the spoken word: a punch, a wiggle, a ring
  if (o.hit !== undefined) {
    const h = t - o.hit, H = fps * 0.33;
    if (h >= 0 && h < H * 1.6) {
      bump = h < H ? Math.sin((Math.PI * h) / H) * (1 - h / (H * 1.6)) : 0;
      pop *= 1 + (o.punch ?? 0.18) * bump;
      rot += 4 * Math.sin(h * 1.3) * Math.exp(-h / (fps * 0.15));
      sx *= 1 + 0.06 * bump;
      sy *= 1 - 0.04 * bump;
    }
    if (h >= 0 && h < R) ring = h / R;
  }

  // the idle: a bob, a breath and a sway, faded in after landing, each thing on its own phase
  let breath = 1;
  const amp = o.idle ?? 0;
  if (amp > 0 && landed > 0) {
    const fade = landed === Infinity ? 1 : clamp01(landed / (fps * 0.4));
    const hs = hash01(o.seed ?? "life");
    const period = fps * (2 + hs);
    const ph = hs * Math.PI * 2;
    const w = (Math.PI * 2 * t) / period + ph;
    dy += amp * fade * 3 * Math.sin(w);
    breath = 1 + amp * fade * 0.012 * Math.sin(w + 1.1);
    rot += amp * fade * 0.6 * Math.sin(w / 1.7 + 0.4);
  }

  // leaving: a little grow and dip (anticipation), then shrink and fade
  if (o.out !== undefined) {
    const u = t - o.out, A = fps * 0.1, D = fps * 0.27;
    if (u >= 0) {
      if (u < A) {
        pop *= 1 + 0.08 * Math.sin((Math.PI * u) / A * 0.5);
        dy += 3 * Math.sin((Math.PI * u) / A);
      } else {
        const e = easeIn(clamp01((u - A) / D));
        pop *= 1.08 * (1 - e) + 0.0001;
        op *= 1 - e;
      }
    }
  }

  return { s: clamp01(k) * pop * breath, pop, breath, sx, sy, dy, rot, o: op, ring, shake, bump, landed, since };
}

// ------------------------------------------------------------------ Alive: any drawing, given a life

/**
 * Wrap your own shapes in a life: they arrive on `k`, punch on `hit`, idle, leave on `out`, scaled and squashed about
 * (x, y) — put (x, y) where the thing rests (a pin's tip, a box's foot) so the squash looks grounded. `ring` draws an
 * impact ring in that colour on landing and on `hit`; `shadow` (a width in px) a soft contact shadow under (x, y).
 *   <Alive x={300} y={820} k={m.pop(f)} hit={m.at("here")} ring="#ffffff" shadow={90}><Ball x={300} y={770} r={50} fill="#e8453c" /></Alive>
 */
export const Alive: React.FC<{
  x: number; y: number; k?: number; enter?: number; hit?: number; out?: number; idle?: number; seed?: string | number;
  punch?: number; ring?: string | false; ringR?: number; shadow?: number; children: React.ReactNode;
}> = ({ x, y, k = 1, enter, hit, out, idle = 1, seed, punch, ring = false, ringR = 40, shadow = 0, children }) => {
  const { t, fps } = useClock();
  const L = life(t, fps, { k, enter, hit, out, idle, seed: seed ?? `${Math.round(x)},${Math.round(y)}`, punch });
  if (k <= 0 || L.o <= 0.001) return null;
  return (
    <g>
      {shadow > 0 ? <ellipse cx={x} cy={y + 4} rx={(shadow / 2) * clamp01(k) * (1 - Math.max(0, -L.dy) / 40)} ry={shadow * 0.13} fill={INK} opacity={0.28 * L.o} /> : null}
      {ring && L.ring > 0 ? <ImpactRing x={x} y={y} r={ringR} p={L.ring} color={ring} /> : null}
      <g transform={`translate(${x + L.shake} ${y + L.dy}) rotate(${L.rot}) scale(${L.s * L.sx} ${L.s * L.sy}) translate(${-x} ${-y})`} opacity={L.o}>
        {children}
      </g>
    </g>
  );
};

/** A thin ring expanding and fading from (x, y) as `p` goes 0 → 1 (`flat` squashes it onto the ground). */
export const ImpactRing: React.FC<{ x: number; y: number; r: number; p: number; color?: string; flat?: number; width?: number }> = ({ x, y, r, p, color = "#ffffff", flat = 1, width = 6 }) => {
  if (p <= 0 || p >= 1) return null;
  const e = easeOut(p);
  const rr = r * (0.6 + 1.9 * e);
  return <ellipse cx={x} cy={y} rx={rr} ry={rr * flat} fill="none" stroke={color} strokeWidth={width * (1 - p) + 1} opacity={0.9 * (1 - p)} data-probe="skip" />;
};

// ------------------------------------------------------------------ Stamp

/**
 * A rubber stamp slammed onto the scene ("CLOSED", "BANNED", a year): it starts 1.6× and comes down hard, squashes,
 * shakes for a few frames and kicks up dust. `text` from the script (a figure only from params.fig).
 *   <Stamp x={540} y={760} text="BANNED" k={m.pop(m.at("banned"))} hit={m.at("again")} />
 */
export const Stamp: React.FC<{
  x: number; y: number; text: string; size?: number; color?: string; bg?: string; rot?: number; w?: number; h?: number;
  k?: number; enter?: number; hit?: number; out?: number; idle?: number;
}> = ({ x, y, text, size = 64, color = "#d8323c", bg = "#fff6e6", rot = -8, w, h, k = 1, enter, hit, out, idle = 0.4 }) => {
  const { t, fps } = useClock();
  const L = life(t, fps, { k, enter, hit, out, idle, seed: text, punch: 0.12 });
  if (k <= 0 || L.o <= 0.001) return null;
  const bw = w ?? textWidth(text, size, false, size * 0.06) + size * 1.1, bh = h ?? size * 1.7;
  const big = 1 + 0.6 * (1 - clamp01(k));
  const sc = big * L.pop * L.breath;
  // dust: puffs out from the stamp's foot for ~0.6 s after it lands
  const D = fps * 0.6;
  const dust = L.landed >= 0 && L.landed < D ? L.landed / D : 0;
  const puffs = dust > 0 ? Array.from({ length: 7 }, (_, i) => {
    const hs = hash01(`${text}-${i}`);
    const side = i % 2 ? 1 : -1;
    const e = easeOut(dust);
    const px = x + side * (bw * 0.35 + bw * 0.45 * e * (0.6 + hs * 0.6)) * (i === 6 ? 0 : 1);
    const py = y + bh * 0.5 - bh * 0.35 * e * (0.3 + hs) + (i === 6 ? bh * 0.1 : 0);
    return <circle key={i} cx={px} cy={py} r={size * (0.16 + 0.28 * e) * (0.7 + hs * 0.6)} fill="#e9e1cf" stroke={INK} strokeWidth={2} opacity={0.75 * (1 - dust)} />;
  }) : null;
  return (
    <g>
      {puffs}
      <g transform={`translate(${x + L.shake} ${y + L.dy}) rotate(${rot + L.rot}) scale(${sc * L.sx} ${sc * L.sy})`} opacity={Math.min(1, clamp01(k) * 3) * L.o}>
        <rect x={-bw / 2 + 6} y={-bh / 2 + 8} width={bw} height={bh} rx={size * 0.22} fill={INK} opacity={0.25} />
        <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={size * 0.22} fill={bg} opacity={0.92} />
        <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={size * 0.22} fill="none" stroke={color} strokeWidth={size * 0.12} />
        <rect x={-bw / 2 + size * 0.17} y={-bh / 2 + size * 0.17} width={bw - size * 0.34} height={bh - size * 0.34} rx={size * 0.12} fill="none" stroke={color} strokeWidth={size * 0.04} />
        <text x={0} y={size * 0.04} fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} textAnchor="middle" dominantBaseline="central" letterSpacing={size * 0.06}>{text}</text>
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ Ring

/**
 * A highlight ring drawn round a thing like a pen stroke: it runs on as `k` goes 0 → 1, ending a little past its start
 * (a hand-drawn loop), then breathes a soft glow. `hit` punches it and flashes the glow; `out` fades it.
 *   <Ring x={620} y={880} r={110} ry={80} k={m.lerp([f, f + 14], [0, 1])} hit={m.at("there")} />
 */
export const Ring: React.FC<{
  x: number; y: number; r: number; ry?: number; k?: number; color?: string; width?: number; glow?: boolean;
  hit?: number; out?: number; seed?: string | number; rot?: number;
}> = ({ x, y, r, ry, k = 1, color = "#ffd84a", width = 10, glow = true, hit, out, seed, rot = 0 }) => {
  const { t, fps } = useClock();
  const L = life(t, fps, { k: Math.min(1, k), hit, out, idle: 0, seed: seed ?? `ring${x},${y}`, punch: 0.1 });
  const draw = clamp01(k);
  if (draw <= 0 || L.o <= 0.001) return null;
  const hs = hash01(seed ?? `ring${Math.round(x)},${Math.round(y)}`);
  const a0 = (-110 + (hs - 0.5) * 40) * (Math.PI / 180);
  const turns = 1.12, N = 72, rY = ry ?? r;
  const d = Array.from({ length: N + 1 }, (_, i) => {
    const u = i / N;
    const a = a0 + u * turns * Math.PI * 2;
    const grow = 0.97 + 0.07 * u;   // the loop ends a little outside where it began
    return `${i ? "L" : "M"}${(r * grow * Math.cos(a)).toFixed(1)},${(rY * grow * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  const breathe = 0.5 + 0.5 * Math.sin((Math.PI * 2 * t) / (fps * 1.6) + hs * 6);
  const glowO = draw >= 1 ? 0.16 + 0.12 * breathe + 0.35 * L.bump : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + L.rot * 0.5}) scale(${L.pop})`} opacity={L.o} data-probe="skip">
      {glow && glowO > 0 ? <path d={d} fill="none" stroke={color} strokeWidth={width * 3.2} strokeLinecap="round" opacity={glowO} /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={draw < 1 ? `${draw} 2` : undefined} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={draw < 1 ? `${draw} 2` : undefined} />
    </g>
  );
};

// ------------------------------------------------------------------ FlowArrow

/**
 * A fat arrow that grows from `from` to `to` as `k` goes 0 → 1, then keeps moving: chevrons stream along it the
 * whole time it's on screen (a flow, a trade, a migration). `hit` gives it a push (it lunges forward and flashes).
 *   <FlowArrow from={[180, 1000]} to={[860, 820]} k={m.pop(m.at("east"))} hit={m.at("faster")} color="#ffd84a" />
 */
export const FlowArrow: React.FC<{
  from: [number, number]; to: [number, number]; k?: number; width?: number; color?: string; speed?: number;
  hit?: number; out?: number; seed?: string | number;
}> = ({ from, to, k = 1, width = 40, color = "#ffd84a", speed = 1, hit, out, seed }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t, fps } = useClock();
  const L = life(t, fps, { k, hit, out, idle: 0, seed: seed ?? `${from.join(",")}`, punch: 0.06 });
  if (k <= 0 || L.o <= 0.001) return null;
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const ang = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  const g = len * Math.min(1.04, Math.max(0, k)) * (1 + 0.08 * L.bump);
  const hl = Math.min(width * 1.1, g * 0.6), hw = width, half = width / 2;
  const sh = Math.max(0, g - hl);
  const poly = [[0, -half], [sh, -half], [sh, -hw], [g, 0], [sh, hw], [sh, half], [0, half]].map((p) => p.join(",")).join(" ");
  const shaft = `0,${-half} ${sh},${-half} ${sh},${half} 0,${half}`;
  const sp = width * 1.3;
  const flow = (t * speed * width * 0.12) % sp;
  const count = Math.ceil(sh / sp) + 2;
  const push = 10 * L.bump;
  return (
    <g transform={`translate(${from[0]} ${from[1]}) rotate(${ang}) translate(${push} 0)`} opacity={L.o} data-probe="skip">
      <defs><clipPath id={`fa${uid}`}><polygon points={shaft} /></clipPath></defs>
      <polygon points={poly} fill={shade(color, -0.4)} opacity={0.45} transform="translate(6 8)" />
      <polygon points={poly} fill={L.bump > 0 ? shade(color, 0.35 * L.bump) : color} stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
      <g clipPath={`url(#fa${uid})`}>
        {Array.from({ length: count }, (_, i) => {
          const cx = -sp + i * sp + flow;
          return <polyline key={i} points={`${cx - width * 0.3},${-width * 0.3} ${cx},0 ${cx - width * 0.3},${width * 0.3}`} fill="none" stroke={shade(color, 0.55)} strokeWidth={width * 0.16} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />;
        })}
      </g>
      <polygon points={poly} fill="none" stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
    </g>
  );
};

// ------------------------------------------------------------------ Sign

/**
 * A signpost driven into the ground at (x, y): it drops in from above, thuds, and rocks on its post until it settles;
 * it sways a little while it stands. `text` is the board's words (a place, a name; a figure only from params.fig).
 *   <Sign x={300} y={1180} text="NO ENTRY" k={m.pop(m.at("border"))} hit={m.at("closed")} />
 */
export const Sign: React.FC<{
  x: number; y: number; text: string; w?: number; h?: number; pole?: number; size?: number; color?: string; fg?: string;
  poleColor?: string; tilt?: number; k?: number; enter?: number; hit?: number; out?: number; idle?: number; seed?: string | number;
}> = ({ x, y, text, w, h = 110, pole = 220, size, color = "#f4e9cf", fg = INK, poleColor = "#6b4a2a", tilt = 0, k = 1, enter, hit, out, idle = 0.5, seed }) => {
  const { t, fps } = useClock();
  const L = life(t, fps, { k, enter, hit, out, idle, seed: seed ?? text, punch: 0.1 });
  if (k <= 0 || L.o <= 0.001) return null;
  const fs = size ?? h * 0.46;
  const bw = w ?? Math.max(h * 2, textWidth(text, fs) + fs * 1.2);
  const kk = clamp01(k);
  const drop = -(1 - easeIn(kk)) * 280;
  // the rock on its post: a damped swing after landing (or the spring's own overshoot when the landing isn't known)
  const swing = L.landed >= 0 && L.landed !== Infinity
    ? 7 * Math.exp(-L.landed / (fps * 0.35)) * Math.sin((Math.PI * 2 * L.landed) / (fps * 0.5))
    : L.since === undefined ? Math.max(-6, Math.min(6, (k - 1) * 50)) : 0;
  const by = y - pole;   // the board's foot
  return (
    <g opacity={Math.min(1, kk * 3) * L.o}>
      <ellipse cx={x} cy={y + 4} rx={bw * 0.22 * kk} ry={bw * 0.05} fill={INK} opacity={0.28 * kk} />
      {L.ring > 0 ? <ImpactRing x={x} y={y} r={bw * 0.18} p={L.ring} color="#ffffff" flat={0.3} width={5} /> : null}
      <g transform={`translate(${x} ${y + drop}) rotate(${tilt + swing + L.rot}) scale(${L.sx} ${L.sy}) translate(${-x} ${-y})`}>
        <line x1={x} y1={y} x2={x} y2={by - h * 0.3} stroke={INK} strokeWidth={22} strokeLinecap="round" />
        <line x1={x} y1={y} x2={x} y2={by - h * 0.3} stroke={poleColor} strokeWidth={12} strokeLinecap="round" />
        <g transform={`translate(${x} ${by - h / 2 + L.dy}) scale(${L.pop}) translate(${-x} ${-(by - h / 2)})`}>
          <rect x={x - bw / 2 + 7} y={by - h + 9} width={bw} height={h} rx={12} fill={INK} opacity={0.25} />
          <rect x={x - bw / 2} y={by - h} width={bw} height={h} rx={12} fill={color} />
          <rect x={x - bw / 2} y={by - h * 0.22} width={bw} height={h * 0.22} fill={shade(color, -0.16)} />
          <rect x={x - bw / 2} y={by - h} width={bw} height={h} rx={12} fill="none" stroke={INK} strokeWidth={STROKE} />
          <circle cx={x - bw / 2 + 18} cy={by - h + 18} r={5} fill={INK} />
          <circle cx={x + bw / 2 - 18} cy={by - h + 18} r={5} fill={INK} />
          <text x={x} y={by - h / 2 + 2} fontFamily={FONT} fontWeight={800} fontSize={fs} fill={fg} textAnchor="middle" dominantBaseline="central">{text}</text>
        </g>
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ Ticker

/**
 * A display whose value rolls like an odometer: when it changes (at frame `at`, from `from` to `value`; or through
 * `steps`, each { at, value }), every digit that differs rolls up through the digits between, right-hand digits first,
 * and the display bumps. Laid out like the kit's `Display` (x, y, w, h, label, value, color, bg, k) and identical to
 * it at rest. Values are strings from params (never computed here).
 *   <Ticker x={290} y={560} w={500} h={200} label="POPULATION" from={fig.then} value={fig.now} at={m.at("today")} k={m.pop(4)} />
 */
export const Ticker: React.FC<{
  x: number; y: number; w: number; h: number; label?: string; value: string; from?: string; at?: number;
  steps?: { at: number; value: string }[]; roll?: number; color?: string; bg?: string; k?: number; hit?: number; out?: number;
}> = ({ x, y, w, h, label, value, from, at, steps, roll, color = "#4dff9a", bg = "#0b0f14", k = 1, hit, out }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t, fps } = useClock();
  // which value shows now, which it came from, and when it changed
  let cur = value, prev: string | undefined = from, changeAt = at;
  if (steps && steps.length) {
    const s = [...steps].sort((a, b) => a.at - b.at);
    let i = -1;
    for (let j = 0; j < s.length; j++) if (s[j]!.at <= t) i = j;
    cur = s[Math.max(0, i)]!.value;
    prev = i > 0 ? s[i - 1]!.value : undefined;
    changeAt = i > 0 ? s[i]!.at : undefined;
  }
  const rollF = roll ?? fps * 0.6;
  const r = prev !== undefined && changeAt !== undefined ? clamp01((t - changeAt) / rollF) : 1;
  const tick = changeAt !== undefined && t >= changeAt && t < changeAt + fps * 0.3 ? Math.sin((Math.PI * (t - changeAt)) / (fps * 0.3)) : 0;
  const L = life(t, fps, { k, hit, out, idle: 0, seed: label ?? value, punch: 0.08 });
  if (k <= 0 || L.o <= 0.001) return null;
  const kk = clamp01(k);
  const land = 1 + Math.max(0, k - 1) * 0.5;
  const sc = L.pop * land * (1 + 0.06 * tick);
  const cx = x + w / 2, cy = y + h / 2;
  const size = h * (label ? 0.52 : 0.62);
  const vy = label ? y + h * 0.63 : cy;
  const glowO = 0.25 * kk * (1 + 0.3 * Math.sin((Math.PI * 2 * t) / (fps * 2.2))) + 0.4 * tick + 0.3 * L.bump;
  const glowStyle = { filter: `drop-shadow(0 0 ${size * 0.25}px ${color})` };
  let row: React.ReactNode;
  if (r >= 1 || prev === undefined) {
    row = <text x={cx} y={vy} fontFamily={FONT} fontWeight={800} fontSize={size} fill={color} textAnchor="middle" dominantBaseline="central" style={glowStyle}>{cur}</text>;
  } else {
    // right-align old and new, one column per character
    const n = Math.max(cur.length, prev.length);
    const a = prev.padStart(n, " "), b = cur.padStart(n, " ");
    const adv = (c: string) => (c === " " ? 0 : /[0-9]/.test(c) ? 0.64 : /[.,:']/.test(c) ? 0.3 : /[A-Z$€£₹%]/.test(c) ? 0.72 : 0.6) * size;
    const cols = Array.from({ length: n }, (_, i) => Math.max(adv(a[i]!), adv(b[i]!)));
    const total = cols.reduce((s, c) => s + c, 0);
    const lh = size * 1.12;
    let px = cx - total / 2;
    const cells = cols.map((cw, i) => {
      const ox = px + cw / 2;
      px += cw;
      const o = a[i]!, nw = b[i]!;
      if (cw === 0) return null;
      if (o === nw) return <text key={i} x={ox} y={vy} fontFamily={FONT} fontWeight={800} fontSize={size} fill={color} textAnchor="middle" dominantBaseline="central">{nw}</text>;
      const fromRight = n - 1 - i;
      const rr = easeOut(clamp01((r - 0.35 * (fromRight / Math.max(1, n - 1))) / 0.65));
      // the strip of glyphs this column rolls through: digit to digit counts up, anything else swaps
      const strip = /[0-9]/.test(o) && /[0-9]/.test(nw)
        ? Array.from({ length: ((+nw - +o + 10) % 10) + 1 }, (_, j) => String((+o + j) % 10))
        : [o, nw];
      const off = rr * (strip.length - 1) * lh;
      return (
        <g key={i} data-probe="skip">
          {strip.map((ch, j) => {
            const gy = vy + j * lh - off;
            return Math.abs(gy - vy) < lh ? <text key={j} x={ox} y={gy} fontFamily={FONT} fontWeight={800} fontSize={size} fill={color} textAnchor="middle" dominantBaseline="central">{ch}</text> : null;
          })}
        </g>
      );
    });
    row = (
      <g style={glowStyle}>
        <defs><clipPath id={`tk${uid}`}><rect x={x + 6} y={vy - size * 0.62} width={w - 12} height={size * 1.24} /></clipPath></defs>
        <g clipPath={`url(#tk${uid})`}>{cells}</g>
      </g>
    );
  }
  return (
    <g opacity={kk * L.o} transform={`translate(${cx + L.shake * 0.5} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>
      <defs>
        <radialGradient id={`tg${uid}`}>
          <stop offset="0" stopColor={color} stopOpacity="0.95" />
          <stop offset="0.35" stopColor={color} stopOpacity="0.45" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={w * 0.7} ry={w * 0.7} fill={`url(#tg${uid})`} opacity={Math.max(0, glowO)} style={{ mixBlendMode: "screen" }} />
      <rect x={x} y={y} width={w} height={h} rx={10} fill={bg} />
      <rect x={x} y={y} width={w} height={h} rx={10} fill="none" stroke={INK} strokeWidth={STROKE} />
      {/* the label is small print like Display's (deco): the layout probe skips it below a Short's minimum */}
      {label ? <g data-probe={h * 0.18 < 44 ? "skip" : undefined}><text x={cx} y={y + h * 0.25} fontFamily={FONT} fontWeight={700} fontSize={h * 0.18} fill={color} textAnchor="middle" dominantBaseline="central" style={{ filter: `drop-shadow(0 0 ${h * 0.045}px ${color})` }}>{label}</text></g> : null}
      {row}
    </g>
  );
};
