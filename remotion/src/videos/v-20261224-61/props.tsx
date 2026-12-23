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

export const BG = "#1b1812";
/** Each state's colour: by its tax rate (read from its figure in params, never typed): pale gold for the lowest, deep red for the highest. */
export const COLOUR: Record<string, string> = {
  Gujarat: "#f2c14e", Delhi: "#f29e4c", Rajasthan: "#e2553f", "Madhya Pradesh": "#e8673c", Karnataka: "#d9483b", Kerala: "#cf3f3a",
  "Andhra Pradesh": "#c23238", Telangana: "#a3172e", Lakshadweep: "#f6d77a", "Andaman and Nicobar": "#fbe9a6", "West Bengal": "#e07a3a",
};
export const CITY: Record<string, LL> = {
  Delhi: [77.21, 28.61], Kolkata: [88.36, 22.57], Ahmedabad: [72.57, 23.02], Jaipur: [75.79, 26.91], Bhopal: [77.41, 23.26],
  Bengaluru: [77.59, 12.97], Kochi: [76.27, 9.93], Vijayawada: [80.65, 16.51], Hyderabad: [78.47, 17.39], PortBlair: [92.73, 11.62],
  Kavaratti: [72.64, 10.57],
};
export const C = {
  north: { c: [82.6, 25.6], ppd: 62 },
  kolkata: { c: [87.6, 23.4], ppd: 92 },
  delhi: { c: [78.0, 28.0], ppd: 92 },
  northWide: { c: [82.0, 24.6], ppd: 46 },
  gujarat: { c: [72.4, 22.6], ppd: 96 },
  delhiMed: { c: [76.6, 27.0], ppd: 70 },
  border: { c: [74.4, 24.2], ppd: 84 },
  rajMp: { c: [76.0, 24.6], ppd: 62 },
  southWide: { c: [78.0, 14.6], ppd: 48 },
  south: { c: [77.8, 13.6], ppd: 70 },
  kerala: { c: [76.4, 10.6], ppd: 96 },
  andhra: { c: [79.6, 15.6], ppd: 80 },
  telangana: { c: [79.0, 17.8], ppd: 100 },
  sea: { c: [82.0, 12.0], ppd: 34 },
  lak: { c: [73.2, 10.6], ppd: 96 },
  andaman: { c: [92.6, 11.8], ppd: 92 },
  india: { c: [81.0, 22.0], ppd: 36 },
} satisfies Record<string, Cam>;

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


// ------------------------------------------------------------------ the petrol pieces (our own drawings, no brand)

/** A roadside petrol dispenser (foot at x, y): a white-and-red body, a lit screen with the figure (params), a hose
 *  coiled to a nozzle on its side, a little roof light. `flip` 0..1 flips the screen over from blank to the figure. */
