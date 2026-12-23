// Shared pieces for "Indian passport wale sabse zyada kis desh mein?" (India Maps, india_and_world): the world map with
// India's official outline as the hub (WorldBeat), and India's official map with the Gulf across the Arabian Sea
// (MapBeat); crowds of little figures, Indian passports and passport stacks; every figure from params.fig. No figure
// is typed here.
import React, { useId } from "react";
import { INK, STROKE, SourceLine, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { WorldMap, useAt } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { CoastSurf, IndiaMap, IndiaOutline, SeaRipples, type StateFx } from "../../flat/india";
import type { SceneProps } from "../../scenes/kit";

export type LL = [number, number];
export type M = ReturnType<typeof motion>;
/** A framing: the point `c` sits at screen (540, 860); `ppd` = pixels per degree. */
export type Cam = { c: LL; ppd: number };

export const BG = "#10202c";
export const COLOUR: Record<string, string> = { Kerala: "#2fb57a" };
export const INDIA_FILL = "#f29e4c";
export const CITY: Record<string, LL> = {
  Kochi: [76.27, 9.93], Keralam: [76.4, 10.4], Dubai: [55.3, 25.2], Riyadh: [46.7, 24.7], Muscat: [58.4, 23.6], Doha: [51.5, 25.3],
  Kuwait: [47.98, 29.37], Manama: [50.58, 26.22], Delhi: [77.2, 28.6], Mumbai: [72.85, 19.1], USA: [-98.0, 39.0],
};
export const GULF: string[] = ["Dubai", "Riyadh", "Muscat", "Doha", "Kuwait", "Manama"];

export const C = {
  kerClose: { c: [76.5, 10.9], ppd: 120 },
  kerMed: { c: [75.6, 11.6], ppd: 80 },
  sea: { c: [64.0, 18.0], ppd: 34 },
  gulf: { c: [53.5, 25.5], ppd: 56 },
  uae: { c: [55.4, 24.6], ppd: 110 },
  wide: { c: [66.0, 19.5], ppd: 26 },
} satisfies Record<string, Cam>;

/** A symmetric ease (slow out, slow in) for the long camera moves: the speed is spread over the whole move. */
const SMOOTH = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const lerpCam = (a: Cam, b: Cam, k: number): Cam => {
  const q = Math.max(0, Math.min(1, k));
  return { c: [a.c[0] + (b.c[0] - a.c[0]) * q, a.c[1] + (b.c[1] - a.c[1]) * q], ppd: Math.exp(Math.log(a.ppd) + (Math.log(b.ppd) - Math.log(a.ppd)) * q) };
};
/** The camera through keys ([frame, Cam]); each move eases over ~0.7 s from its frame, then holds with a slow drift. */
export const camAt = (m: M, keys: [number, Cam, number?][]): Cam => {
  let f = keys[0]![1];
  for (let i = 1; i < keys.length; i++) { const d = keys[i]![2] ?? 23; f = lerpCam(f, keys[i]![1], m.lerp([keys[i]![0] - 3, keys[i]![0] + d - 3], [0, 1], d > 23 ? SMOOTH : undefined)); }
  return { c: [f.c[0] + m.wave(150, 0.06), f.c[1] + m.wave(190, 0.04)], ppd: f.ppd };
};
export const toFrame = (cam: Cam): { center: LL; scale: number } => ({
  center: [cam.c[0], cam.c[1] - 100 / cam.ppd], scale: cam.ppd * 180 / Math.PI,
});

export const At: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

const textW = (s: string, size: number) => s.length * size * 0.56;

/** A board on a stem: a name over a figure (screen pixels; the stem's foot at x, y, the board `dy` below). */
export const Board: React.FC<{ x: number; y: number; name: string; fig?: string; k: number; figK?: number; hit?: number; out?: number; dx?: number; dy?: number; size?: number; tone?: string; ribbon?: string; ribbonK?: number;
  /** the figure rolls up like an odometer from frame `rollAt` over `rollDur` frames (while it is spoken), coins spilling */
  rollAt?: number; rollDur?: number; coins?: boolean;
  /** the frame the board lands: it swings on its stem and settles */
  swingAt?: number; t?: number }> = ({
  x, y, name, fig, k, figK = 1, hit, out, dx = 0, dy = 70, size = 50, tone = "#fffaf0", ribbon, ribbonK = 0, rollAt, rollDur = 45, coins = false, swingAt, t = 0,
}) => {
  if (k <= 0) return null;
  const sw = swingAt !== undefined && t >= swingAt ? 9 * Math.sin((t - swingAt) / 3.2) * Math.exp(-(t - swingAt) / 14) + 2.2 * Math.sin(t / 13) : 0;
  const fs = size, ff = Math.round(size * 1.3);
  const w = Math.max(280, textW(name, fs) + 70, fig ? fig.length * ff * 0.62 + 70 : 0);
  const h = fig ? fs + ff + 64 : fs + 46;
  const cx = x + dx, top = y + dy;
  const roll = rollAt === undefined ? 1 : Math.max(0, Math.min(1, (t - rollAt) / rollDur));
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  // a gleam sweeps across the board once its figure is up, then again every ~1.3 s (a lit plate, never a dead card)
  const g0 = rollAt ?? swingAt;
  const gp = g0 !== undefined && t >= g0 ? ((t - g0) % 40) / 18 : -1;
  const figY = top + fs + 34 + ff * 0.5;
  return (
    <g transform={`rotate(${sw} ${x} ${y})`}>
    {coins && rollAt !== undefined && fig ? <Coins x={cx} y={top + h * 0.5} from={rollAt} dur={rollDur} t={t} seed={name.length} /> : null}
    <Alive x={cx} y={top} k={k} hit={hit} out={out} idle={0.4}>
      <line x1={x} y1={y} x2={cx} y2={top} stroke={INK} strokeWidth={5} />
      <circle cx={x} cy={y} r={11} fill="#ffffff" stroke={INK} strokeWidth={4} />
      <rect x={cx - w / 2 + 8} y={top + 10} width={w} height={h} rx={16} fill={INK} opacity={0.35} />
      <rect x={cx - w / 2} y={top} width={w} height={h} rx={16} fill={tone} stroke={INK} strokeWidth={STROKE} />
      {gp >= 0 && gp <= 1 ? (
        <g data-probe="skip">
          <clipPath id={`gl${uid}`}><rect x={cx - w / 2} y={top} width={w} height={h} rx={16} /></clipPath>
          <g clipPath={`url(#gl${uid})`}>
            <path d={`M${cx - w / 2 - 120 + gp * (w + 240)} ${top - 10} l70 0 l-90 ${h + 20} l-70 0 Z`} fill="#ffe9a8" opacity={0.75} />
          </g>
        </g>
      ) : null}
      <Txt x={cx} y={top + fs * 0.5 + 26} size={fs} fill={INK} weight={800}>{name}</Txt>
      {fig && figK > 0 ? (
        <g opacity={Math.min(1, figK * 2)} transform={`translate(${cx} ${figY}) scale(${0.7 + 0.3 * Math.min(1, figK)}) translate(${-cx} ${-figY})`}>
          {roll >= 1 ? <Txt x={cx} y={figY} size={ff} fill="#b3261e" weight={800}>{fig}</Txt> : <RollFig x={cx} y={figY} size={ff} fig={fig} r={roll} />}
        </g>
      ) : null}
      {ribbon && ribbonK > 0 ? (
        <g transform={`translate(${cx + w / 2 - 30} ${top - 46}) rotate(${-8}) scale(${0.6 + 0.4 * Math.min(1, ribbonK)})`} opacity={Math.min(1, ribbonK * 2)}>
          <rect x={-130} y={-40} width={260} height={80} rx={12} fill="#c9d3de" stroke={INK} strokeWidth={STROKE} />
          <Txt x={0} y={2} size={50} fill={INK} weight={800}>{ribbon}</Txt>
        </g>
      ) : null}
    </Alive>
    </g>
  );
};

/** A figure string (from params) rolling into place: each digit spins up through the digits below it, the right-hand
 *  ones settling first, like a counter while the number is spoken. Nothing is computed: it only animates the glyphs. */
export const RollFig: React.FC<{ x: number; y: number; size: number; fig: string; r: number; fill?: string }> = ({ x, y, size, fig, r, fill = "#b3261e" }) => {
  const adv = (c: string) => (/[0-9]/.test(c) ? 0.64 : /[.,]/.test(c) ? 0.3 : /[A-Z$₹]/.test(c) ? 0.72 : 0.6) * size;
  const cols = [...fig].map(adv);
  const total = cols.reduce((a, b) => a + b, 0);
  let px = x - total / 2;
  const n = fig.length;
  return (
    <g data-probe="skip">
      {[...fig].map((c, i) => {
        const ox = px + cols[i]! / 2;
        px += cols[i]!;
        if (!/[0-9]/.test(c)) return <text key={i} x={ox} y={y} fontFamily="Poppins" fontWeight={800} fontSize={size} fill={fill} textAnchor="middle" dominantBaseline="central">{c}</text>;
        const fromRight = n - 1 - i;
        const rr = Math.max(0, Math.min(1, (r - 0.45 * (fromRight / Math.max(1, n - 1))) / 0.55));
        const e = 1 - Math.pow(1 - rr, 3);
        const v = e * (10 + +c);           // a full turn, then up to its digit
        const d = Math.floor(v) % 10, frac = v - Math.floor(v);
        const blur = rr < 1 ? Math.min(1, (1 - rr) * 1.5) : 0;
        return (
          <g key={i}>
            <text x={ox} y={y - frac * size * 0.55} fontFamily="Poppins" fontWeight={800} fontSize={size} fill={fill} textAnchor="middle" dominantBaseline="central" opacity={1 - 0.5 * frac * blur}>{d}</text>
            {blur > 0 ? <text x={ox} y={y + (1 - frac) * size * 0.55} fontFamily="Poppins" fontWeight={800} fontSize={size} fill={fill} textAnchor="middle" dominantBaseline="central" opacity={0.5 * frac * blur}>{(d + 1) % 10}</text> : null}
          </g>
        );
      })}
    </g>
  );
};

/** A city's towers rising out of the map at (x, y) on frame `at`, one after another with a bounce, windows lighting up. */
export const Skyline: React.FC<{ x: number; y: number; at: number; t: number; w?: number; tint?: string; seed?: number }> = ({ x, y, at, t, w = 260, tint = "#5b6b8c", seed = 3 }) => {
  if (t < at) return null;
  const n = 6, bw = w / n;
  const H = [0.55, 0.85, 1, 0.7, 0.9, 0.5].map((v, i) => v * (150 + ((seed * 7 + i * 13) % 5) * 12));
  return (
    <g>
      <ellipse cx={x} cy={y + 6} rx={w * 0.6} ry={18} fill={INK} opacity={0.25} />
      {H.map((h0, i) => {
        const u = Math.max(0, (t - at - i * 2.5) / 12);
        if (u <= 0) return null;
        const k = u >= 1 ? 1 + 0.06 * Math.sin((t - at - i * 2.5 - 12) / 2.5) * Math.exp(-(t - at - i * 2.5 - 12) / 8) : 1 - Math.pow(1 - u, 3);
        const h = h0 * k, bx = x - w / 2 + i * bw;
        const rows = Math.floor(h / 26);
        return (
          <g key={i}>
            <rect x={bx + 2} y={y - h} width={bw - 4} height={h} fill={i % 2 ? tint : "#71819f"} stroke={INK} strokeWidth={4} />
            {Array.from({ length: rows }).map((_, r) => [0, 1].map((c) => {
              const on = Math.sin((i * 31 + r * 17 + c * 7) + (t - at) / 9) > -0.2 && t - at > 6 + r * 1.5;
              return <rect key={`${r}-${c}`} x={bx + 9 + c * (bw - 4) / 2} y={y - h + 10 + r * 26} width={(bw - 30) / 2} height={12} fill={on ? "#ffe27a" : "#3a4660"} />;
            }))}
          </g>
        );
      })}
    </g>
  );
};

/** Gold coins thrown up from behind a board while its figure rolls: each on its own arc, spinning, falling away. */
export const Coins: React.FC<{ x: number; y: number; from: number; dur: number; t: number; seed?: number; n?: number }> = ({ x, y, from, dur, t, seed = 1, n = 14 }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const h = (a: number) => { const v = Math.sin((i + 1) * 12.9898 + seed * 78.233 + a * 37.719) * 43758.5453; return v - Math.floor(v); };
    const t0 = from + (i / n) * dur * 0.85;
    const u = (t - t0) / 26;
    if (u < 0 || u > 1) continue;
    const vx = (h(1) - 0.5) * 640, vy = -(560 + h(2) * 320);
    const px = x + vx * u, py = y + vy * u + 900 * u * u;
    const spin = Math.cos((t - t0) / 2.2 + h(3) * 6);
    const o = u < 0.8 ? 1 : (1 - u) / 0.2;
    out.push(
      <g key={i} transform={`translate(${px} ${py}) scale(${Math.max(0.15, Math.abs(spin))} 1)`} opacity={o}>
        <circle r={32} fill="#ffcd3a" stroke={INK} strokeWidth={5} />
        <circle r={19} fill="none" stroke="#e8a31c" strokeWidth={4} />
      </g>,
    );
  }
  return <g data-probe="skip">{out}</g>;
};


