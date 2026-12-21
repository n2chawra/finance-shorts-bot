// Shared pieces for "Tata ya Parle-G: sabse purana brand kaun?" (India Maps, every_state, Har State Ka #4):
// India's official map; each household brand's state paints on its word and a generic drawing of its product (no
// logo, no trademark) lands on the city it was born in, with a board carrying its name (params.labels) and its
// founding year (params.fig). A cloth-covered '?' crate waits from the hook until Dabur is uncovered in Kolkata.
// No figure is typed here.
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

export const BG = "#14241f";
export const COLOUR: Record<string, string> = {
  Jharkhand: "#3d8bd9", Maharashtra: "#f07b3f", Gujarat: "#f2b134", Rajasthan: "#e8453c", Karnataka: "#9b5de5",
  "Tamil Nadu": "#2fb5a5", "West Bengal": "#ff6f91",
};
export const CITY: Record<string, LL> = {
  Jamshedpur: [86.2, 22.8], Mumbai: [72.85, 19.1], Anand: [72.95, 22.56], Bikaner: [73.31, 28.02],
  Bengaluru: [77.59, 12.97], Madurai: [78.12, 9.93], Kolkata: [88.36, 22.57],
};

export const C = {
  jhClose: { c: [86.6, 23.0], ppd: 120 },
  jhMed: { c: [86.3, 23.2], ppd: 95 },
  east: { c: [84.0, 22.2], ppd: 52 },
  centre: { c: [80.0, 21.5], ppd: 44 },
  mumbai: { c: [73.6, 19.4], ppd: 92 },
  mumbaiClose: { c: [73.2, 19.3], ppd: 118 },
  west: { c: [73.6, 24.6], ppd: 58 },
  anand: { c: [73.0, 22.7], ppd: 112 },
  bikaner: { c: [73.6, 27.8], ppd: 100 },
  coast: { c: [75.5, 16.0], ppd: 56 },
  blr: { c: [77.4, 13.2], ppd: 112 },
  tn: { c: [78.2, 11.0], ppd: 84 },
  madurai: { c: [78.3, 10.2], ppd: 112 },
  bengal: { c: [87.8, 23.6], ppd: 80 },
  kolkata: { c: [88.2, 22.8], ppd: 120 },
  kolJh: { c: [87.2, 22.9], ppd: 82 },
  india: { c: [80.5, 23.0], ppd: 37 },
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

// ------------------------------------------------------------------ the products (generic drawings, no logos)

type PropP = { x: number; y: number; s?: number; k?: number; hit?: number; out?: number; t: number };

/** A steel works: a shed with a saw-tooth roof and a tall chimney (foot at x, y) whose smoke puffs grow from `puff`. */
export const SteelWorks: React.FC<PropP & { puff?: number }> = ({ x, y, s = 1, k = 1, hit, out, t, puff }) => {
  if (k <= 0) return null;
  const puffs = Array.from({ length: 6 }, (_, i) => {
    const ph = ((t + i * 11) % 66) / 66;
    const boost = puff !== undefined && t >= puff ? Math.exp(-(t - puff) / 25) : 0;
    const r = (22 + ph * 46) * (1 + 0.6 * boost);
    return <circle key={i} cx={x + 70 * s + ph * 70 * s + Math.sin(t / 9 + i) * 8} cy={y - 330 * s - ph * 200 * s} r={r * s} fill="#d9d4cc" stroke={INK} strokeWidth={3} opacity={0.85 * (1 - ph)} />;
  });
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.3} shadow={300 * s}>
      <g data-probe="skip">{puffs}</g>
      <rect x={x + 40 * s} y={y - 330 * s} width={56 * s} height={330 * s} fill="#8a5a44" stroke={INK} strokeWidth={STROKE} />
      <rect x={x + 34 * s} y={y - 342 * s} width={68 * s} height={22 * s} fill="#6b4234" stroke={INK} strokeWidth={4} />
      {[0, 1, 2].map((i) => <rect key={i} x={x + 40 * s} y={y - (260 - i * 70) * s} width={56 * s} height={10 * s} fill="#f4e9cf" />)}
      <path d={`M${x - 160 * s} ${y} L${x - 160 * s} ${y - 120 * s} L${x - 110 * s} ${y - 170 * s} L${x - 110 * s} ${y - 120 * s} L${x - 60 * s} ${y - 170 * s} L${x - 60 * s} ${y - 120 * s} L${x - 10 * s} ${y - 170 * s} L${x - 10 * s} ${y - 120 * s} L${x + 40 * s} ${y - 120 * s} L${x + 40 * s} ${y} Z`}
        fill="#5b6b8c" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => <rect key={i} x={x - 140 * s + i * 58 * s} y={y - 90 * s} width={36 * s} height={40 * s} fill={Math.sin(t / 7 + i) > 0 ? "#ffb347" : "#ff8c2a"} stroke={INK} strokeWidth={3} />)}
    </Alive>
  );
};

