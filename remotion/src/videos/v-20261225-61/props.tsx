import React, { useId } from "react";
import { INK, STROKE, SourceLine, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { useAt } from "../../flat/map";
import { CoastSurf, IndiaMap, SeaRipples, type StateFx } from "../../flat/india";
import type { SceneProps } from "../../scenes/kit";

export type LL = [number, number];
export type M = ReturnType<typeof motion>;
/** A framing: the point `c` sits at screen (540, 860); `ppd` = pixels per degree. */
export type Cam = { c: LL; ppd: number };

export const BG = "#0f1424";
/** Each film language's home states and its marquee colour (the brightest for the story's subject, Telugu). */
export const HINDI = ["Uttar Pradesh", "Bihar", "Madhya Pradesh", "Rajasthan", "Haryana", "Delhi", "Uttarakhand", "Himachal Pradesh", "Jharkhand", "Chhattisgarh"];
export const TELUGU = ["Andhra Pradesh", "Telangana"];
export const COLOUR: Record<string, string> = {
  "Uttar Pradesh": "#e9a23b", Bihar: "#f0b54a", "Madhya Pradesh": "#e39233", Rajasthan: "#f2c35b", Haryana: "#eaa944", Delhi: "#f5c86a",
  Uttarakhand: "#e8b04f", "Himachal Pradesh": "#f1bd5c", Jharkhand: "#e59d3e", Chhattisgarh: "#eeb24d",
  "Tamil Nadu": "#e0554a", Karnataka: "#9b6fd6", "Andhra Pradesh": "#ffd23f", Telangana: "#ffb81c",
};
export const CITY: Record<string, LL> = {
  Delhi: [77.21, 28.61], Lucknow: [80.95, 26.85], Patna: [85.14, 25.6], Jaipur: [75.79, 26.91], Bhopal: [77.41, 23.26],
  Chennai: [80.27, 13.08], Madurai: [78.12, 9.93], Bengaluru: [77.59, 12.97], Hyderabad: [78.47, 17.39], Vijayawada: [80.65, 16.51],
  Mumbai: [72.88, 19.08], Kolkata: [88.36, 22.57],
};
export const C = {
  north: { c: [80.4, 25.2], ppd: 54 },
  northWide: { c: [80.6, 23.4], ppd: 40 },
  india: { c: [81.0, 21.0], ppd: 34 },
  south: { c: [78.6, 14.0], ppd: 62 },
  southWide: { c: [79.0, 16.0], ppd: 44 },
  tn: { c: [78.4, 11.2], ppd: 92 },
  telugu: { c: [79.4, 16.8], ppd: 80 },
  teluguClose: { c: [79.4, 16.6], ppd: 96 },
  ka: { c: [76.6, 14.2], ppd: 70 },
} satisfies Record<string, Cam>;
/** The hook's opening framing and the 'नंबर दो' sign's anchor (Tamil Nadu); the loop ends on exactly this. */
export const HOOK_CAM: Cam = { c: [80.0, 19.6], ppd: 40 };
export const SIGN_AT: LL = [78.6, 11.2];
/** Where the sign hangs at rest, over the dark south (its top edge a little above this point). */
export const SIGN_REST: LL = [78.8, 18.6];
/** A percent figure string from params ("35.2%") as a number, for a bar's height only (never shown). */
export const pctOf = (fig: string | undefined): number => {
  const v = parseFloat((fig ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(v) ? v : 0;
};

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
          <rect x={-150} y={-42} width={300} height={84} rx={12} fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} />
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
        <IndiaMap w={1080} h={1920} frame={toFrame(cam)} states={states(m)} dim={0.74} sheet="#4a4466">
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
/** A big question mark that drops in and wobbles (centre x, y). */
export const Quest: React.FC<{ x: number; y: number; k: number; t: number; size?: number; text: string }> = ({ x, y, k, t, size = 200, text }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y - (1 - Math.min(1, k)) * 120}) rotate(${6 * Math.sin(t / 9)}) scale(${Math.min(1.08, k)})`} opacity={Math.min(1, k * 2)}>
      <circle r={size * 0.62} fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={6} size={size} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};
/** A curved arrow from (x1, y1) to (x2, y2) drawn on as `k` goes 0 → 1, bulging `bend` px. */
export const Arc: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; bend?: number; color?: string; dash?: boolean }> = ({ x1, y1, x2, y2, k, bend = -160, color = "#ffe27a", dash = false }) => {
  if (k <= 0) return null;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + bend;
  const len = Math.hypot(x2 - x1, y2 - y1) * 1.3;
  const kk = Math.min(1, k);
  const ex = (1 - kk) * (1 - kk) * x1 + 2 * (1 - kk) * kk * mx + kk * kk * x2, ey = (1 - kk) * (1 - kk) * y1 + 2 * (1 - kk) * kk * my + kk * kk * y2;
  const tx = 2 * (1 - kk) * (mx - x1) + 2 * kk * (x2 - mx), ty = 2 * (1 - kk) * (my - y1) + 2 * kk * (y2 - my);
  const a = Math.atan2(ty, tx) * 57.3;
  return (
    <g data-probe="skip">
      <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" strokeDasharray={dash ? "1 26" : `${len}`} strokeDashoffset={dash ? 0 : len * (1 - kk)} opacity={dash ? kk : 1} />
      <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeDasharray={dash ? "1 26" : `${len}`} strokeDashoffset={dash ? 0 : len * (1 - kk)} opacity={dash ? kk : 1} />
      {!dash ? <path d="M-26 -18 L8 0 L-26 18 Z" transform={`translate(${ex} ${ey}) rotate(${a})`} fill={color} stroke={INK} strokeWidth={4} /> : null}
    </g>
  );
};
/** Sparks bursting from (x, y) from frame `at`: hot bits flung up on arcs, cooling from yellow to red as they fall. */
export const Sparks: React.FC<{ x: number; y: number; at: number; t: number; n?: number; spread?: number; seed?: number }> = ({ x, y, at, t, n = 16, spread = 260, seed = 2 }) => {
  if (t < at) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const h = (a: number) => { const v = Math.sin((i + 1) * 91.17 + seed * 13.7 + a * 7.31) * 24634.6345; return v - Math.floor(v); };
    const t0 = at + h(1) * 10, u = (t - t0) / (18 + h(2) * 10);
    if (u < 0 || u > 1) continue;
    const vx = (h(3) - 0.5) * spread * 2, vy = -(200 + h(4) * 260);
    const px = x + vx * u, py = y + vy * u + 520 * u * u;
    out.push(<circle key={i} cx={px} cy={py} r={(10 + h(5) * 9) * (1 - 0.5 * u)} fill={u < 0.5 ? "#ffe27a" : "#ff8c2a"} stroke={INK} strokeWidth={2} opacity={1 - u * u} />);
  }
  return <g data-probe="skip">{out}</g>;
};

// ------------------------------------------------------------------ the cinema pieces (our own drawings, no logos)

/** Bulbs chasing round a rectangle (x, y top-left, w, h): every third bulb bright, the pattern stepping with `t`. */
const Bulbs: React.FC<{ x: number; y: number; w: number; h: number; t: number; on: number; gap?: number; color?: string }> = ({ x, y, w, h, t, on, gap = 34, color = "#ffe08a" }) => {
  const per = 2 * (w + h), n = Math.floor(per / gap), out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    let d = (i / n) * per, bx = x, by = y;
    if (d < w) bx = x + d; else if ((d -= w) < h) { bx = x + w; by = y + d; } else if ((d -= h) < w) { bx = x + w - d; by = y + h; } else { by = y + h - (d - w); }
    const bright = (i + Math.floor(t / 3)) % 3 === 0;
    const o = on * (bright ? 1 : 0.35);
    out.push(<circle key={i} cx={bx} cy={by} r={bright ? 8 : 6} fill={color} opacity={o} />);
  }
  return <g data-probe="skip">{out}</g>;
};

/** A cinema marquee on two posts (the posts' foot at x, y): a dark board with chasing bulbs, the language's name and,
 *  from `figAt`, its figure (params) rolling up. `on` 0..1 lights the bulbs; `dim` darkens a marquee that lost. */
export const Marquee: React.FC<{ x: number; y: number; t: number; name: string; fig?: string; k: number; on?: number; figAt?: number; hit?: number; out?: number;
  tone?: string; s?: number; dim?: number; size?: number }> = ({ x, y, t, name, fig, k, on = 1, figAt, hit, out, tone = "#ffb81c", s = 1, dim = 0, size = 52 }) => {
  if (k <= 0) return null;
  const fs = size, ff = Math.round(size * 1.25);
  const w = Math.max(360, textW(name, fs) + 90, fig ? fig.length * ff * 0.6 + 90 : 0);
  const h = fig ? fs + ff + 80 : fs + 70;
  const top = y - 90 - h;
  const roll = figAt === undefined ? 1 : Math.max(0, Math.min(1, (t - figAt) / 30));
  const lit = on * (1 - 0.7 * dim);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
      <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.3}>
        <circle cx={x} cy={top + h / 2} r={w * 0.62} fill={tone} opacity={0.22 * lit + 0.04 * Math.sin(t / 5)} data-probe="skip" />
        <rect x={x - w / 2 + 40} y={top + h - 10} width={16} height={100} fill={INK} />
        <rect x={x + w / 2 - 56} y={top + h - 10} width={16} height={100} fill={INK} />
        <rect x={x - w / 2 + 10} y={top + 12} width={w} height={h} rx={18} fill={INK} opacity={0.4} />
        <rect x={x - w / 2} y={top} width={w} height={h} rx={18} fill="#1c1630" stroke={tone} strokeWidth={8} />
        <rect x={x - w / 2 + 22} y={top + 22} width={w - 44} height={h - 44} rx={10} fill="#fff4d6" opacity={0.08 + 0.12 * lit} />
        <Bulbs x={x - w / 2 + 12} y={top + 12} w={w - 24} h={h - 24} t={t} on={lit} />
        <Txt x={x} y={top + 40 + fs * 0.5} size={fs} fill={lit > 0.3 ? "#fff4d6" : "#a79fb8"} weight={800}>{name}</Txt>
        {fig && t >= (figAt ?? -1) ? (roll >= 1
          ? <Txt x={x} y={top + 56 + fs + ff * 0.5} size={ff} fill={tone} weight={800}>{fig}</Txt>
          : <RollFig x={x} y={top + 56 + fs + ff * 0.5} size={ff} fig={fig} r={roll} fill={tone} />) : null}
      </Alive>
    </g>
  );
};

/** The "number two" sign hanging on two chains from above (its top edge at x, y): it swings in from `at`, the swing
 *  dying away and a little sway left; a '?' card hangs under it while `q` > 0. */
export const NumSign: React.FC<{ x: number; y: number; t: number; at: number; text: string; q?: string; qk?: number; k?: number; hit?: number; s?: number; qs?: number }> = ({ x, y, t, at, text, q, qk = 0, k = 1, hit, s = 1, qs = 1 }) => {
  if (t < at - 1 || k <= 0) return null;
  const drop = Math.min(1, (t - at) / 10), e = 1 - Math.pow(1 - drop, 3);
  const sw = 14 * Math.sin((t - at) / 4) * Math.exp(-(t - at) / 22) + 3 * Math.sin(t / 16);
  const fs = 64, w = textW(text, fs) + 110, h = 130;
  const yy = y - 500 * (1 - e);
  return (
    <g transform={`translate(${x} ${yy}) rotate(${sw}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <Alive x={0} y={0} hit={hit} idle={0.2}>
        <line x1={-w / 2 + 40} y1={-420} x2={-w / 2 + 40} y2={0} stroke="#cfc6b0" strokeWidth={6} strokeDasharray="14 8" />
        <line x1={w / 2 - 40} y1={-420} x2={w / 2 - 40} y2={0} stroke="#cfc6b0" strokeWidth={6} strokeDasharray="14 8" />
        <rect x={-w / 2 + 8} y={10} width={w} height={h} rx={20} fill={INK} opacity={0.4} />
        <rect x={-w / 2} y={0} width={w} height={h} rx={20} fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} />
        <Txt x={0} y={h / 2} size={fs} fill={INK} weight={800}>{text}</Txt>
        {q && qk > 0 ? (
          <g transform={`translate(0 ${h + 30 + 70 * qs}) scale(${Math.min(1.06, qk) * qs})`} opacity={Math.min(1, qk * 2)}>
            <line x1={0} y1={-(30 + 70 * qs) / qs} x2={0} y2={-60} stroke="#cfc6b0" strokeWidth={6} />
            <circle r={70} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
            <Txt x={0} y={4} size={90} fill={INK} weight={800}>{q}</Txt>
          </g>
        ) : null}
      </Alive>
    </g>
  );
};