/** One map beat: the camera through `keys`, painted states, and things drawn on the map (`children`) or over it (`over`). */
export const MapBeat: React.FC<{
  p: SceneProps;
  keys: [string | number, Cam, number?][];
  states: (m: M) => Record<string, StateFx>;
  children?: (m: M) => React.ReactNode;
  over?: (m: M) => React.ReactNode;
  source?: boolean;
}> = ({ p, keys, states, children, over, source }) => {
  const m = motion(p);
  const base = camAt(m, keys.map(([e, c, d], i) => [typeof e === "number" ? e : m.at(e, 12 + i * 30), c, d] as [number, Cam, number?]));
  // same-size pans on the camera keys given in seconds (params.camera), so the map moves while a figure is read
  const secs = ((p.beat.params as { camera?: { sec?: number }[] }).camera ?? []).map((c) => c.sec ?? 0).filter((s) => s > 0);
  let pan = 0;
  secs.forEach((s, i) => { const k = Math.round(s * p.fps); pan += (i % 2 === 0 ? 1 : -0.8) * m.lerp([k - 3, k + 18], [0, 1]); });
  const cam: Cam = { c: [base.c[0] + pan * 40 / base.ppd, base.c[1] + pan * 14 / base.ppd], ppd: base.ppd * (1 + 0.04 * pan) };
  return (
    <Stage p={p} bg={BG} vignette={0.3}>
      <View zoom={1.01 + m.wave(80, 0.008)}>
        <IndiaMap w={1080} h={1920} frame={toFrame(cam)} states={states(m)} dim={0.5} sheet="#efe5cf">
          <g data-probe="skip"><SeaRipples t={m.t} gap={60} /><CoastSurf t={m.t} k={0.8} /></g>
          {children ? children(m) : null}
        </IndiaMap>
      </View>
      {over ? over(m) : null}
      {source ? <SourceLine p={p} /> : null}
    </Stage>
  );
};