/** A crate under a cloth with a big '?' on it (foot at x, y). `lift` 0..1 blows the cloth off (up and away). */
export const Crate: React.FC<PropP & { lift?: number; label?: string; punch?: number; web?: number }> = ({ x, y, s = 1, k = 1, hit, out, t, lift = 0, label = "?", punch, web = 0 }) => {
  if (k <= 0) return null;
  const w = 200 * s, h = 170 * s;
  const flutter = Math.sin(t / 4) * 6 * s;
  const ly = -lift * 520 * s, lr = lift * 50, lo = 1 - Math.max(0, (lift - 0.6) / 0.4);
  const open = Math.max(0, Math.min(1, (lift - 0.25) / 0.55));
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.6} punch={punch} shadow={w * 1.1} ring={hit !== undefined ? "#ffe27a" : false} ringR={w * 0.6}>
      {[-1, 1].map((side) => (
        // the crate's two halves: once the cloth is off they fall open outwards about their bottom corners
        <g key={side} transform={`rotate(${side * 78 * open * open} ${x + side * w / 2} ${y})`} opacity={1 - open}>
          <rect x={side < 0 ? x - w / 2 : x} y={y - h} width={w / 2} height={h} fill="#c98b4f" stroke={INK} strokeWidth={STROKE} />
          {[0.33, 0.66].map((f) => <line key={f} x1={side < 0 ? x - w / 2 : x} y1={y - h * f} x2={side < 0 ? x : x + w / 2} y2={y - h * f} stroke="#8a5a2a" strokeWidth={5} />)}
          <path d={side < 0 ? `M${x - w / 2 + 8} ${y - 8} L${x} ${y - h / 2}` : `M${x} ${y - h / 2} L${x + w / 2 - 8} ${y - h + 8}`} stroke="#8a5a2a" strokeWidth={6} />
        </g>
      ))}
      {lo > 0 ? (
        <g transform={`translate(${x + lift * 140 * s} ${y + ly}) rotate(${lr})`} opacity={lo}>
          <path d={`M${-w / 2 - 22 * s} ${-h * 0.15} Q${-w / 2 - 10 * s} ${-h - 30 * s} 0 ${-h - 46 * s + flutter} Q${w / 2 + 10 * s} ${-h - 30 * s} ${w / 2 + 22 * s} ${-h * 0.15} L${w / 2} ${6 * s} Q0 ${-12 * s + flutter} ${-w / 2} ${6 * s} Z`}
            fill="#7d2e46" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
          {[-0.3, 0.3].map((f, i) => <path key={i} d={`M${f * w} ${-h * 0.9 + flutter * 0.5} Q${f * w * 1.25} ${-h * 0.45} ${f * w * 1.45 + flutter * (i ? 1 : -1)} ${-4 * s}`} fill="none" stroke="#5e1f33" strokeWidth={5 * s} strokeLinecap="round" />)}
          <path d={`M${-w * 0.2} ${-h - 20 * s + flutter * 0.6} Q0 ${-h - 34 * s + flutter} ${w * 0.22} ${-h - 18 * s + flutter * 0.6}`} fill="none" stroke="#b5506f" strokeWidth={6 * s} strokeLinecap="round" />
          <Txt x={0} y={-h * 0.55} size={Math.round(120 * s)} fill="#ffe27a" weight={900}>{label}</Txt>
          {web > 0 ? [-1, 1].map((sd) => {
            const ox = sd * (w / 2 + 6 * s), oy = -h * 0.2;
            const r = 90 * s * Math.min(1, web);
            return (
              <g key={sd} data-probe="skip" stroke="#f4f1e6" strokeWidth={3} fill="none" opacity={0.9}>
                {[0, 1, 2, 3].map((i) => { const a = (sd < 0 ? -90 : -90) + sd * i * 26; const rad = (a * Math.PI) / 180; return <line key={i} x1={ox} y1={oy} x2={ox - sd * Math.abs(Math.cos(rad)) * r} y2={oy + Math.sin(rad) * r} />; })}
                {[0.4, 0.7, 1].map((f) => <path key={f} d={`M${ox} ${oy - r * f} Q${ox - sd * r * f * 0.45} ${oy - r * f * 0.45} ${ox - sd * r * f} ${oy}`} />)}
              </g>
            );
          }) : null}
        </g>
      ) : null}
    </Alive>
  );
};

/** A generic glucose-biscuit packet (yellow wrapper with crimped ends, a torn corner showing the biscuits, a glossy
 *  crinkle; no brand marks). */
