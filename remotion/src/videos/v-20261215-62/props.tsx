// Shared pieces for "Myanmar mein khana, India mein neend? Longwa" (India Maps, borders_strategy): India's official map
// on the north-east, Myanmar beside it under its flag; the India-Myanmar border draws on state by state with each
// stretch's length on a road sign (params.fig); Longwa's pin sits on the line with a cooking pot on the Myanmar side and
// a bed on the India side. No figure is typed here.
import React from "react";
import { INK, STROKE, SourceLine, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { MapCtx, useAt } from "../../flat/map";
import { BorderLine, IndiaMap, Neighbour, stateShape, type StateFx } from "../../flat/india";
import type { SceneProps } from "../../scenes/kit";

export type LL = [number, number];
export type M = ReturnType<typeof motion>;
export type Cam = { c: LL; ppd: number };

export const BG = "#1d2a22";
export const COLOUR: Record<string, string> = {
  Nagaland: "#2fb5a5", "Arunachal Pradesh": "#f08a3c", Manipur: "#3d8bd9", Mizoram: "#b467c9",
};
export const LONGWA: LL = [95.21, 26.65];
export const SIGN: Record<string, LL> = {
  "Arunachal Pradesh": [96.5, 27.35], Nagaland: [95.15, 26.1], Manipur: [94.45, 24.4], Mizoram: [93.3, 23.0],
};

export const C = {
  hook0: { c: [94.55, 26.25], ppd: 240 },
  longwa: { c: [95.0, 26.6], ppd: 320 },
  naga: { c: [94.7, 26.0], ppd: 220 },
  aru: { c: [95.8, 27.5], ppd: 135 },
  southWide: { c: [94.6, 25.2], ppd: 105 },
  manipur: { c: [94.0, 24.6], ppd: 160 },
  mizoram: { c: [93.2, 23.4], ppd: 150 },
  ne: { c: [94.6, 25.4], ppd: 82 },
} satisfies Record<string, Cam>;

const lerpCam = (a: Cam, b: Cam, k: number): Cam => {
  const q = Math.max(0, Math.min(1, k));
  return { c: [a.c[0] + (b.c[0] - a.c[0]) * q, a.c[1] + (b.c[1] - a.c[1]) * q], ppd: Math.exp(Math.log(a.ppd) + (Math.log(b.ppd) - Math.log(a.ppd)) * q) };
};
export const camAt = (m: M, keys: [number, Cam, number?][]): Cam => {
  let f = keys[0]![1];
  for (let i = 1; i < keys.length; i++) f = lerpCam(f, keys[i]![1], m.lerp([keys[i]![0] - 3, keys[i]![0] + (keys[i]![2] ?? 20)], [0, 1]));
  return { c: [f.c[0] + m.wave(150, 0.02), f.c[1] + m.wave(190, 0.015)], ppd: f.ppd };
};
const toFrame = (cam: Cam): { center: LL; scale: number } => ({ center: [cam.c[0], cam.c[1] - 100 / cam.ppd], scale: cam.ppd * 180 / Math.PI });

export const At: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** A green road sign on a post (its foot at x, y) carrying a length from params.fig. */
export const LenSign: React.FC<{ x: number; y: number; text: string; k: number; hit?: number; out?: number; dx?: number; dy?: number; fs?: number }> = ({ x, y, text, k, hit, out, dx = 0, dy = -150, fs = 60 }) => {
  if (k <= 0) return null;
  const w = Math.max(fs * 4, text.length * fs * 0.6 + fs), h = fs * 1.75;
  const cx = x + dx, cy = y + dy;
  return (
    <Alive x={cx} y={cy} k={k} hit={hit} out={out} idle={0.4}>
      <line x1={x} y1={y} x2={cx} y2={cy + h / 2} stroke={INK} strokeWidth={8} />
      <circle cx={x} cy={y} r={11} fill="#ffd84a" stroke={INK} strokeWidth={4} />
      <rect x={cx - w / 2 + 8} y={cy - h / 2 + 10} width={w} height={h} rx={14} fill={INK} opacity={0.35} />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={14} fill="#1f7a44" stroke={INK} strokeWidth={STROKE} />
      <rect x={cx - w / 2 + fs / 6} y={cy - h / 2 + fs / 6} width={w - fs / 3} height={h - fs / 3} rx={8} fill="none" stroke="#ffffff" strokeWidth={4} />
      {k >= 0.9 ? <Txt x={cx} y={cy + 2} size={fs} fill="#ffffff" weight={800}>{text}</Txt> : null}
    </Alive>
  );
};

/** A clay cooking pot over a small fire (its foot at x, y), steam rising. */
export const Pot: React.FC<{ x: number; y: number; s?: number; k: number; hit?: number; out?: number; t: number }> = ({ x, y, s = 1, k, hit, out, t }) => {
  if (k <= 0) return null;
  const lid = Math.max(0, Math.sin(t / 2.2)) * 6 * (0.5 + 0.5 * Math.sin(t / 23));
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5} shadow={150 * s}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {[-30, 0, 30].map((dx, i) => <path key={i} d={`M${dx - 14} 0 Q${dx} ${-46 - 10 * Math.sin(t / 4 + i)} ${dx + 14} 0 Z`} fill={i === 1 ? "#ffd84a" : "#f07b3f"} stroke={INK} strokeWidth={3} />)}
        <path d="M-62 -30 Q-70 -110 0 -112 Q70 -110 62 -30 Z" fill="#a8552e" stroke={INK} strokeWidth={STROKE} />
        <ellipse cx={0} cy={-110 - lid} rx={60} ry={15} fill="#6e3218" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-124 - lid} r={9} fill="#6e3218" stroke={INK} strokeWidth={3} />
        {[0, 1, 2].map((i) => {
          const ph = ((t / 40 + i / 3) % 1);
          return <circle key={i} cx={-20 + i * 20 + Math.sin(t / 9 + i) * 8} cy={-130 - ph * 90} r={12 + ph * 10} fill="#ffffff" opacity={0.6 * (1 - ph)} />;
        })}
      </g>
    </Alive>
  );
};