/** A state painted on its word: brushes in from `from`, lifts and traces. */
export const paintOn = (m: M, name: string, a: number, from?: LL): StateFx => ({
  fill: COLOUR[name] ?? "#f07b3f", paint: m.lerp([a, a + 14], [0, 1]), from, lift: 0.1 + 0.4 * m.pulse(a + 8, 14), trace: m.lerp([a, a + 22], [0, 1]),
});
export const lit = (name: string): StateFx => ({ fill: COLOUR[name] ?? "#f07b3f" });

export type Params = { fig?: Record<string, string>; labels?: Record<string, string> };
export const paramsOf = (p: SceneProps) => {
  const q = p.beat.params as Params;
  return { fig: q.fig ?? {}, labels: q.labels ?? {} };
};
export default MapBeat;


// ------------------------------------------------------------------ the pieces of this story

/** A point on the quadratic arc from a to b bulging `bend` px (screen), at u 0..1. */
export const arcPt = (a: [number, number], b: [number, number], u: number, bend = -220): [number, number] => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + bend;
  return [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * mx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * my + u * u * b[1]];
};

/** A glowing flight arc from a to b, drawn on as `k` goes 0 → 1. */
export const FlightArc: React.FC<{ a: [number, number]; b: [number, number]; k: number; bend?: number; color?: string; w?: number }> = ({ a, b, k, bend = -220, color = "#7fe3ff", w = 10 }) => {
  if (k <= 0) return null;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + bend;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.25;
  const d = `M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}`;
  return (
    <g data-probe="skip">
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 8} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - Math.min(1, k))} opacity={0.5} />
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - Math.min(1, k))} />
    </g>
  );
};

/** One small person (feet at x, y): a body, a head with eyes, legs that walk while `walk` > 0, a suitcase or a graduation
 *  cap. `face` -1 looks left, 1 right. Drawn big enough to read on a phone (about 90 px tall at s = 1). */
export const Folk: React.FC<{ x: number; y: number; t: number; s?: number; tone?: string; walk?: number; face?: number; cap?: boolean; bag?: boolean; seed?: number; o?: number }> = ({
  x, y, t, s = 1, tone = "#ffffff", walk = 0, face = 1, cap = false, bag = true, seed = 0, o = 1,
}) => {
  if (o <= 0) return null;
  const step = Math.sin((t + seed * 5) / 2.4) * 9 * walk;
  const bob = walk > 0 ? Math.abs(Math.sin((t + seed * 5) / 2.4)) * 4 * walk : Math.sin((t + seed * 11) / 9) * 1.5;
  const blink = ((t + seed * 23) % 70) < 3;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s * face} ${s})`} opacity={o}>
      <line x1={-7} y1={-26} x2={-7 - step} y2={0} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <line x1={7} y1={-26} x2={7 + step} y2={0} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      {bag ? <g><rect x={18} y={-44} width={26} height={32} rx={5} fill="#b3261e" stroke={INK} strokeWidth={4} /><path d="M25 -44 v-7 h12 v7" fill="none" stroke={INK} strokeWidth={4} /></g> : null}
      <rect x={-17} y={-72} width={34} height={50} rx={13} fill={tone} stroke={INK} strokeWidth={4} />
      <line x1={14} y1={-60} x2={22 + (bag ? 0 : step * 0.6)} y2={-40} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <circle cx={0} cy={-88} r={16} fill="#c98652" stroke={INK} strokeWidth={4} />
      {blink ? <line x1={2} y1={-90} x2={12} y2={-90} stroke={INK} strokeWidth={3} /> : <g><circle cx={4} cy={-90} r={2.8} fill={INK} /><circle cx={11} cy={-90} r={2.8} fill={INK} /></g>}
      <path d="M3 -81 Q8 -78 12 -81" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      {cap ? (
        <g>
          <path d="M-22 -104 L0 -114 L22 -104 L0 -95 Z" fill="#1d1a2b" stroke={INK} strokeWidth={3} />
          <rect x={-9} y={-104} width={18} height={9} fill="#1d1a2b" />
          <line x1={18} y1={-104} x2={20 + Math.sin(t / 5 + seed) * 3} y2={-90} stroke="#ffcd3a" strokeWidth={3} />
        </g>
      ) : <path d="M-14 -96 Q0 -112 14 -96" fill="#3b2a20" stroke={INK} strokeWidth={3} />}
    </g>
  );
};

/** A crowd of `n` folk standing at (x, y) in two loose rows: each drops in with a bounce from frame `from` (a few frames
 *  apart), shuffles while it stands, and the last `gone` of them (0..n, may be fractional) turn and walk off toward
 *  `away` (screen px offset), fading. */
export const Crowd: React.FC<{ x: number; y: number; n: number; from: number; t: number; s?: number; gap?: number; gone?: number; away?: [number, number]; cap?: boolean; tones?: string[]; seed?: number }> = ({
  x, y, n, from, t, s = 1, gap = 40, gone = 0, away = [160, 60], cap = false, tones = ["#ffffff", "#ffcd3a", "#7fe3ff"], seed = 0,
}) => {
  if (t < from) return null;
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const row = i % 2, col = Math.floor(i / 2);
        const cols = Math.ceil(n / 2);
        const fx = x + (col - (cols - 1) / 2) * gap * s + row * gap * s * 0.5, fy = y + row * 18 * s;
        const u = Math.max(0, Math.min(1, (t - from - i * 3) / 9));
        if (u <= 0) return null;
        const land = u < 1 ? -(1 - u) * (1 - u) * 160 : -Math.abs(Math.sin((t - from - i * 3 - 9) / 2.2)) * 14 * Math.exp(-(t - from - i * 3 - 9) / 6);
        const g = Math.max(0, Math.min(1, gone - (n - 1 - i)));
        const wx = fx + away[0] * g, wy = fy + away[1] * g;
        return <Folk key={i} x={wx} y={wy + land} t={t} s={s} tone={tones[(i + seed) % tones.length]} walk={g > 0 && g < 1 ? 1 : 0} face={g > 0 ? Math.sign(away[0]) || 1 : (i % 2 ? -1 : 1)} cap={cap} bag={!cap} seed={i + seed} o={g > 0.7 ? (1 - g) / 0.3 : 1} />;
      })}
    </g>
  );
};

/** Little travellers walking up an arc from a to b, `n` of them, starting at frame `from`, `speed` frames a trip. */
export const Travellers: React.FC<{ a: [number, number]; b: [number, number]; from: number; t: number; n?: number; speed?: number; bend?: number; s?: number; loop?: boolean; cap?: boolean }> = ({ a, b, from, t, n = 5, speed = 60, bend = -220, s = 1, loop = true, cap = false }) => {
  if (t < from) return null;
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        let u = (t - from - i * (speed / n)) / speed;
        if (u < 0) return null;
        if (loop) u = u % 1; else if (u > 1) return null;
        const [x, y] = arcPt(a, b, u, bend);
        const face = b[0] < a[0] ? -1 : 1;
        const o = u > 0.9 ? (1 - u) * 10 : u < 0.06 ? u / 0.06 : 1;
        return <Folk key={i} x={x} y={y} t={t} s={0.62 * s} tone={cap ? "#ffffff" : i % 2 ? "#ffcd3a" : "#ffffff"} walk={1} face={face} cap={cap} bag={!cap} seed={i} o={o} />;
      })}
    </g>
  );
};

/** Banknotes flying along an arc from a to b (fluttering), from frame `from` for `dur` frames, `n` at a time. */
export const NoteStream: React.FC<{ a: [number, number]; b: [number, number]; from: number; t: number; dur?: number; n?: number; bend?: number; s?: number }> = ({ a, b, from, t, dur = 60, n = 10, bend = -220, s = 1 }) => {
  if (t < from || t > from + dur + 30) return null;
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const u = (t - from - (i * dur) / n) / 30;
        if (u < 0 || u > 1) return null;
        const [x, y] = arcPt(a, b, u, bend);
        const flip = Math.cos((t + i * 7) / 3);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(t * 7 + i * 40) % 360}) scale(${s * Math.max(0.25, Math.abs(flip))} ${s})`}>
            <rect x={-34} y={-17} width={68} height={34} rx={4} fill="#7cc38a" stroke={INK} strokeWidth={3} />
            <circle cx={0} cy={0} r={9} fill="#ffffff" opacity={0.7} />
          </g>
        );
      })}
    </g>
  );
};

