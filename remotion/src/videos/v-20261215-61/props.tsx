// Shared pieces for "Ambani ab number 1 nahin? Har state ka sabse ameer" (India Maps, every_state, Har State Ka #2):
// India's official map; each rich person's home state paints on its word and their real photo (Commons) stands on
// their city with a board carrying their name (params.labels) and their Hurun 2026 figure (params.fig). A gold
// crown leaves Ambani's head in the hook and lands on Adani's in the payoff. No figure is typed here.
import React, { useId } from "react";
import { INK, STROKE, SourceLine, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { useAt } from "../../flat/map";
import { CoastSurf, IndiaMap, SeaRipples, type StateFx } from "../../flat/india";
import { Photo, PhotoHead } from "../../studio/photo";
import type { SceneProps } from "../../scenes/kit";

export type LL = [number, number];
export type M = ReturnType<typeof motion>;
/** A framing: the point `c` sits at screen (540, 860); `ppd` = pixels per degree. */
export type Cam = { c: LL; ppd: number };

export const BG = "#24161a";
export const COLOUR: Record<string, string> = {
  Maharashtra: "#f07b3f", Karnataka: "#e8453c", "NCT of Delhi": "#ffc43d", Delhi: "#ffc43d", Gujarat: "#f2b134",
};
export const CITY: Record<string, LL> = {
  Mumbai: [72.88, 19.08], Pune: [73.86, 18.52], Bengaluru: [77.59, 12.97], Delhi: [77.21, 28.61], Ahmedabad: [72.57, 23.02],
};

export const C = {
  hook0: { c: [74.6, 19.3], ppd: 105 },
  hookClose: { c: [73.5, 19.4], ppd: 128 },
  maha: { c: [74.4, 20.2], ppd: 100 },
  mumbaiClose: { c: [73.3, 19.2], ppd: 132 },
  mahaWide: { c: [74.8, 19.6], ppd: 92 },
  pune: { c: [74.2, 18.8], ppd: 125 },
  south: { c: [76.2, 15.6], ppd: 72 },
  blr: { c: [77.2, 13.4], ppd: 118 },
  north: { c: [78.2, 22.5], ppd: 46 },
  delhi: { c: [77.4, 28.5], ppd: 92 },
  delhiClose: { c: [77.3, 28.7], ppd: 120 },
  west: { c: [73.6, 23.4], ppd: 64 },
  gujarat: { c: [71.9, 22.7], ppd: 95 },
  amd: { c: [72.7, 23.1], ppd: 122 },
  amdMed: { c: [73.3, 22.6], ppd: 100 },
  india: { c: [80.5, 23.5], ppd: 38 },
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

/** A gold crown (its foot at x, y), `s` wide, tilted `rot` degrees. */
export const Crown: React.FC<{ x: number; y: number; s?: number; rot?: number; k?: number; hit?: number; t: number }> = ({ x, y, s = 150, rot = 0, k = 1, hit, t }) => {
  if (k <= 0) return null;
  const h = s * 0.62;
  const glint = 0.5 + 0.5 * Math.sin(t / 7);
  return (
    <Alive x={x} y={y} k={k} hit={hit} idle={0.4} ring={hit !== undefined ? "#ffe27a" : false} ringR={s * 0.6}>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s / 150})`}>
        <path d="M-75 0 L-75 -60 L-42 -28 L0 -93 L42 -28 L75 -60 L75 0 Z" fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
        <rect x={-75} y={-16} width={150} height={16} fill="#e8a31c" stroke={INK} strokeWidth={4} />
        {[-75, 0, 75].map((cx, i) => <circle key={i} cx={cx} cy={i === 1 ? -93 : -60} r={11} fill="#fff3b0" stroke={INK} strokeWidth={4} />)}
        <circle cx={-38} cy={-30} r={8} fill="#e8453c" stroke={INK} strokeWidth={3} />
        <circle cx={38} cy={-30} r={8} fill="#2fb5a5" stroke={INK} strokeWidth={3} />
        <circle cx={0} cy={-38} r={10} fill="#3d8bd9" stroke={INK} strokeWidth={3} />
        <path d="M-55 -12 L-20 -12" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.4 + 0.5 * glint} />
      </g>
      <g transform={`translate(${x} ${y - h * 1.6})`} opacity={glint * 0.9}>
        <path d={`M0 -${s * 0.12} L${s * 0.03} 0 L0 ${s * 0.12} L-${s * 0.03} 0 Z`} fill="#fffbe0" />
        <path d={`M-${s * 0.12} 0 L0 ${s * 0.03} L${s * 0.12} 0 L0 -${s * 0.03} Z`} fill="#fffbe0" />
      </g>
    </Alive>
  );
};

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

/** A real person (their Commons cut-out) standing on the pin at x, y, `s` tall, with their board under the pin. */
export const Person: React.FC<{ photo: string; x: number; y: number; s?: number; k: number; hit?: number; out?: number; t: number; dx?: number; head?: boolean; idle?: number }> = ({ photo, x, y, s = 380, k, hit, out, t, dx = 0, head = false, idle = 0.5 }) => {
  if (k <= 0) return null;
  const rise = (1 - Math.min(1, k)) * 140;
  return (
    <Alive x={x + dx} y={y} k={k} hit={hit} out={out} idle={idle} shadow={s * 0.55}>
      <g transform={`translate(${x + dx} ${y - 10 + rise})`} opacity={Math.min(1, k * 2)}>
        {head ? <g transform={`translate(0 ${-(s / 3.5) * 1.15})`}><PhotoHead name={photo} r={s / 3.5} /></g> : <Photo name={photo} s={s} t={t / 30} />}
      </g>
    </Alive>
  );
};

/** The Hurun list as a hanging paper scroll (screen pixels, its top middle at x, y), unrolling with `k`. */
export const Scroll: React.FC<{ x: number; y: number; title: string; k: number; hit?: number; mark?: number }> = ({ x, y, title, k, hit, mark = -1 }) => {
  if (k <= 0) return null;
  const w = 380, full = 380, h = full * Math.min(1, k);
  return (
    <Alive x={x} y={y} k={1} hit={hit} idle={0.3}>
      <rect x={x - w / 2 + 8} y={y + 10} width={w} height={h} fill={INK} opacity={0.3} />
      <rect x={x - w / 2} y={y} width={w} height={h} fill="#fbf1d8" stroke={INK} strokeWidth={STROKE} />
      <rect x={x - w / 2 - 20} y={y - 18} width={w + 40} height={32} rx={16} fill="#8a4b22" stroke={INK} strokeWidth={4} />
      <rect x={x - w / 2 - 20} y={y + h - 14} width={w + 40} height={32} rx={16} fill="#8a4b22" stroke={INK} strokeWidth={4} />
      {h > 90 ? <Txt x={x} y={y + 60} size={50} fill={INK} weight={800}>{title}</Txt> : null}
      {[0, 1, 2, 3, 4].map((i) => {
        const ry = y + 120 + i * 50;
        if (ry + 20 > y + h) return null;
        const on = i === mark;
        return (
          <g key={i}>
            <circle cx={x - w / 2 + 44} cy={ry} r={16} fill={on ? "#ffcd3a" : "#d8c7a0"} stroke={INK} strokeWidth={3} />
            <rect x={x - w / 2 + 76} y={ry - 10} width={w - 120 - (i % 2) * 40} height={20} rx={10} fill={on ? "#f07b3f" : "#d8c7a0"} />
          </g>
        );
      })}
    </Alive>
  );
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