export const BiscuitPacket: React.FC<PropP & { rot?: number }> = ({ x, y, s = 1, k = 1, hit, out, t, rot = -8 }) => {
  if (k <= 0) return null;
  const w = 260 * s, h = 120 * s;
  const L = x - w / 2, T = y - h;
  const crimp = (ex: number, dir: number) => `M${ex} ${T + 4 * s} ${[0, 1, 2, 3, 4, 5].map((i) => `L${ex + dir * (i % 2 ? 16 : 4) * s} ${T + (i + 1) * h / 6}`).join(" ")} L${ex} ${y - 4 * s} Z`;
  const shine = 0.35 + 0.35 * Math.sin(t / 9);
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5} shadow={w}>
      <g transform={`rotate(${rot} ${x} ${y - h / 2})`}>
        <path d={crimp(L, -1)} fill="#e7b52f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d={crimp(L + w, 1)} fill="#e7b52f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={L} y={T} width={w} height={h} rx={10 * s} fill="#f5c542" stroke={INK} strokeWidth={STROKE} />
        <rect x={L} y={y - h * 0.3} width={w} height={h * 0.16} fill="#e8453c" />
        <rect x={L + w * 0.08} y={T + h * 0.12} width={w * 0.5} height={h * 0.34} rx={8 * s} fill="#fffaf0" stroke={INK} strokeWidth={3} />
        {[0, 1, 2].map((i) => <rect key={i} x={L + w * 0.12 + i * w * 0.15} y={T + h * 0.18} width={w * 0.11} height={h * 0.22} rx={4 * s} fill="#d99a3c" stroke={INK} strokeWidth={2.5} />)}
        <path d={`M${L + w * 0.66} ${T} L${L + w} ${T} L${L + w} ${T + h * 0.5} Q${L + w * 0.86} ${T + h * 0.34} ${L + w * 0.8} ${T + h * 0.42} Q${L + w * 0.74} ${T + h * 0.2} ${L + w * 0.66} ${T} Z`} fill="#d99a3c" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {[0, 1, 2].map((i) => <circle key={i} cx={L + w * (0.8 + i * 0.06)} cy={T + h * (0.14 + (i % 2) * 0.1)} r={3.5 * s} fill="#8a5a2a" />)}
        <path d={`M${L + 14 * s} ${T + 10 * s} Q${L + w * 0.4} ${T + 2 * s} ${L + w * 0.62} ${T + 12 * s}`} stroke="#ffffff" strokeWidth={6 * s} fill="none" strokeLinecap="round" opacity={shine} />
      </g>
    </Alive>
  );
};

/** A steel milk can. */
export const MilkCan: React.FC<PropP> = ({ x, y, s = 1, k = 1, hit, out, t }) => {
  if (k <= 0) return null;
  const glint = 0.5 + 0.5 * Math.sin(t / 8);
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5} shadow={170 * s}>
      <path d={`M${x - 80 * s} ${y} L${x - 80 * s} ${y - 150 * s} Q${x - 80 * s} ${y - 190 * s} ${x - 40 * s} ${y - 205 * s} L${x - 40 * s} ${y - 240 * s} L${x + 40 * s} ${y - 240 * s} L${x + 40 * s} ${y - 205 * s} Q${x + 80 * s} ${y - 190 * s} ${x + 80 * s} ${y - 150 * s} L${x + 80 * s} ${y} Z`}
        fill="#c7d0d9" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={x - 52 * s} y={y - 262 * s} width={104 * s} height={26 * s} rx={8 * s} fill="#9aa6b2" stroke={INK} strokeWidth={4} />
      <rect x={x - 80 * s} y={y - 110 * s} width={160 * s} height={16 * s} fill="#9aa6b2" />
      <rect x={x - 55 * s} y={y - 170 * s} width={14 * s} height={120 * s} rx={7 * s} fill="#ffffff" opacity={0.3 + 0.5 * glint} />
      <ellipse cx={x} cy={y - 252 * s} rx={40 * s} ry={8 * s} fill="#ffffff" opacity={0.8} />
    </Alive>
  );
};