/** A stack of banknote bundles (foot at x, y), `h` tall in px; grows with h. `cover` 0..1 a '?' cloth over it (1 covered). */
export const MoneyStack: React.FC<{ x: number; y: number; h: number; w?: number; k?: number; hit?: number; out?: number; cover?: number; t: number; label?: string }> = ({ x, y, h, w = 170, k = 1, hit, out, cover = 0, t, label = "?" }) => {
  if (k <= 0 || h <= 0) return null;
  const n = Math.max(1, Math.round(h / 26));
  const bh = h / n;
  const shake = cover > 0.5 ? Math.sin(t * 1.4) * 4 : 0;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.3} shadow={w * 1.3}>
      <g transform={`translate(${shake} 0)`}>
        {Array.from({ length: n }, (_, i) => (
          <g key={i}>
            <rect x={x - w / 2 + ((i * 7) % 3 - 1) * 4} y={y - (i + 1) * bh} width={w} height={bh - 2} rx={4} fill={i % 2 ? "#6fb87e" : "#7cc38a"} stroke={INK} strokeWidth={3} />
            <rect x={x - 14 + ((i * 7) % 3 - 1) * 4} y={y - (i + 1) * bh} width={28} height={bh - 2} fill="#f4e9cf" stroke={INK} strokeWidth={2} />
          </g>
        ))}
        {cover > 0 ? (
          <g transform={`translate(${cover < 1 ? (1 - cover) * 160 : 0} ${-(1 - cover) * 600}) rotate(${(1 - cover) * 40} ${x} ${y - h})`} opacity={Math.min(1, cover * 1.6)}>
            <path d={`M${x - w / 2 - 26} ${y + 4} L${x - w / 2 - 14} ${y - h - 20} Q${x} ${y - h - 70 + Math.sin(t / 4) * 8} ${x + w / 2 + 14} ${y - h - 20} L${x + w / 2 + 26} ${y + 4} Q${x} ${y - 14} ${x - w / 2 - 26} ${y + 4} Z`} fill="#7d2e46" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
            <Txt x={x} y={y - h * 0.5} size={Math.round(Math.min(150, Math.max(70, h * 0.3)))} fill="#ffe27a" weight={900}>{label}</Txt>
          </g>
        ) : null}
      </g>
    </Alive>
  );
};

/** The UAE's flag (red band at the hoist; green, white, black stripes), drawn at (x, y) w wide, waving gently. */
export const UaeFlag: React.FC<{ x: number; y: number; w: number; k?: number; hit?: number; t: number }> = ({ x, y, w, k = 1, hit, t }) => {
  if (k <= 0) return null;
  const h = w / 2, wv = Math.sin(t / 6) * 4;
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.4}>
      <line x1={x - w / 2 - 8} y1={y - h / 2 - 10} x2={x - w / 2 - 8} y2={y + h / 2 + 120} stroke={INK} strokeWidth={8} />
      <g transform={`translate(0 ${wv}) skewY(${wv / 2})`}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h / 3} fill="#00843d" />
        <rect x={x - w / 2} y={y - h / 6} width={w} height={h / 3} fill="#ffffff" />
        <rect x={x - w / 2} y={y + h / 6} width={w} height={h / 3} fill="#000000" />
        <rect x={x - w / 2} y={y - h / 2} width={w / 4} height={h} fill="#ef3340" />
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="none" stroke={INK} strokeWidth={5} />
      </g>
    </Alive>
  );
};

/** A round pie (centre x, y, radius r) whose wedge of `share` 0..1 (drawn from the figure's own value, passed in by the
 *  caller as a fraction of the full turn) fills as `k` goes 0 → 1. */
export const Pie: React.FC<{ x: number; y: number; r: number; frac: number; k: number; base?: number; hit?: number }> = ({ x, y, r, frac, k, base = 1, hit }) => {
  if (base <= 0) return null;
  const a = Math.max(0.001, frac * Math.min(1, k)) * Math.PI * 2;
  const ex = x + r * Math.sin(a), ey = y - r * Math.cos(a);
  return (
    <Alive x={x} y={y} k={base} hit={hit} idle={0.3} shadow={r * 1.6}>
      <circle cx={x} cy={y} r={r} fill="#f4e9cf" stroke={INK} strokeWidth={STROKE} />
      {k > 0 ? <path d={`M${x} ${y} L${x} ${y - r} A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${ex} ${ey} Z`} fill="#7cc38a" stroke={INK} strokeWidth={5} /> : null}
    </Alive>
  );
};