export const Pump: React.FC<PropP & { fig?: string; name?: string; flip?: number; tone?: string; roll?: number }> = ({ x, y, s = 1, k = 1, hit, out, t, fig, name, flip = 1, tone = "#d7262e", roll = 1 }) => {
  if (k <= 0) return null;
  const W = 230 * s, H = 380 * s, top = y - H;
  const sy = Math.abs(Math.cos(Math.PI * Math.min(1, flip)));
  const shown = flip >= 0.5;
  const fs = Math.max(48, 66 * s);
  return (
    <Alive x={x} y={y - H / 2} k={k} hit={hit} out={out} idle={0.3}>
      <ellipse cx={x} cy={y + 6} rx={W * 0.75} ry={22 * s} fill={INK} opacity={0.28} />
      <rect x={x - W / 2 - 14 * s} y={y - 26 * s} width={W + 28 * s} height={30 * s} rx={8 * s} fill="#8c8c8c" stroke={INK} strokeWidth={STROKE} />
      <rect x={x - W / 2} y={top} width={W} height={H - 20 * s} rx={22 * s} fill="#fbf7ef" stroke={INK} strokeWidth={STROKE} />
      <rect x={x - W / 2} y={top} width={W} height={70 * s} rx={22 * s} fill={tone} stroke={INK} strokeWidth={STROKE} />
      <circle cx={x} cy={top - 18 * s} r={14 * s} fill="#ffe27a" stroke={INK} strokeWidth={4} opacity={0.6 + 0.4 * Math.sin(t / 7)} />
      {name ? <Txt x={x} y={top + 36 * s} size={Math.max(44, 40 * s)} fill="#ffffff" weight={800}>{name}</Txt> : null}
      {shown ? <rect x={x - W / 2 + 6 * s} y={top + 80 * s} width={W - 12 * s} height={140 * s} rx={18 * s} fill="#7dff9b" opacity={0.18 + 0.06 * Math.sin(t / 3)} data-probe="skip" /> : null}
      <g transform={`translate(0 ${top + 150 * s}) scale(1 ${Math.max(0.05, sy)}) translate(0 ${-(top + 150 * s)})`}>
        <rect x={x - W / 2 + 18 * s} y={top + 92 * s} width={W - 36 * s} height={116 * s} rx={12 * s} fill={shown ? "#10251c" : "#2b2b2b"} stroke={INK} strokeWidth={5} />
        {shown && fig ? (roll >= 1 ? <Txt x={x} y={top + 152 * s} size={fs} fill="#7dff9b" weight={800}>{fig}</Txt> : <RollFig x={x} y={top + 152 * s} size={fs} fig={fig} r={roll} fill="#7dff9b" />) : null}
        {!shown ? <Txt x={x} y={top + 152 * s} size={fs} fill="#7dff9b" weight={800} deco>--.--</Txt> : null}
      </g>
      <rect x={x - W / 2 + 30 * s} y={top + 232 * s} width={W - 60 * s} height={18 * s} rx={6} fill="#d9d2c4" stroke={INK} strokeWidth={3} />
      <rect x={x - W / 2 + 30 * s} y={top + 268 * s} width={W - 60 * s} height={18 * s} rx={6} fill="#d9d2c4" stroke={INK} strokeWidth={3} />
      <path d={`M${x + W / 2} ${top + 120 * s} q ${70 * s} ${20 * s} ${54 * s} ${150 * s + Math.sin(t / 11) * 4} q ${-6 * s} ${40 * s} ${-30 * s} ${46 * s}`} fill="none" stroke={INK} strokeWidth={12 * s} strokeLinecap="round" />
      <rect x={x + W / 2 + 6 * s} y={top + 96 * s} width={34 * s} height={64 * s} rx={8 * s} fill="#3a3a3a" stroke={INK} strokeWidth={4} />
    </Alive>
  );
};

/** A fuel nozzle hanging on its hose from above (tip at x, y), swinging; a drop forms and falls from `drop` (frame). */
export const Nozzle: React.FC<{ x: number; y: number; s?: number; k?: number; t: number; drop?: number; swing?: number }> = ({ x, y, s = 1, k = 1, t, drop, swing = 0 }) => {
  if (k <= 0) return null;
  const a = 6 * Math.sin(t / 14) + swing;
  const u = drop !== undefined ? Math.max(0, Math.min(1, (t - drop) / 16)) : 0;
  return (
    <g transform={`rotate(${a} ${x} ${y - 420 * s})`} data-probe="skip" opacity={Math.min(1, k)}>
      <path d={`M${x + 40 * s} ${y - 900 * s} C ${x + 10 * s} ${y - 640 * s}, ${x + 120 * s} ${y - 420 * s}, ${x + 80 * s} ${y - 160 * s}`} fill="none" stroke={INK} strokeWidth={30 * s} strokeLinecap="round" />
      <path d={`M${x + 40 * s} ${y - 900 * s} C ${x + 10 * s} ${y - 640 * s}, ${x + 120 * s} ${y - 420 * s}, ${x + 80 * s} ${y - 160 * s}`} fill="none" stroke="#2f2f2f" strokeWidth={18 * s} strokeLinecap="round" />
      {/* the nozzle: a chunky grip on the hose's end, a trigger under it in its guard, a steel spout bent down to the tip */}
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M -10 -180 L 60 -196 Q 84 -200 88 -176 L 100 -110 Q 104 -88 82 -84 L 30 -74 Q 10 -70 4 -92 Z" fill="#2fa84f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 4 -170 L 50 -182" stroke="#7fe09a" strokeWidth={9} strokeLinecap="round" />
        <path d="M 30 -80 Q 40 -30 86 -44 L 90 -82" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <path d="M 44 -82 Q 52 -56 74 -60" fill="none" stroke="#d9d2c4" strokeWidth={10} strokeLinecap="round" />
        <path d="M 2 -150 L -46 -140 Q -70 -134 -60 -96 L -14 0" fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 2 -150 L -46 -140 Q -70 -134 -60 -96 L -14 0" fill="none" stroke="#b9c0c7" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {u > 0 && u < 1 ? <path d={`M${x - 6 * s} ${y + 8 + u * 260 * s} q ${14 * s} ${22 * s} 0 ${34 * s} q ${-14 * s} ${-12 * s} 0 ${-34 * s} Z`} fill="#ffcd3a" stroke={INK} strokeWidth={4} /> : null}
    </g>
  );
};