/** A stack of ticket rolls standing on the map (foot at x, y), rising to `h` px as `k` goes 0 → 1; each roll a striped
 *  cylinder; the figure (params) on a tag at its top. `cut` 0..1 lifts its top `cutH` px off as a gold block. */
export const Stack: React.FC<{ x: number; y: number; h: number; k: number; t: number; tone?: string; fig?: string; name?: string; w?: number; hit?: number; out?: number; figSize?: number; nameSize?: number }> = ({ x, y, h, k, t, tone = "#ffd23f", fig, name, w = 150, hit, out, figSize = 54, nameSize = 48 }) => {
  if (k <= 0) return null;
  const H = h * Math.min(1, k), roll = 46, n = Math.ceil(H / roll);
  const rolls: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const ry = y - (i + 1) * roll, hh = Math.min(roll, H - i * roll);
    rolls.push(
      <g key={i}>
        <rect x={x - w / 2} y={y - i * roll - hh} width={w} height={hh} fill={i % 2 ? tone : shadeHex(tone, -0.12)} stroke={INK} strokeWidth={4} />
        {hh >= roll - 1 ? <ellipse cx={x} cy={ry} rx={w / 2} ry={11} fill={shadeHex(tone, 0.18)} stroke={INK} strokeWidth={4} /> : null}
      </g>,
    );
  }
  const topY = y - H;
  return (
    <Alive x={x} y={y} hit={hit} out={out} idle={0.2}>
      <ellipse cx={x + 16} cy={y + 6} rx={w * 0.62} ry={16} fill={INK} opacity={0.35} />
      {rolls}
      {name ? <Txt x={x} y={y + nameSize + 4} size={nameSize} fill="#fff4d6" weight={800} stroke={INK}>{name}</Txt> : null}
      {fig && k >= 0.95 ? (
        <g transform={`translate(${x} ${topY - figSize * 1.3 + 4 * Math.sin(t / 9)})`}>
          <rect x={-textW(fig, figSize) / 2 - 30} y={-figSize * 0.78} width={textW(fig, figSize) + 60} height={figSize * 1.56} rx={14} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
          <Txt x={0} y={0} size={figSize} fill="#b3261e" weight={800}>{fig}</Txt>
        </g>
      ) : null}
    </Alive>
  );
};