/** A bed with a pillow and a blanket (its foot at x, y). */
export const Bed: React.FC<{ x: number; y: number; s?: number; k: number; hit?: number; out?: number }> = ({ x, y, s = 1, k, hit, out }) => {
  if (k <= 0) return null;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.4} shadow={190 * s}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x={-100} y={-50} width={14} height={50} fill="#7a4a24" stroke={INK} strokeWidth={4} />
        <rect x={86} y={-30} width={14} height={30} fill="#7a4a24" stroke={INK} strokeWidth={4} />
        <rect x={-100} y={-104} width={18} height={70} rx={6} fill="#8a5a2b" stroke={INK} strokeWidth={4} />
        <rect x={-96} y={-62} width={196} height={32} rx={8} fill="#c98a4b" stroke={INK} strokeWidth={4} />
        <rect x={-34} y={-86} width={130} height={30} rx={10} fill="#3d8bd9" stroke={INK} strokeWidth={4} />
        <ellipse cx={-56} cy={-80} rx={30} ry={18} fill="#fffaf0" stroke={INK} strokeWidth={4} />
      </g>
    </Alive>
  );
};

/** One map beat on the north-east: Myanmar under its flag, the camera through `keys`, painted states, things on the map. */
export const MapBeat: React.FC<{
  p: SceneProps; keys: [string | number, Cam, number?][]; states: (m: M) => Record<string, StateFx>;
  border?: (m: M) => number; glow?: (m: M) => number; flagK?: (m: M) => number; nfill?: (m: M) => string; children?: (m: M) => React.ReactNode; over?: (m: M) => React.ReactNode; source?: boolean;
}> = ({ p, keys, states, border, glow, flagK, nfill, children, over, source }) => {
  const m = motion(p);
  const base = camAt(m, keys.map(([e, c, d], i) => [typeof e === "number" ? e : m.at(e, 12 + i * 30), c, d] as [number, Cam, number?]));
  const secs = ((p.beat.params as { camera?: { sec?: number }[] }).camera ?? []).map((c) => c.sec ?? 0).filter((s) => s > 0);
  let pan = 0;
  secs.forEach((s, i) => { const k = Math.round(s * p.fps); pan += (i % 2 === 0 ? 1 : -0.8) * m.lerp([k - 3, k + 18], [0, 1]); });
  const cam: Cam = { c: [base.c[0] + pan * 30 / base.ppd, base.c[1] - pan * 18 / base.ppd], ppd: base.ppd * (1 + 0.04 * pan) };
  return (
    <Stage p={p} bg={BG} vignette={0.3}>
      <View zoom={1.01 + m.wave(80, 0.008)}>
        <IndiaMap w={1080} h={1920} frame={toFrame(cam)} states={states(m)} dim={0.35} sheet="#efe5cf">
          <Neighbour name="Myanmar" fill={nfill ? nfill(m) : "#e8d9a8"} flag="Myanmar" flagK={flagK ? flagK(m) : 0.55} />
          <BorderLine name="Myanmar" k={border ? border(m) : 1} color="#ffd84a" width={10 + (glow ? glow(m) : 0) * 10} />
          {children ? children(m) : null}
        </IndiaMap>
      </View>
      {over ? over(m) : null}
      {source ? <SourceLine p={p} /> : null}
    </Stage>
  );
};