/** A bowl heaped with bhujia; crumbs bounce out from `hit`. */
export const BhujiaBowl: React.FC<PropP> = ({ x, y, s = 1, k = 1, hit, out, t }) => {
  if (k <= 0) return null;
  const crumbs = hit !== undefined && t >= hit && t < hit + 24 ? Array.from({ length: 8 }, (_, i) => {
    const u = (t - hit) / 24, a = -Math.PI * (0.15 + 0.7 * (i / 7));
    return <rect key={i} x={x + Math.cos(a) * 160 * s * u} y={y - 120 * s + Math.sin(a) * 160 * s * u + 260 * s * u * u} width={18 * s} height={5 * s} rx={2} fill="#e0a43a" opacity={1 - u} />;
  }) : null;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5} shadow={220 * s}>
      <path d={`M${x - 120 * s} ${y - 110 * s} Q${x - 60 * s} ${y - 210 * s} ${x} ${y - 205 * s} Q${x + 60 * s} ${y - 210 * s} ${x + 120 * s} ${y - 110 * s} Z`} fill="#e9b24a" stroke={INK} strokeWidth={4} />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${x - 100 * s + i * 15 * s} ${y - 115 * s} q8 ${-30 * s - (i % 3) * 14 * s} 18 ${-6 * s}`} stroke="#b9771f" strokeWidth={4} fill="none" />)}
      <path d={`M${x - 135 * s} ${y - 110 * s} L${x + 135 * s} ${y - 110 * s} Q${x + 110 * s} ${y} ${x} ${y} Q${x - 110 * s} ${y} ${x - 135 * s} ${y - 110 * s} Z`} fill="#c9d3de" stroke={INK} strokeWidth={STROKE} />
      <g data-probe="skip">{crumbs}</g>
    </Alive>
  );
};

/** A steel tiffin plate with a rolled dosa and two katoris; steam curls up. */
export const DosaPlate: React.FC<PropP> = ({ x, y, s = 1, k = 1, hit, out, t }) => {
  if (k <= 0) return null;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5} shadow={300 * s}>
      <ellipse cx={x} cy={y - 40 * s} rx={160 * s} ry={50 * s} fill="#c9d3de" stroke={INK} strokeWidth={STROKE} />
      <ellipse cx={x} cy={y - 46 * s} rx={130 * s} ry={36 * s} fill="#e3e8ee" />
      <path d={`M${x - 120 * s} ${y - 50 * s} L${x + 90 * s} ${y - 90 * s} L${x + 100 * s} ${y - 55 * s} L${x - 110 * s} ${y - 25 * s} Z`} fill="#e4a04a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={x + 95 * s} cy={y - 72 * s} rx={10 * s} ry={18 * s} fill="#b9771f" stroke={INK} strokeWidth={3} />
      <circle cx={x - 70 * s} cy={y - 70 * s} r={26 * s} fill="#f4f1e6" stroke={INK} strokeWidth={4} />
      <circle cx={x + 30 * s} cy={y - 28 * s} r={24 * s} fill="#e8822f" stroke={INK} strokeWidth={4} />
      <g data-probe="skip">
        {[0, 1, 2].map((i) => { const ph = ((t + i * 14) % 42) / 42; return <path key={i} d={`M${x - 40 * s + i * 40 * s} ${y - 110 * s - ph * 120 * s} q12 -18 0 -36 q-12 -18 0 -36`} stroke="#ffffff" strokeWidth={6} fill="none" opacity={0.8 * (1 - ph)} />; })}
      </g>
    </Alive>
  );
};

/** A sandal-coloured soap bar, an embossed oval and a sandalwood twig pressed in it, foam and bubbles rising. */
export const SoapBar: React.FC<PropP> = ({ x, y, s = 1, k = 1, hit, out, t }) => {
  if (k <= 0) return null;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5} shadow={200 * s}>
      <rect x={x - 100 * s} y={y - 70 * s} width={200 * s} height={70 * s} rx={26 * s} fill="#c9974f" stroke={INK} strokeWidth={STROKE} />
      <rect x={x - 100 * s} y={y - 92 * s} width={200 * s} height={64 * s} rx={28 * s} fill="#e7c27d" stroke={INK} strokeWidth={STROKE} />
      <ellipse cx={x} cy={y - 60 * s} rx={64 * s} ry={20 * s} fill="none" stroke="#b9823f" strokeWidth={5 * s} />
      <path d={`M${x - 34 * s} ${y - 58 * s} L${x + 34 * s} ${y - 64 * s}`} stroke="#8a5a2a" strokeWidth={6 * s} strokeLinecap="round" />
      <path d={`M${x - 76 * s} ${y - 82 * s} Q${x - 20 * s} ${y - 90 * s} ${x + 30 * s} ${y - 84 * s}`} stroke="#fff3d6" strokeWidth={6 * s} fill="none" strokeLinecap="round" />
      <g data-probe="skip">
        {[-70, -30, 10, 50, 80].map((dx, i) => <circle key={`f${i}`} cx={x + dx * s} cy={y - 94 * s} r={(16 + (i % 2) * 8) * s} fill="#ffffff" stroke="#d8e4f0" strokeWidth={3} />)}
        {[0, 1, 2, 3, 4].map((i) => { const ph = ((t + i * 9) % 45) / 45; return <circle key={i} cx={x - 70 * s + i * 35 * s + Math.sin(t / 6 + i) * 10} cy={y - 110 * s - ph * 160 * s} r={(10 + i * 3) * s} fill="#ffffff" fillOpacity={0.35} stroke="#ffffff" strokeWidth={3} opacity={1 - ph} />; })}
      </g>
    </Alive>
  );
};

/** A 1910s country bus (side view) at x, y (its wheels' foot), facing right; wheels turn with `roll` (px travelled). */
export const OldBus: React.FC<PropP & { roll?: number }> = ({ x, y, s = 1, k = 1, hit, out, roll = 0 }) => {
  if (k <= 0) return null;
  const w = 300 * s, bob = Math.sin(roll / 18) * 3 * s;
  const wheel = (cx: number) => (
    <g transform={`rotate(${(roll / (28 * s)) * 57.3} ${cx} ${y - 28 * s})`}>
      <circle cx={cx} cy={y - 28 * s} r={28 * s} fill="#3a3346" stroke={INK} strokeWidth={4} />
      <path d={`M${cx - 22 * s} ${y - 28 * s} L${cx + 22 * s} ${y - 28 * s} M${cx} ${y - 50 * s} L${cx} ${y - 6 * s}`} stroke="#c9d3de" strokeWidth={4} />
    </g>
  );
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.2} shadow={w}>
      <g transform={`translate(0 ${bob})`}>
        <rect x={x - w / 2} y={y - 170 * s} width={w * 0.78} height={120 * s} rx={10 * s} fill="#2f7d5b" stroke={INK} strokeWidth={STROKE} />
        <path d={`M${x - w / 2 + w * 0.78} ${y - 130 * s} L${x + w / 2} ${y - 120 * s} L${x + w / 2} ${y - 50 * s} L${x - w / 2 + w * 0.78} ${y - 50 * s} Z`} fill="#2f7d5b" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
        <rect x={x - w / 2 - 6 * s} y={y - 186 * s} width={w * 0.78 + 12 * s} height={20 * s} rx={8 * s} fill="#c98b4f" stroke={INK} strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={x - w / 2 + 14 * s + i * 54 * s} y={y - 155 * s} width={40 * s} height={44 * s} rx={5 * s} fill="#cfe8ff" stroke={INK} strokeWidth={3} />)}
        <circle cx={x + w / 2 - 4 * s} cy={y - 90 * s} r={9 * s} fill="#ffe27a" stroke={INK} strokeWidth={3} />
      </g>
      {wheel(x - w * 0.3)}{wheel(x + w * 0.3)}
    </Alive>
  );
};

/** A round biscuit tin whose lid pops up on `pop`. */
export const BiscuitTin: React.FC<PropP & { pop?: number }> = ({ x, y, s = 1, k = 1, hit, out, t, pop }) => {
  if (k <= 0) return null;
  const up = pop !== undefined && t >= pop ? Math.sin(Math.min(1, (t - pop) / 14) * Math.PI) * 60 * s : 0;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5} shadow={240 * s}>
      <path d={`M${x - 120 * s} ${y - 40 * s} L${x - 120 * s} ${y - 150 * s} L${x + 120 * s} ${y - 150 * s} L${x + 120 * s} ${y - 40 * s} A${120 * s} ${36 * s} 0 0 1 ${x - 120 * s} ${y - 40 * s} Z`} fill="#c0392b" stroke={INK} strokeWidth={STROKE} />
      <path d={`M${x - 120 * s} ${y - 110 * s} L${x + 120 * s} ${y - 110 * s}`} stroke="#ffcd3a" strokeWidth={10 * s} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={x - 78 * s + i * 52 * s} cy={y - 72 * s} r={16 * s} fill="#e4a04a" stroke={INK} strokeWidth={3} />)}
      <g transform={`translate(0 ${-up}) rotate(${-up / 6} ${x} ${y - 150 * s})`}>
        <ellipse cx={x} cy={y - 152 * s} rx={128 * s} ry={38 * s} fill="#d9493a" stroke={INK} strokeWidth={STROKE} />
        <ellipse cx={x} cy={y - 156 * s} rx={70 * s} ry={18 * s} fill="#ffcd3a" stroke={INK} strokeWidth={3} />
      </g>
    </Alive>
  );
};

/** An amber glass herbal-medicine jar: a cork with a tied string, dark syrup inside with a light catching its shoulder,
 *  a paper label with a leaf and a mortar, a sprig of herbs leaning on it (no brand marks). */
export const HerbalJar: React.FC<PropP> = ({ x, y, s = 1, k = 1, hit, out, t }) => {
  if (k <= 0) return null;
  const glint = 0.5 + 0.5 * Math.sin(t / 8);
  const slosh = Math.sin(t / 7) * 6 * s;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5} shadow={220 * s} ring={hit !== undefined ? "#ffe27a" : false} ringR={150 * s}>
      <path d={`M${x - 100 * s} ${y - 12 * s} L${x - 100 * s} ${y - 190 * s} Q${x - 100 * s} ${y - 222 * s} ${x - 58 * s} ${y - 232 * s} L${x + 58 * s} ${y - 232 * s} Q${x + 100 * s} ${y - 222 * s} ${x + 100 * s} ${y - 190 * s} L${x + 100 * s} ${y - 12 * s} Q${x + 100 * s} ${y} ${x + 86 * s} ${y} L${x - 86 * s} ${y} Q${x - 100 * s} ${y} ${x - 100 * s} ${y - 12 * s} Z`}
        fill="#b5651d" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <path d={`M${x - 92 * s} ${y - 176 * s + slosh} Q${x} ${y - 190 * s - slosh} ${x + 92 * s} ${y - 176 * s + slosh} L${x + 92 * s} ${y - 10 * s} L${x - 92 * s} ${y - 10 * s} Z`} fill="#5a2a1c" />
      <rect x={x - 62 * s} y={y - 276 * s} width={124 * s} height={50 * s} rx={10 * s} fill="#c9a06a" stroke={INK} strokeWidth={STROKE} />
      {[0, 1, 2].map((i) => <line key={i} x1={x - 50 * s + i * 50 * s} y1={y - 270 * s} x2={x - 50 * s + i * 50 * s} y2={y - 232 * s} stroke="#9c7748" strokeWidth={3} />)}
      <path d={`M${x - 66 * s} ${y - 238 * s} Q${x} ${y - 226 * s} ${x + 66 * s} ${y - 238 * s}`} stroke="#e8d7b0" strokeWidth={7 * s} fill="none" />
      <path d={`M${x + 66 * s} ${y - 238 * s} q${18 * s} ${10 * s} ${8 * s} ${34 * s} M${x + 66 * s} ${y - 238 * s} q${26 * s} ${0} ${30 * s} ${26 * s}`} stroke="#e8d7b0" strokeWidth={5 * s} fill="none" strokeLinecap="round" />
      <rect x={x - 78 * s} y={y - 160 * s} width={156 * s} height={110 * s} rx={10 * s} fill="#f4e9cf" stroke={INK} strokeWidth={4} />
      <path d={`M${x - 46 * s} ${y - 70 * s} Q${x - 50 * s} ${y - 140 * s} ${x + 6 * s} ${y - 146 * s} Q${x + 6 * s} ${y - 80 * s} ${x - 46 * s} ${y - 70 * s} Z`} fill="#3a9d5d" stroke={INK} strokeWidth={3} />
      <path d={`M${x - 44 * s} ${y - 72 * s} L${x - 2 * s} ${y - 136 * s}`} stroke="#256b3d" strokeWidth={3} />
      <path d={`M${x + 14 * s} ${y - 96 * s} L${x + 66 * s} ${y - 96 * s} L${x + 56 * s} ${y - 64 * s} L${x + 24 * s} ${y - 64 * s} Z`} fill="#8a6a4a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M${x + 40 * s} ${y - 98 * s} L${x + 62 * s} ${y - 134 * s}`} stroke="#5e4630" strokeWidth={8 * s} strokeLinecap="round" />
      <path d={`M${x - 84 * s} ${y - 196 * s} Q${x - 84 * s} ${y - 216 * s} ${x - 60 * s} ${y - 222 * s}`} stroke="#ffffff" strokeWidth={10 * s} fill="none" strokeLinecap="round" opacity={0.3 + 0.5 * glint} />
      <rect x={x - 88 * s} y={y - 150 * s} width={12 * s} height={120 * s} rx={6 * s} fill="#ffffff" opacity={0.15 + 0.3 * glint} />
      <g transform={`rotate(${-14 + Math.sin(t / 11) * 3} ${x + 112 * s} ${y})`}>
        <path d={`M${x + 112 * s} ${y} L${x + 112 * s} ${y - 170 * s}`} stroke="#3d7a3a" strokeWidth={6 * s} strokeLinecap="round" />
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={x + 112 * s + (i % 2 ? 18 : -18) * s} cy={y - (40 + i * 34) * s} rx={18 * s} ry={9 * s} transform={`rotate(${i % 2 ? -30 : 30} ${x + 112 * s + (i % 2 ? 18 : -18) * s} ${y - (40 + i * 34) * s})`} fill="#4caf50" stroke={INK} strokeWidth={3} />)}
      </g>
    </Alive>
  );
};