/** A figure string like "23.2%" read as a fraction (0.232) to size a pie wedge; only reads the figure code made. */
export const pctOf = (fig: string | undefined): number => {
  const v = parseFloat((fig ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(v) ? Math.max(0, Math.min(1, v / 100)) : 0;
};

/** A framing that shows both Keralam and the Gulf. */
export const SEA: Cam = { c: [66.0, 18.5], ppd: 30 };
export const GULF_PINS: LL[] = [[55.3, 25.2], [54.4, 24.4], [58.4, 23.6], [51.5, 25.3]];
/** Screen points of Keralam and of a Gulf pin, for code drawn over the map. */
export const usePts = () => {
  const proj = useAt();
  return { ker: proj(CITY.Keralam!), gulf: GULF_PINS.map((g) => proj(g)) };
};

/** Screen pixels per degree of longitude at Keralam under the current camera (so screen-drawn things can keep their map size). */
export const usePpd = (): number => {
  const proj = useAt();
  const a = proj([76.4, 10.4]), b = proj([77.4, 10.4]);
  return a && b ? Math.abs(b[0] - a[0]) : 80;
};

/** A beat's props without the same-size pans MapBeat adds on params.camera keys given in seconds (for a beat whose own
 *  keys already move the camera on its words: the extra pans read as restless zooms). */
export const noPans = (p: SceneProps): SceneProps => ({ ...p, beat: { ...p.beat, params: { ...(p.beat.params as object), camera: [] } } } as SceneProps);


// ------------------------------------------------------------------ the world stage and the passports

/** A world framing: the point `c` [lon, lat] at screen (540, 860), `s` pixels per radian (Mercator). */
export type WCam = { c: LL; s: number };
const lerpW = (a: WCam, b: WCam, k: number): WCam => {
  const q = Math.max(0, Math.min(1, k));
  return { c: [a.c[0] + (b.c[0] - a.c[0]) * q, a.c[1] + (b.c[1] - a.c[1]) * q], s: Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * q) };
};
export const W = {
  usa: { c: [-97, 36], s: 900 },
  usaClose: { c: [-95, 37], s: 1150 },
  usaWide: { c: [-96, 35], s: 740 },
  usaNear: { c: [-97, 37.5], s: 1500 },
  world: { c: [-15, 30], s: 300 },
  atlantic: { c: [-10, 32], s: 360 },
  india: { c: [70, 22], s: 760 },
  indiaWorld: { c: [40, 24], s: 380 },
} satisfies Record<string, WCam>;

/** The world map (Mercator, all countries at 110m) with India drawn only by its official outline; the camera through
 *  word keys like MapBeat's. */
export const WorldBeat: React.FC<{ p: SceneProps; keys: [string | number, WCam, number?][]; colors?: (m: M) => Record<string, { fill: string; k?: number; trace?: number; lift?: number; flag?: string }>; india?: string; children?: (m: M) => React.ReactNode; source?: boolean }> = ({ p, keys, colors, india = INDIA_FILL, children, source }) => {
  const m = motion(p);
  const ks = keys.map(([e, c, d], i) => [typeof e === "number" ? e : m.at(e, 12 + i * 30), c, d] as [number, WCam, number?]);
  let f = ks[0]![1];
  for (let i = 1; i < ks.length; i++) { const d = ks[i]![2] ?? 23; f = lerpW(f, ks[i]![1], m.lerp([ks[i]![0] - 3, ks[i]![0] + d - 3], [0, 1], d > 23 ? (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x) : undefined)); }
  // same-size pans on the camera keys given in seconds (params.camera), as MapBeat does
  const secs = ((p.beat.params as { camera?: { sec?: number }[] }).camera ?? []).map((c) => c.sec ?? 0).filter((v) => v > 0);
  let pan = 0;
  secs.forEach((v, i) => { const k = Math.round(v * p.fps); pan += (i % 2 === 0 ? 1 : -0.8) * m.lerp([k - 3, k + 18], [0, 1]); });
  f = { c: [f.c[0] + pan * 2400 / f.s, f.c[1] + pan * 800 / f.s], s: f.s * (1 + 0.04 * pan) };
  const lat = f.c[1] - (100 / f.s) * (180 / Math.PI);
  return (
    <Stage p={p} bg="#0e2233" vignette={0.3}>
      <View zoom={1.01 + m.wave(80, 0.008)}>
        <WorldMap w={1080} h={1920} kind="flat" center={[f.c[0] + m.wave(150, 0.3), lat]} scale={f.s} detail="110m" hide={["India"]} land="#d6ccb4" sea="#173c57" border="#8a7f6a" colors={colors ? colors(m) : {}}>
          <IndiaOutline sheet={india} />
          {children ? children(m) : null}
        </WorldMap>
      </View>
      {source ? <SourceLine p={p} /> : null}
    </Stage>
  );
};

/** An Indian passport (centre x, y, `w` wide): navy cover with a gold emblem ring and gold lettering lines; `open` 0..1
 *  swings the cover open on its spine to show the pages. Our own drawing. */
export const Passport: React.FC<{ x: number; y: number; w: number; open?: number; k?: number; hit?: number; t: number; tone?: string }> = ({ x, y, w, open = 0, k = 1, hit, t, tone = "#1d2f6f" }) => {
  if (k <= 0) return null;
  const h = w * 1.4, o = Math.max(0, Math.min(1, open));
  const flap = Math.cos(Math.PI * o);
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.4}>
      <g transform={`rotate(${-6 + 2 * Math.sin(t / 20)} ${x} ${y})`}>
        <rect x={x - w / 2 + 10} y={y - h / 2 + 12} width={w} height={h} rx={w * 0.08} fill={INK} opacity={0.35} />
        {o > 0 ? <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={w * 0.06} fill="#f4efe2" stroke={INK} strokeWidth={5} /> : null}
        {o > 0 ? Array.from({ length: 6 }, (_, i) => <rect key={i} x={x - w * 0.36} y={y - h * 0.32 + i * h * 0.1} width={w * 0.72} height={6} rx={3} fill="#b9c3d6" />) : null}
        <g transform={`translate(${x - w / 2} 0) scale(${flap} 1) translate(${-(x - w / 2)} 0)`}>
          <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={w * 0.06} fill={flap > 0 ? tone : "#16244f"} stroke={INK} strokeWidth={6} />
          {flap > 0.2 ? (
            <g>
              <circle cx={x} cy={y - h * 0.05} r={w * 0.2} fill="none" stroke="#e7c35a" strokeWidth={6} />
              <circle cx={x} cy={y - h * 0.05} r={w * 0.08} fill="#e7c35a" />
              <rect x={x - w * 0.3} y={y - h * 0.36} width={w * 0.6} height={10} rx={5} fill="#e7c35a" />
              <rect x={x - w * 0.24} y={y + h * 0.26} width={w * 0.48} height={10} rx={5} fill="#e7c35a" />
            </g>
          ) : null}
        </g>
      </g>
    </Alive>
  );
};