/** One state's stretch of the Myanmar border, revealed north to south as `k` goes 0 -> 1, with a glowing head. */
export const Stretch: React.FC<{ state: string; k: number; lat: [number, number]; color?: string; width?: number }> = ({ state, k, lat, color = "#fff27a", width = 14 }) => {
  const ctx = React.useContext(MapCtx);
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const shape = stateShape(state);
  if (!ctx || !shape || k <= 0) return null;
  const a = ctx.proj([94, lat[0]]), b = ctx.proj([94, lat[1]]);
  if (!a || !b) return null;
  const y = a[1] + (b[1] - a[1]) * Math.min(1, k);
  const d = ctx.path(shape) ?? "";
  return (
    <g data-probe="skip">
      <defs>
        <mask id={`s${uid}`}><path d={d} fill="none" stroke="#fff" strokeWidth={width * 2.4} strokeLinejoin="round" /></mask>
        <mask id={`r${uid}`}><rect x={-4000} y={-4000} width={9000} height={y + 4000} fill="#fff" /></mask>
      </defs>
      <g mask={`url(#s${uid})`}><g mask={`url(#r${uid})`}>
        <BorderLine name="Myanmar" k={1} color={color} width={width} />
      </g></g>
    </g>
  );
};

/** Mix two hex colours (k 0 -> a, 1 -> b). */
export const mix = (a: string, b: string, k: number): string => {
  const q = Math.max(0, Math.min(1, k));
  const h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * q).toString(16).padStart(2, "0")).join("");
};

export const paintOn = (m: M, name: string, a: number): StateFx => ({
  fill: COLOUR[name] ?? "#2fb5a5", paint: m.lerp([a, a + 14], [0, 1]), lift: 0.1 + 0.4 * m.pulse(a + 8, 14), trace: m.lerp([a, a + 22], [0, 1]),
});
export const lit = (name: string, k = 1): StateFx => ({ fill: COLOUR[name] ?? "#2fb5a5", k });

export type Params = { fig?: Record<string, string>; labels?: Record<string, string> };
export const paramsOf = (p: SceneProps) => {
  const q = p.beat.params as Params;
  return { fig: q.fig ?? {}, labels: q.labels ?? {} };
};