/** A few thatched huts (village) at x, y that grow into towers as `city` goes 0 → 1. */
export const Village: React.FC<PropP & { city?: number }> = ({ x, y, s = 1, k = 1, hit, out, city = 0 }) => {
  if (k <= 0) return null;
  const hut = (hx: number, i: number) => {
    const sc = 1 - city;
    if (sc <= 0.02) return null;
    return (
      <g key={i} transform={`translate(${hx} ${y}) scale(${sc}) translate(${-hx} ${-y})`}>
        <rect x={hx - 40 * s} y={y - 60 * s} width={80 * s} height={60 * s} fill="#d9b382" stroke={INK} strokeWidth={4} />
        <path d={`M${hx - 56 * s} ${y - 56 * s} L${hx} ${y - 110 * s} L${hx + 56 * s} ${y - 56 * s} Z`} fill="#b8892f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={hx - 12 * s} y={y - 34 * s} width={24 * s} height={34 * s} fill="#6b4a2a" />
      </g>
    );
  };
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.3}>
      {[-110, 0, 110].map((dx, i) => hut(x + dx * s, i))}
      {city > 0 ? <Skyline x={x} y={y} at={0} t={Math.round(city * 30)} w={360 * s} seed={7} /> : null}
    </Alive>
  );
};

/** A little house outline drawn round something as `k` goes 0 → 1 (the viewer's home). */
export const HouseLine: React.FC<{ x: number; y: number; w: number; h: number; k: number }> = ({ x, y, w, h, k }) => {
  if (k <= 0) return null;
  const d = `M${x - w / 2} ${y} L${x - w / 2} ${y - h} L${x} ${y - h - w * 0.45} L${x + w / 2} ${y - h} L${x + w / 2} ${y} Z`;
  const L = 2 * h + w + 2 * Math.hypot(w / 2, w * 0.45) + w;
  const f = Math.max(0, Math.min(1, (k - 0.6) / 0.4));
  return (
    <g data-probe="skip">
      <path d={d} fill="#ffcf6b" fillOpacity={0.28 * f} stroke={INK} strokeWidth={22} strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - Math.min(1, k))} opacity={0.6} />
      <path d={d} fill="none" stroke="#ffe27a" strokeWidth={12} strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - Math.min(1, k))} />
      {f > 0 ? <rect x={x + w * 0.22} y={y - h - w * 0.3} width={w * 0.1} height={w * 0.2 * f} fill="#ffe27a" stroke={INK} strokeWidth={4} /> : null}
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