/** A lighter or darker shade of a #rrggbb colour (amt -1..1). */
export const shadeHex = (hex: string, amt: number): string => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `#${c.map((v) => Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt)).toString(16).padStart(2, "0")).join("")}`;
};

/** A theatre curtain (screen rect x, y, w, h) in red velvet folds; `open` 0 → 1 pulls it up and off; it shivers on `t`. */
export const Curtain: React.FC<{ x: number; y: number; w: number; h: number; open: number; t: number; shiver?: number }> = ({ x, y, w, h, open, t, shiver = 0 }) => {
  if (open >= 1) return null;
  const up = h * Math.pow(Math.max(0, open), 1.6), folds = 7, fw = w / folds;
  return (
    <g>
      {Array.from({ length: folds }, (_, i) => {
        const wob = shiver * 10 * Math.sin(t / 2.5 + i);
        const fx = x + i * fw + wob * 0.3, fh = h - up - (i % 2 ? 10 : 0) + wob;
        return <path key={i} d={`M${fx} ${y} L${fx + fw} ${y} L${fx + fw - 8} ${y + fh} Q${fx + fw / 2} ${y + fh + 26} ${fx + 8} ${y + fh} Z`} fill={i % 2 ? "#a3172e" : "#c2273a"} stroke={INK} strokeWidth={4} />;
      })}
      <rect x={x - 20} y={y - 40} width={w + 40} height={56} rx={12} fill="#7a0f22" stroke={INK} strokeWidth={STROKE} />
      <path d={`M${x - 10} ${y + 10} Q${x + w / 2} ${y + 80} ${x + w + 10} ${y + 10}`} fill="none" stroke="#ffcd3a" strokeWidth={8} />
    </g>
  );
};