/** A small flag on a pole planted at (x, y): it rises up the pole on `k` and waves. */
export const Pennant: React.FC<{ x: number; y: number; flag: string; k: number; hit?: number; out?: number; s?: number; left?: boolean }> = ({ x, y, flag, k, hit, out, s = 1, left }) => {
  if (k <= 0) return null;
  const H = 230 * s, fw = 120 * s, fh = 80 * s, up = Math.min(1, k);
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5} shadow={40 * s}>
      <line x1={x} y1={y} x2={x} y2={y - H} stroke={INK} strokeWidth={9 * s} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x} y2={y - H} stroke="#d9d9d9" strokeWidth={4 * s} strokeLinecap="round" />
      <g transform={`translate(${left ? x - fw : x} ${y - H + (1 - up) * (H - fh)})`}>
        <FlagArt name={flag} x={0} y={0} w={fw} h={fh} wave />
        <rect x={0} y={0} width={fw} height={fh} fill="none" stroke={INK} strokeWidth={3} />
      </g>
    </Alive>
  );
};

/** A crescent moon with two stars bobbing over the bed: someone sleeps here. */
export const Sleep: React.FC<{ x: number; y: number; k: number; t: number; s?: number; out?: number }> = ({ x, y, k, t, s = 1, out }) => {
  if (k <= 0) return null;
  const bob = Math.sin(t / 14) * 10;
  return (
    <Alive x={x} y={y} k={k} out={out} idle={0.6}>
      <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
        <path d="M18 -42 A44 44 0 1 0 18 42 A34 34 0 1 1 18 -42 Z" fill="#ffe27a" stroke={INK} strokeWidth={5} />
        {[[50, -40, 0], [66, 6, 2]].map(([sx, sy, ph]) => (
          <path key={sx} transform={`translate(${sx} ${sy}) scale(${0.7 + 0.3 * Math.abs(Math.sin(t / 10 + ph!))})`} d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4 Z" fill="#fff6c8" stroke={INK} strokeWidth={3} />
        ))}
      </g>
    </Alive>
  );
};

/** Longwa's pin on the line with its name tag, the pot (Myanmar side, east) and the bed (India side, west). Optional:
 * flags planted beside each (`myFlag`, `inFlag`), a moon over the bed (`sleep`), and things leaving on `out`. */
export const Longwa: React.FC<{
  m: M; name: string; pinK: number; hit?: number; potK: number; potHit?: number; bedK: number; bedHit?: number; s?: number;
  myFlag?: number; inFlag?: number; sleep?: number; out?: number; tagOut?: number;
}> = ({ m, name, pinK, hit, potK, potHit, bedK, bedHit, s = 1, myFlag = 0, inFlag = 0, sleep = 0, out, tagOut }) => (
  <At at={LONGWA}>{(x, y) => (
    <g>
      <Pennant x={x - 330 * s} y={y + 30} flag="India" k={inFlag} out={out} s={s} />
      <Pennant x={x + 320 * s} y={y + 30} flag="Myanmar" k={myFlag} out={out} s={s} left />
      <Bed x={x - 190 * s} y={y + 40} s={1.3 * s} k={bedK} hit={bedHit} out={out} />
      <Sleep x={x - 170 * s} y={y - 130 * s} k={sleep} t={m.t} s={s} out={out} />
      <Pot x={x + 170 * s} y={y + 40} s={1.2 * s} k={potK} hit={potHit} out={out} t={m.t} />
      <Alive x={x} y={y} k={pinK} hit={hit} ring="#ffffff" ringR={60}>
        <circle cx={x} cy={y} r={22} fill="#e8453c" stroke={INK} strokeWidth={5} />
        <circle cx={x} cy={y} r={8} fill="#ffffff" />
      </Alive>
      {pinK > 0 && name ? (
        <Alive x={x} y={y - 260} k={pinK} idle={0.3} out={tagOut}>
          <rect x={x - 150} y={y - 310} width={300} height={90} rx={45} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
          <line x1={x} y1={y - 220} x2={x} y2={y - 24} stroke={INK} strokeWidth={5} />
          <Txt x={x} y={y - 264} size={56} fill={INK} weight={800}>{name}</Txt>
        </Alive>
      ) : null}
    </g>
  )}</At>
);
export default MapBeat;