/** A tax gauge bar (foot at x, y): a glass tube that fills to `frac` 0..1 of `h`, the liquid level wobbling; a % sign under it. */
export const GaugeBar: React.FC<{ x: number; y: number; h: number; frac: number; k?: number; w?: number; color?: string; t: number; hit?: number }> = ({ x, y, h, frac, k = 1, w = 70, color = "#e8453c", t, hit }) => {
  if (k <= 0) return null;
  const f = Math.max(0, Math.min(1, frac)) * Math.min(1, k);
  const wob = f > 0 ? Math.sin(t / 5) * 3 : 0;
  return (
    <Alive x={x} y={y - h / 2} k={1} hit={hit} idle={0.1}>
      <g data-probe="skip">
        <rect x={x - w / 2} y={y - h} width={w} height={h} rx={w / 2} fill="#ffffff" opacity={0.35} stroke={INK} strokeWidth={5} />
        <rect x={x - w / 2 + 8} y={y - 8 - (h - 16) * f + wob} width={w - 16} height={Math.max(0, (h - 16) * f - wob)} rx={(w - 16) / 2} fill={color} />
        <rect x={x - w / 2 + 14} y={y - h + 16} width={10} height={h - 40} rx={5} fill="#ffffff" opacity={0.5} />
      </g>
    </Alive>
  );
};

/** A little car (side view), wheels at y, centre x, facing right; `roll` px travelled turns the wheels. */
export const Car: React.FC<{ x: number; y: number; s?: number; roll?: number; k?: number; tone?: string }> = ({ x, y, s = 1, roll = 0, k = 1, tone = "#3d8bd9" }) => {
  if (k <= 0) return null;
  const a = roll / (22 * s) * 57.3;
  const wheel = (cx: number) => (
    <g transform={`rotate(${a} ${cx} ${y - 22 * s})`}>
      <circle cx={cx} cy={y - 22 * s} r={22 * s} fill="#2b2b2b" stroke={INK} strokeWidth={4} />
      <line x1={cx - 14 * s} y1={y - 22 * s} x2={cx + 14 * s} y2={y - 22 * s} stroke="#bbb" strokeWidth={4} />
    </g>
  );
  return (
    <g data-probe="skip" opacity={Math.min(1, k)}>
      <ellipse cx={x} cy={y + 2} rx={90 * s} ry={10 * s} fill={INK} opacity={0.3} />
      <path d={`M${x - 90 * s} ${y - 30 * s} L${x - 84 * s} ${y - 64 * s} L${x - 40 * s} ${y - 70 * s} L${x - 18 * s} ${y - 104 * s} L${x + 40 * s} ${y - 104 * s} L${x + 66 * s} ${y - 70 * s} L${x + 92 * s} ${y - 62 * s} L${x + 94 * s} ${y - 30 * s} Z`} fill={tone} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${x - 10 * s} ${y - 96 * s} L${x + 36 * s} ${y - 96 * s} L${x + 54 * s} ${y - 72 * s} L${x - 26 * s} ${y - 72 * s} Z`} fill="#cfefff" stroke={INK} strokeWidth={4} />
      {wheel(x - 52 * s)}{wheel(x + 56 * s)}
    </g>
  );
};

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

/** A padlock (centre x, y) that snaps open as `open` goes 0 → 1 (the shackle lifts and swings). */
export const Padlock: React.FC<{ x: number; y: number; s?: number; k: number; open?: number }> = ({ x, y, s = 1, k, open = 0 }) => {
  if (k <= 0) return null;
  const o = Math.max(0, Math.min(1, open));
  return (
    <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)})`} opacity={1 - Math.max(0, o - 0.6) / 0.4} data-probe="skip">
      <path d={`M -22 0 L -22 -26 A 22 22 0 0 1 22 -26 L 22 ${-4 - 26 * o}`} transform={`translate(0 ${-24 * o}) rotate(${-30 * o} 22 0)`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <rect x={-34} y={-6} width={68} height={56} rx={10} fill="#ffcd3a" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={18} r={7} fill={INK} />
    </g>
  );
};