/** A stack of passports (foot at x, y), `h` px tall, growing from 0 as `k` goes 0 → 1; navy booklets with gold edges. */
export const PassportStack: React.FC<{ x: number; y: number; h: number; k?: number; w?: number; hit?: number; out?: number; t: number; tone?: string }> = ({ x, y, h, k = 1, w = 120, hit, out, t, tone = "#1d2f6f" }) => {
  const hh = h * Math.max(0, Math.min(1, k));
  if (hh <= 2) return null;
  const n = Math.max(1, Math.round(hh / 22)), bh = hh / n;
  return (
    <Alive x={x} y={y - hh / 2} k={1} hit={hit} out={out} idle={0.2} shadow={w * 1.3}>
      <g data-probe="skip">
        {Array.from({ length: n }, (_, i) => (
          <rect key={i} x={x - w / 2 + (((i * 5) % 3) - 1) * 5} y={y - (i + 1) * bh} width={w} height={bh - 2} rx={4} fill={tone} stroke="#e7c35a" strokeWidth={3} />
        ))}
        <rect x={x - w / 2 - 3} y={y - hh - 3} width={w + 6} height={hh + 3} rx={6} fill="none" stroke={INK} strokeWidth={4} />
      </g>
    </Alive>
  );
};

/** A gold crown tag reading `text`, tipping off and falling as `tip` goes 0 → 1, a crack across it from `crack`. */
export const Crown: React.FC<{ x: number; y: number; text: string; k: number; tip?: number; t: number; hit?: number }> = ({ x, y, text, k, tip = 0, t, hit }) => {
  if (k <= 0) return null;
  const q = Math.max(0, Math.min(1, tip));
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.5}>
      <g transform={`translate(${q * 160} ${q * q * 520}) rotate(${q * 50} ${x} ${y})`} opacity={1 - Math.max(0, q - 0.7) / 0.3}>
        <path d={`M${x - 170} ${y + 30} L${x - 170} ${y - 70} L${x - 90} ${y - 20} L${x} ${y - 100} L${x + 90} ${y - 20} L${x + 170} ${y - 70} L${x + 170} ${y + 30} Z`} fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
        <rect x={x - 190} y={y + 20} width={380} height={96} rx={16} fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} />
        <Txt x={x} y={y + 70} size={58} fill={INK} weight={800}>{text}</Txt>
        {q > 0 ? <path d={`M${x - 40} ${y - 60} l 30 50 l -24 30 l 36 60`} fill="none" stroke={INK} strokeWidth={6} /> : null}
      </g>
    </Alive>
  );
};

/** A big '?' disc that bobs (centre x, y). */
export const Quest: React.FC<{ x: number; y: number; k: number; t: number; size?: number; text: string; hit?: number }> = ({ x, y, k, t, size = 160, text, hit }) => {
  if (k <= 0) return null;
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.6}>
      <circle cx={x} cy={y} r={size * 0.62} fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} />
      <Txt x={x} y={y + 6} size={size} fill={INK} weight={800}>{text}</Txt>
    </Alive>
  );
};
export { useAt };
export const fromPpd = (c: LL, ppd: number): WCam => ({ c, s: ppd * 57.3 });


// ------------------------------------------------------------------ animator pass (2026-12-23): living crowds and flags

/** A small passport held in a hand (local coords of a Folk at s = 1): navy with a gold emblem (Indian) turning on its
 *  spine to the other cover (`us` 0..1: a navy cover with red-and-white stripes, the US passport) as `us` crosses 0.5. */
const HeldPass: React.FC<{ us: number; glow: number }> = ({ us, glow }) => {
  const f = Math.cos(Math.PI * Math.max(0, Math.min(1, us)));
  const sx = Math.max(0.08, Math.abs(f));
  const isUs = f < 0;
  return (
    <g transform={`translate(30 -132) scale(${sx} 1)`}>
      {glow > 0 ? <rect x={-22} y={-27} width={44} height={54} rx={8} fill="#ffe27a" opacity={0.55 * glow} /> : null}
      <rect x={-15} y={-20} width={30} height={40} rx={4} fill={isUs ? "#24356e" : "#1d2f6f"} stroke={glow > 0.5 ? "#ffe27a" : INK} strokeWidth={glow > 0.5 ? 4 : 3} />
      {isUs ? (
        <g>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={-11} y={-14 + i * 7} width={22} height={3.5} fill={i % 2 ? "#ffffff" : "#d8323c"} />)}
          <rect x={-11} y={-14} width={10} height={10} fill="#3c4f9e" />
        </g>
      ) : (
        <g><circle cx={0} cy={-2} r={7} fill="none" stroke="#e7c35a" strokeWidth={2.5} /><circle cx={0} cy={-2} r={2.5} fill="#e7c35a" /><rect x={-9} y={-15} width={18} height={3} fill="#e7c35a" /></g>
      )}
    </g>
  );
};