/** A film reel (centre x, y, radius r) spinning with `t`, a strip of film trailing to the left; `tag` on a pill under it. */
export const Reel: React.FC<{ x: number; y: number; r?: number; t: number; k: number; tag?: string; hit?: number; out?: number }> = ({ x, y, r = 110, t, k, tag, hit, out }) => {
  if (k <= 0) return null;
  const a = t * 6;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.3}>
      <path d={`M${x} ${y + r * 0.9} C ${x - r * 1.4} ${y + r * 1.2}, ${x - r * 2} ${y + r * 0.2}, ${x - r * 2.8} ${y + r * 0.6}`} fill="none" stroke="#2b2438" strokeWidth={46} />
      <path d={`M${x} ${y + r * 0.9} C ${x - r * 1.4} ${y + r * 1.2}, ${x - r * 2} ${y + r * 0.2}, ${x - r * 2.8} ${y + r * 0.6}`} fill="none" stroke="#e8e0cc" strokeWidth={10} strokeDasharray="12 14" strokeDashoffset={-t * 4} />
      <g transform={`translate(${x} ${y}) rotate(${a})`}>
        <circle r={r} fill="#8d93a6" stroke={INK} strokeWidth={STROKE} />
        <circle r={r * 0.82} fill="#5c627a" />
        {[0, 60, 120, 180, 240, 300].map((d) => <circle key={d} cx={r * 0.5 * Math.cos(d * Math.PI / 180)} cy={r * 0.5 * Math.sin(d * Math.PI / 180)} r={r * 0.2} fill="#1d1a2b" />)}
        <circle r={r * 0.16} fill="#d9dde8" stroke={INK} strokeWidth={4} />
      </g>
      {tag ? (
        <g transform={`translate(${x} ${y + r + 64})`}>
          <rect x={-textW(tag, 50) / 2 - 28} y={-38} width={textW(tag, 50) + 56} height={76} rx={38} fill={INK} />
          <Txt x={0} y={0} size={50} fill="#fff4d6" weight={800}>{tag}</Txt>
        </g>
      ) : null}
    </Alive>
  );
};