/** A small cargo ship (side view) at x, y (waterline), `face` 1 = bow right, -1 = bow left; bobs on the swell. */
export const CargoShip: React.FC<PropP & { face?: number }> = ({ x, y, s = 1, k = 1, hit, out, t, face = 1 }) => {
  if (k <= 0) return null;
  const bob = Math.sin(t / 12) * 4 * s, roll = Math.sin(t / 15) * 2;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.2}>
      <g transform={`translate(${x} ${y + bob}) rotate(${roll}) scale(${face * s} ${s})`}>
        <path d="M-150 -40 L150 -40 L120 20 L-130 20 Z" fill="#b3261e" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
        <rect x={-120} y={-80} width={60} height={40} fill="#3d8bd9" stroke={INK} strokeWidth={4} />
        <rect x={-55} y={-80} width={60} height={40} fill="#f2b134" stroke={INK} strokeWidth={4} />
        <rect x={10} y={-80} width={60} height={40} fill="#2fb5a5" stroke={INK} strokeWidth={4} />
        <rect x={85} y={-120} width={44} height={80} fill="#f4e9cf" stroke={INK} strokeWidth={4} />
        <rect x={93} y={-110} width={28} height={14} fill="#cfe8ff" />
        <path d="M-160 22 Q0 34 160 22" stroke="#ffffff" strokeWidth={5} fill="none" opacity={0.7} />
      </g>
    </Alive>
  );
};