/** A petrol station on the map at screen (x, y): the dispenser, its board on a stem above with the name and the figure
 *  (params) rolling up from frame `at`, and a gauge bar beside it filling to `pct` of 40. `q` shows a '?' board instead. */
export const Station: React.FC<{ x: number; y: number; t: number; at: number; name: string; fig?: string; pct?: number; s?: number; k?: number; out?: number;
  q?: string; lock?: number; unlock?: number; dx?: number; gauge?: boolean; tone?: string; hit?: number; size?: number;
  /** keep the name board up (no exit) when the station is shown without a figure: the hook's boards carried into the next beat */
  hold?: boolean;
  /** coins thrown up from behind the board while its figure rolls (a tax being collected) */
  coins?: boolean }> = ({
  x, y, t, at, name, fig, pct = 0, s = 0.8, k = 1, out, q, lock = 0, unlock = 0, dx = 0, gauge = true, tone = "#d7262e", hit, size = 46, hold = false, coins = false,
}) => {
  if (k <= 0) return null;
  const H = 380 * s;
  const shown = t >= at;
  const kk = Math.max(0, Math.min(1, (t - at) / 9));
  const fill = Math.max(0, Math.min(1, (t - at - 4) / 22));
  return (
    <g>
      <Pump x={x} y={y} s={s} k={k} hit={hit ?? at} out={out} t={t} flip={shown ? 1 : 0} roll={1} tone={tone} />
      {gauge && pct > 0 ? <GaugeBar x={x + 175 * s} y={y} h={300 * s} frac={(pct / 40) * fill} t={t} color={COLOUR_BY(pct)} hit={at + 20} /> : null}
      {shown && fig ? (
        <Board x={x} y={y - H} name={name} fig={fig} k={Math.min(1, k) * (0.2 + 0.8 * kk)} hit={at + 8} out={out} dx={dx} dy={-230} size={size} rollAt={at + 2} rollDur={24} swingAt={at} t={t} coins={coins} />
      ) : (
        <Board x={x} y={y - H} name={name} fig={q ?? "?"} k={Math.min(1, k)} hit={hit} out={shown && !hold ? at : out} dx={dx} dy={-230} size={size} t={t} tone={hold ? "#fffaf0" : "#e9e2d2"} swingAt={hold ? hit : -30} />
      )}
      {lock > 0 ? <Padlock x={x + dx + 150} y={y - H - 250} s={1.1} k={lock} open={unlock} /> : null}
    </g>
  );
};

/** A gauge colour by rate: pale gold for low, deep red for high (reads the number only to colour the bar). */
export const COLOUR_BY = (pct: number): string => (pct < 12 ? "#f2c14e" : pct < 22 ? "#f29e4c" : pct < 30 ? "#e2553f" : "#a3172e");

/** The states painted by the end of each beat, so every beat opens on the last one's map. */
export const PAINTED: string[][] = [
  ["West Bengal", "Delhi"],
  [],
  ["Gujarat"],
  ["Rajasthan", "Madhya Pradesh"],
  ["Karnataka", "Kerala", "Andhra Pradesh", "Telangana"],
  ["Lakshadweep", "Andaman and Nicobar"],
  [],
  [],
];
/** Every state painted before beat `i` (0-based), lit. */
export const before = (i: number): Record<string, StateFx> =>
  Object.fromEntries(PAINTED.slice(0, i).flat().map((n) => [n, lit(n)]));