/** One person of a passport crowd (feet at x, y): Folk's body with an arm that lifts a passport (`raise` 0..1). */
export const PassFolk: React.FC<{ x: number; y: number; t: number; s: number; tone: string; raise: number; us: number; glow: number; walk: number; face: number; seed: number; o?: number }> = ({
  x, y, t, s, tone, raise, us, glow, walk, face, seed, o = 1,
}) => {
  if (o <= 0) return null;
  const r = Math.max(0, Math.min(1, raise));
  const e = 1 - Math.pow(1 - r, 3);
  const step = Math.sin((t + seed * 5) / 2.4) * 9 * walk;
  const bob = walk > 0 ? Math.abs(Math.sin((t + seed * 5) / 2.4)) * 4 * walk : Math.sin((t + seed * 11) / 9) * 1.5;
  const blink = ((t + seed * 23) % 70) < 3;
  // the raised hand overshoots a little and settles, then waves the passport gently
  const over = r >= 1 ? Math.sin((t + seed * 7) / 6) * 3 : 0;
  const hx = 14 + (24 - 14) * e, hy = -40 + (-118 - -40) * e + over;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s * face} ${s})`} opacity={o}>
      <line x1={-7} y1={-26} x2={-7 - step} y2={0} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <line x1={7} y1={-26} x2={7 + step} y2={0} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <rect x={-17} y={-72} width={34} height={50} rx={13} fill={tone} stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-88} r={16} fill="#c98652" stroke={INK} strokeWidth={4} />
      {blink ? <line x1={2} y1={-90} x2={12} y2={-90} stroke={INK} strokeWidth={3} /> : <g><circle cx={4} cy={-90} r={2.8} fill={INK} /><circle cx={11} cy={-90} r={2.8} fill={INK} /></g>}
      <path d={glow > 0.5 ? "M2 -82 Q8 -76 13 -82" : "M3 -81 Q8 -78 12 -81"} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      <path d="M-14 -96 Q0 -112 14 -96" fill="#3b2a20" stroke={INK} strokeWidth={3} />
      <line x1={14} y1={-60} x2={hx} y2={hy} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {r > 0.05 ? <g transform={`translate(${hx - 24} ${hy + 118}) translate(30 -132) scale(${0.4 + 0.6 * e}) translate(-30 132)`}><HeldPass us={us} glow={glow} /></g> : null}
    </g>
  );
};

/** Which of `n` people are the kept share: `kept` of them, spread evenly through the crowd. */
export const isKept = (i: number, n: number, kept: number): boolean => Math.floor(((i + 1) * kept) / n) > Math.floor((i * kept) / n);

/** A crowd that holds up passports (feet round x, y, two loose rows of `n`): people drop in from frame `from`, raise their
 *  passports from `raiseAt` (a few frames apart), the others' passports flip to the other cover from `flipAt`, and on
 *  `split` 0..1 the kept ones gather left (glowing from `glowAt`) while the others walk to a column on the right
 *  (`dim` 0..1 fades them back). Positions are screen pixels. */
export const PassCrowd: React.FC<{ x: number; y: number; t: number; n: number; kept: number; from: number; s?: number; gap?: number;
  raiseAt?: number; flipAt?: number; split?: number; dim?: number; glowAt?: number; seed?: number; leftX?: number; rightX?: number; o?: number;
  /** only the kept ones raise a passport (the rest stand as they are) */ onlyKept?: boolean;
  /** a hop that ripples through the crowd from this frame (a cheer on a word) */ cheer?: number }> = ({
  x, y, t, n, kept, from, s = 1.5, gap = 54, raiseAt, flipAt, split = 0, dim = 0, glowAt, seed = 0, leftX = -250, rightX = 190, o = 1, onlyKept = false, cheer,
}) => {
  if (t < from || o <= 0) return null;
  const tones = ["#ffffff", "#ffcd3a", "#7fe3ff", "#f29e4c"];
  const keptIdx: number[] = [], otherIdx: number[] = [];
  for (let i = 0; i < n; i++) (isKept(i, n, kept) ? keptIdx : otherIdx).push(i);
  return (
    <g data-probe="skip" opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const row = i % 2, col = Math.floor(i / 2), cols = Math.ceil(n / 2);
        const bx = x + (col - (cols - 1) / 2) * gap * s + row * gap * s * 0.5, by = y + row * 20 * s;
        const u = Math.max(0, Math.min(1, (t - from - i * 3) / 9));
        if (u <= 0) return null;
        const land = u < 1 ? -(1 - u) * (1 - u) * 180 : -Math.abs(Math.sin((t - from - i * 3 - 9) / 2.2)) * 14 * Math.exp(-(t - from - i * 3 - 9) / 6);
        const kp = isKept(i, n, kept);
        const hu = cheer === undefined ? -1 : (t - cheer - col * 2) / 9;
        const hop = hu > 0 && hu < 1 ? -26 * s * Math.sin(Math.PI * hu) : 0;
        // target: kept ones in a tight group on the left, the others three rows deep on the right
        const j = kp ? keptIdx.indexOf(i) : otherIdx.indexOf(i);
        const tx = kp ? x + leftX + (Math.floor(j / 2) - (Math.ceil(keptIdx.length / 2) - 1) / 2) * gap * s * 0.95 + (j % 2) * gap * s * 0.45
          : x + rightX + ((j % 3) - 1) * gap * s * 0.95 + (Math.floor(j / 3) % 2) * gap * s * 0.3;
        const ty = kp ? y + (j % 2) * 22 * s : y - 70 * s + Math.floor(j / 3) * 26 * s;
        const sp = Math.max(0, Math.min(1, split * 1.35 - (i / n) * 0.35));
        const se = sp < 0.5 ? 2 * sp * sp : 1 - Math.pow(-2 * sp + 2, 2) / 2;
        const fx = bx + (tx - bx) * se, fy = by + (ty - by) * se;
        const moving = sp > 0 && sp < 1 ? 1 : 0;
        const raise = raiseAt === undefined || (onlyKept && !isKept(i, n, kept)) ? 0 : (t - raiseAt - i * 1.5) / 8;
        const us = !kp && flipAt !== undefined ? (t - flipAt - j * 1.2) / 8 : 0;
        const glow = kp && glowAt !== undefined ? Math.max(0, Math.min(1, (t - glowAt) / 8)) : 0;
        const op = kp ? 1 : 1 - 0.6 * dim;
        const face = moving ? (tx > bx ? 1 : -1) : (i % 2 ? -1 : 1);
        return <PassFolk key={i} x={fx} y={fy + land + hop} t={t} s={s} tone={tones[(i + seed) % tones.length]!} raise={raise} us={us} glow={glow} walk={moving} face={face} seed={i + seed} o={op} />;
      })}
    </g>
  );
};

/** A small flag on a pole planted on top of a stack (pole foot at x, y): the USA and Kuwait from the kit, the UAE drawn
 *  above, and simple drawings of the other Gulf flags; it waves, and springs up on `k`. */
export const PoleFlag: React.FC<{ x: number; y: number; name: string; k: number; t: number; w?: number }> = ({ x, y, name, k, t, w = 120 }) => {
  if (k <= 0) return null;
  const h = w * 0.62, s = Math.max(0, k);
  const fx = x + 4, fy = y - 150;
  const wave = Math.sin(t / 5) * 3;
  const simple = (bands: React.ReactNode) => <g transform={`translate(0 ${wave}) skewY(${wave / 2})`}>{bands}<rect x={fx} y={fy} width={w} height={h} fill="none" stroke={INK} strokeWidth={4} /></g>;
  let art: React.ReactNode;
  if (name === "United States of America" || name === "India" || name === "Kuwait") art = <FlagArt name={name} x={fx} y={fy} w={w} h={h} />;
  else if (name === "Saudi Arabia") art = simple(<g><rect x={fx} y={fy} width={w} height={h} fill="#006c35" /><path d={`M${fx + w * 0.22} ${fy + h * 0.4} q ${w * 0.1} -${h * 0.18} ${w * 0.2} 0 t ${w * 0.2} 0 t ${w * 0.18} 0`} fill="none" stroke="#ffffff" strokeWidth={5} /><line x1={fx + w * 0.2} y1={fy + h * 0.68} x2={fx + w * 0.8} y2={fy + h * 0.68} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" /></g>);
  else if (name === "Qatar") art = simple(<g><rect x={fx} y={fy} width={w} height={h} fill="#8a1538" /><path d={`M${fx} ${fy} h${w * 0.3} ${Array.from({ length: 9 }, (_, i) => `l${w * 0.08} ${h / 18} l-${w * 0.08} ${h / 18}`).join(" ")} h-${w * 0.3} Z`} fill="#ffffff" /></g>);
  else if (name === "Oman") art = simple(<g><rect x={fx} y={fy} width={w} height={h / 3} fill="#ffffff" /><rect x={fx} y={fy + h / 3} width={w} height={h / 3} fill="#db161b" /><rect x={fx} y={fy + h * 2 / 3} width={w} height={h / 3} fill="#008000" /><rect x={fx} y={fy} width={w * 0.28} height={h} fill="#db161b" /></g>);
  else if (name === "Bahrain") art = simple(<g><rect x={fx} y={fy} width={w} height={h} fill="#ce1126" /><path d={`M${fx} ${fy} h${w * 0.28} ${Array.from({ length: 5 }, () => `l${w * 0.1} ${h / 10} l-${w * 0.1} ${h / 10}`).join(" ")} h-${w * 0.28} Z`} fill="#ffffff" /></g>);
  else art = simple(<g><rect x={fx} y={fy} width={w} height={h / 3} fill="#00843d" /><rect x={fx} y={fy + h / 3} width={w} height={h / 3} fill="#ffffff" /><rect x={fx} y={fy + h * 2 / 3} width={w} height={h / 3} fill="#000000" /><rect x={fx} y={fy} width={w / 4} height={h} fill="#ef3340" /></g>);
  const sway = 3 * Math.sin(t / 9 + x / 50);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway}) translate(${-x} ${-y})`} data-probe="skip">
      <line x1={x} y1={y} x2={x} y2={fy - 6} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <circle cx={x} cy={fy - 8} r={7} fill="#ffcd3a" stroke={INK} strokeWidth={3} />
      {art}
    </g>
  );
};