/** A stack of sandalwood logs; `roll` 0..1 sends them along the line from (x, y) to (tx, ty). */
export const Logs: React.FC<{ x: number; y: number; tx: number; ty: number; roll: number; k?: number; s?: number }> = ({ x, y, tx, ty, roll, k = 1, s = 1 }) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k * 2)}>
      {[0, 1, 2, 3, 4].map((i) => {
        const u = Math.max(0, Math.min(1, roll * 1.4 - i * 0.1));
        const bx = x + (i % 3) * 46 * s - 46 * s, by = y - (i > 2 ? 38 : 0) * s;
        const px = bx + (tx - bx) * u, py = by + (ty - by) * u - Math.sin(Math.PI * u) * 40;
        if (u >= 1) return null;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${u * 540})`}>
            <rect x={-60 * s} y={-18 * s} width={120 * s} height={36 * s} rx={18 * s} fill="#c48a52" stroke={INK} strokeWidth={4} />
            <circle cx={58 * s} cy={0} r={15 * s} fill="#e7c27d" stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
    </g>
  );
};

/** A small factory shed with a short chimney (foot at x, y). */
export const Shed: React.FC<PropP> = ({ x, y, s = 1, k = 1, hit, out, t }) => {
  if (k <= 0) return null;
  const ph = (t % 40) / 40;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.3} shadow={220 * s}>
      <circle cx={x + 60 * s + ph * 30 * s} cy={y - 200 * s - ph * 90 * s} r={(16 + ph * 26) * s} fill="#d9d4cc" opacity={1 - ph} data-probe="skip" />
      <rect x={x + 45 * s} y={y - 200 * s} width={34 * s} height={110 * s} fill="#8a5a44" stroke={INK} strokeWidth={4} />
      <path d={`M${x - 110 * s} ${y} L${x - 110 * s} ${y - 90 * s} L${x} ${y - 150 * s} L${x + 110 * s} ${y - 90 * s} L${x + 110 * s} ${y} Z`} fill="#e7d3a8" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={x - 30 * s} y={y - 70 * s} width={60 * s} height={70 * s} fill="#6b4a2a" stroke={INK} strokeWidth={4} />
    </Alive>
  );
};

/** A sweet-shop counter with a striped awning (foot at x, y). */
export const ShopCounter: React.FC<PropP> = ({ x, y, s = 1, k = 1, hit, out }) => {
  if (k <= 0) return null;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.3} shadow={320 * s}>
      <rect x={x - 150 * s} y={y - 90 * s} width={300 * s} height={90 * s} fill="#c98b4f" stroke={INK} strokeWidth={STROKE} />
      <rect x={x - 140 * s} y={y - 250 * s} width={14 * s} height={160 * s} fill="#6b4a2a" />
      <rect x={x + 126 * s} y={y - 250 * s} width={14 * s} height={160 * s} fill="#6b4a2a" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${x - 170 * s + i * 57 * s} ${y - 300 * s} l57 0 l0 60 q-28 22 -57 0 Z`} fill={i % 2 ? "#ffffff" : "#e8453c"} stroke={INK} strokeWidth={4} />)}
    </Alive>
  );
};