/** Paper tickets flying from screen points `from` into (tx, ty), each on its own arc and spin, from frame `at`. */
export const FlyTickets: React.FC<{ from: [number, number][]; tx: number; ty: number; at: number; t: number; dur?: number; tone?: string; s?: number }> = ({ from, tx, ty, at, t, dur = 26, tone = "#ffe08a", s = 1 }) => {
  if (t < at) return null;
  return (
    <g data-probe="skip">
      {from.map(([fx, fy], i) => {
        const u = (t - at - i * 2) / dur;
        if (u <= 0 || u >= 1) return null;
        const e = 1 - Math.pow(1 - u, 2);
        const x = fx + (tx - fx) * e, y = fy + (ty - fy) * e - 220 * Math.sin(Math.PI * e);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(i * 47 + t * 9) % 360}) scale(${s})`} opacity={1 - Math.max(0, (u - 0.85) / 0.15)}>
            <rect x={-34} y={-18} width={68} height={36} rx={5} fill={tone} stroke={INK} strokeWidth={4} />
            <line x1={10} y1={-18} x2={10} y2={18} stroke={INK} strokeWidth={3} strokeDasharray="4 4" />
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ shared helpers for the beats

/** The Hindi-language states lit gold (k 0..1 fades them in); `paintAt` brushes them in one after another. */
export const hindiStates = (m: M, k = 1, paintAt?: number): Record<string, StateFx> =>
  Object.fromEntries(HINDI.map((n, i) => [n, paintAt === undefined
    ? { fill: COLOUR[n]!, k }
    : { fill: COLOUR[n]!, k, trace: m.lerp([paintAt + i * 2, paintAt + i * 2 + 16], [0, 1]), lift: 0.35 * m.pulse(paintAt + i * 2 + 6, 12) }]));

/** A theatre curtain hung over the box between two map points (north-west and south-east corners, [lon, lat]). */
export const MapCurtain: React.FC<{ nw: LL; se: LL; open: number; t: number; shiver?: number }> = ({ nw, se, open, t, shiver }) => {
  const proj = useAt();
  const a = proj(nw), b = proj(se);
  if (!a || !b) return null;
  return <Curtain x={a[0]} y={a[1]} w={b[0] - a[0]} h={b[1] - a[1]} open={open} t={t} shiver={shiver} />;
};
/** The two Telugu states' box on the map, for the curtain. */
export const TEL_NW: LL = [76.6, 20.2], TEL_SE: LL = [84.9, 12.5];

/** A ticket window (a little booth) at screen x, y (its foot): a lit hatch that slides open on `open`. */
export const Window: React.FC<{ x: number; y: number; open: number; tag?: string; t: number; k?: number; s?: number }> = ({ x, y, open, tag, t, k = 1, s = 1 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-130} y={-250} width={260} height={250} rx={14} fill="#6d4ba8" stroke={INK} strokeWidth={STROKE} />
      <path d="M-150 -250 L150 -250 L120 -300 L-120 -300 Z" fill="#c2273a" stroke={INK} strokeWidth={STROKE} />
      <rect x={-90} y={-200} width={180} height={110} rx={8} fill="#ffe9a8" opacity={0.85 + 0.1 * Math.sin(t / 4)} stroke={INK} strokeWidth={4} />
      <rect x={-90} y={-200} width={180} height={110 * (1 - Math.max(0, Math.min(1, open)))} rx={8} fill="#4a3474" stroke={INK} strokeWidth={4} />
      <rect x={-110} y={-80} width={220} height={22} rx={6} fill="#3b2a5e" />
      {tag !== undefined ? (
        <g transform="translate(0 -350)">
          <rect x={-Math.max(100, tag.length * 20 + 44)} y={-42} width={Math.max(200, tag.length * 40 + 88)} height={84} rx={42} fill={INK} />
          <Txt x={0} y={0} size={Math.max(48, 58 / s)} fill="#fff4d6" weight={800}>{tag || "  "}</Txt>
        </g>
      ) : null}
    </g>
  );
};

/** The 'नंबर दो' sign hung at a map point `rest` (its top edge `restDy` px above it), dropping by `drop` 0..1 to hang just
 *  above `down` (top edge `downDy` above it): the screen point is eased between the two projections, so it follows the map. */
export const SignAt: React.FC<{ rest: LL; restDy: number; down?: LL; downDy?: number; drop?: number; t: number; at: number; text: string; q?: string; qk?: number; k?: number; hit?: number; s?: number; qs?: number }> = ({
  rest, restDy, down, downDy = 0, drop = 0, ...sign
}) => {
  const proj = useAt();
  const a = proj(rest), b = down ? proj(down) : null;
  if (!a) return null;
  const ax = a[0], ay = a[1] - restDy;
  const bx = b ? b[0] : ax, by = b ? b[1] - downDy : ay;
  const d = Math.max(0, Math.min(1, drop));
  return <NumSign x={ax + (bx - ax) * d} y={ay + (by - ay) * d} {...sign} />;
};