/** A stack of passports that builds booklet by booklet (foot at x, y; `k` 0..1 of its full `h`): each booklet drops in
 *  from above and lands with a little squash, the stack shakes when the last one lands; a flag on its top (`flag`). */
export const DropStack: React.FC<{ x: number; y: number; h: number; k: number; w?: number; t: number; tone?: string; edge?: string; flag?: string; flagK?: number; hit?: number; out?: number; glow?: number }> = ({
  x, y, h, k, w = 130, t, tone = "#1d2f6f", edge = "#e7c35a", flag, flagK = 1, hit, out, glow = 0,
}) => {
  const q = Math.max(0, Math.min(1, k));
  if (q <= 0) return null;
  const bh = 24, n = Math.max(1, Math.round(h / bh));
  const shown = q * n;
  const full = Math.floor(shown), frac = shown - full;
  const top = y - Math.min(n, full + (frac > 0 ? 1 : 0)) * bh;
  const lastY = y - full * bh;
  return (
    <Alive x={x} y={y} k={1} hit={hit} out={out} idle={0.35} seed={`stack${Math.round(h)}${tone}`} shadow={w * 1.3}>
      <g data-probe="skip">
        {glow > 0 ? <rect x={x - w / 2 - 18} y={y - n * bh * q - 18} width={w + 36} height={n * bh * q + 22} rx={18} fill="#ffe27a" opacity={0.35 * glow} /> : null}
        {Array.from({ length: Math.min(n, full) }, (_, i) => (
          <rect key={i} x={x - w / 2 + (((i * 5) % 3) - 1) * 4} y={y - (i + 1) * bh} width={w} height={bh - 3} rx={4} fill={tone} stroke={edge} strokeWidth={3} />
        ))}
        {frac > 0 && full < n ? (
          <rect x={x - w / 2} y={lastY - bh - (1 - frac) * (1 - frac) * 160} width={w} height={bh - 3} rx={4} fill={tone} stroke={edge} strokeWidth={3} />
        ) : null}
        <rect x={x - w / 2 - 3} y={Math.min(top, lastY) - 3} width={w + 6} height={y - Math.min(top, lastY) + 3} rx={6} fill="none" stroke={INK} strokeWidth={4} />
      </g>
      {flag ? <PoleFlag x={x} y={lastY} name={flag} k={flagK} t={t} w={Math.min(130, w * 0.95)} /> : null}
    </Alive>
  );
};

/** A big hand-drawn red cross that strikes on (two strokes) as `k` goes 0 → 1 (centre x, y, half-size r). */
export const Strike: React.FC<{ x: number; y: number; r: number; k: number; t: number }> = ({ x, y, r, k, t }) => {
  if (k <= 0) return null;
  const a = Math.max(0, Math.min(1, k * 2)), b = Math.max(0, Math.min(1, k * 2 - 1));
  const L = r * 2.9;
  const j = Math.sin(t / 3) * 1.5;
  return (
    <g data-probe="skip" transform={`translate(${j} 0)`}>
      <path d={`M${x - r} ${y - r} L${x + r} ${y + r}`} stroke={INK} strokeWidth={34} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - a)} opacity={0.5} />
      <path d={`M${x - r} ${y - r} L${x + r} ${y + r}`} stroke="#e8322c" strokeWidth={24} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - a)} />
      {b > 0 ? <path d={`M${x + r} ${y - r} L${x - r} ${y + r}`} stroke={INK} strokeWidth={34} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - b)} opacity={0.5} /> : null}
      {b > 0 ? <path d={`M${x + r} ${y - r} L${x - r} ${y + r}`} stroke="#e8322c" strokeWidth={24} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - b)} /> : null}
    </g>
  );
};

/** A label pill in screen pixels (centre x, y) that pops in on `k`, readable on a phone. */
export const Pill: React.FC<{ x: number; y: number; text: string; k: number; hit?: number; out?: number; size?: number; bg?: string; fg?: string }> = ({ x, y, text, k, hit, out, size = 56, bg = "#fffaf0", fg = INK }) => {
  if (k <= 0 || !text) return null;
  const w = text.length * size * 0.5 + size * 1.2, h = size * 1.55;
  return (
    <Alive x={x} y={y + h / 2} k={k} hit={hit} out={out} idle={0.3}>
      <rect x={x - w / 2 + 6} y={y - h / 2 + 8} width={w} height={h} rx={h / 2} fill={INK} opacity={0.3} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={bg} stroke={INK} strokeWidth={STROKE} />
      <Txt x={x} y={y + 2} size={size} fill={fg} weight={800}>{text}</Txt>
    </Alive>
  );
};

/** Little passports flying along an arc from a to b (tumbling), from frame `from` for `dur` frames, `n` in flight. */
export const PassStream: React.FC<{ a: [number, number]; b: [number, number]; from: number; t: number; dur?: number; n?: number; bend?: number; s?: number }> = ({ a, b, from, t, dur = 60, n = 6, bend = -120, s = 1 }) => {
  if (t < from || t > from + dur + 24) return null;
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const u = (t - from - (i * dur) / n) / 24;
        if (u < 0 || u > 1) return null;
        const [x, y] = arcPt(a, b, u, bend);
        const flip = Math.cos((t + i * 7) / 4);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin((t + i * 9) / 5) * 25}) scale(${s * Math.max(0.3, Math.abs(flip))} ${s})`}>
            <rect x={-20} y={-27} width={40} height={54} rx={5} fill="#1d2f6f" stroke="#e7c35a" strokeWidth={3} />
            <circle cx={0} cy={-2} r={9} fill="none" stroke="#e7c35a" strokeWidth={3} />
          </g>
        );
      })}
    </g>
  );
};