/** A small hourglass whose sand runs as `k` goes 0 → 1. */
export const Hourglass: React.FC<{ x: number; y: number; s?: number; k: number; t: number }> = ({ x, y, s = 1, k, t }) => {
  if (k <= 0) return null;
  const run = (t % 60) / 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${Math.sin(t / 10) * 6}) scale(${s * Math.min(1, k)})`}>
      <rect x={-50} y={-82} width={100} height={14} rx={6} fill="#8a4b22" stroke={INK} strokeWidth={4} />
      <rect x={-50} y={68} width={100} height={14} rx={6} fill="#8a4b22" stroke={INK} strokeWidth={4} />
      <path d="M-40 -68 L40 -68 L6 0 L40 68 L-40 68 L-6 0 Z" fill="#cfe8ff" fillOpacity={0.6} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${-34 * (1 - run)} ${-62 + 56 * run} L${34 * (1 - run)} ${-62 + 56 * run} L0 -4 Z`} fill="#e9b24a" />
      <path d={`M-34 64 L34 64 L${10 + 24 * (1 - run)} ${64 - 50 * run} L${-10 - 24 * (1 - run)} ${64 - 50 * run} Z`} fill="#e9b24a" />
      <line x1={0} y1={0} x2={0} y2={60} stroke="#e9b24a" strokeWidth={3} />
    </g>
  );
};

/** Small farmers with milk pails standing round a point, popping up one by one from `at`. */
export const Farmers: React.FC<{ x: number; y: number; at: number; t: number; r?: number }> = ({ x, y, at, t, r = 200 }) => (
  <g>
    {[-150, -100, -40, 40, 100, 150].map((a, i) => {
      const u = Math.max(0, Math.min(1, (t - at - i * 2) / 8));
      if (u <= 0) return null;
      const fx = x + Math.sin((a * Math.PI) / 180) * r, fy = y + 30 + Math.cos((a * Math.PI) / 180) * r * 0.25;
      const hop = Math.abs(Math.sin((t - at) / 6 + i)) * 4;
      return (
        <g key={i} transform={`translate(${fx} ${fy - hop}) scale(${u * 1.35})`}>
          <ellipse cx={0} cy={4} rx={26} ry={7} fill={INK} opacity={0.25} />
          <rect x={-16} y={-70} width={32} height={60} rx={12} fill={i % 2 ? "#ffffff" : "#f4e9cf"} stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={-86} r={18} fill="#c98652" stroke={INK} strokeWidth={4} />
          <path d="M-20 -98 Q0 -116 20 -98 Z" fill="#ffffff" stroke={INK} strokeWidth={3} />
          <rect x={14} y={-40} width={22} height={26} rx={4} fill="#c7d0d9" stroke={INK} strokeWidth={3} />
          <line x1={-16} y1={-10} x2={-16} y2={2} stroke={INK} strokeWidth={6} /><line x1={16} y1={-10} x2={16} y2={2} stroke={INK} strokeWidth={6} />
        </g>
      );
    })}
  </g>
);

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

/** Old dust shaken out of something at (x, y) from frame `at`: grey puffs billowing out and up, thinning away. */
export const Dust: React.FC<{ x: number; y: number; at: number; t: number; w?: number; n?: number }> = ({ x, y, at, t, w = 300, n = 9 }) => {
  if (t < at || t > at + 40) return null;
  return (
    <g data-probe="skip">
      {Array.from({ length: n }, (_, i) => {
        const u = Math.max(0, Math.min(1, (t - at - (i % 3) * 2) / 34));
        if (u <= 0) return null;
        const side = (i / (n - 1)) * 2 - 1;
        const e = 1 - Math.pow(1 - u, 2);
        return <circle key={i} cx={x + side * w * (0.4 + 0.5 * e)} cy={y - 30 - 120 * e * (1 - Math.abs(side) * 0.5)} r={(26 + 46 * e) * (1 - 0.2 * Math.abs(side))} fill="#cfc6b8" stroke={INK} strokeWidth={3} opacity={0.85 * (1 - u)} />;
      })}
    </g>
  );
};
