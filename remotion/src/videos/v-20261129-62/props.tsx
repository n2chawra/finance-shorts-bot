// Shared pieces for "Kerala ka naam ab Kerala nahi? Naam badalne wale states": the states that changed their names,
// oldest first, each made on screen on its year: a year board drops, the old name pops and is struck out, the state
// paints in and its new name stamps on; the last is Kerala, Keralam since 2026. Device: the name-swap fill-up on India's
// official map (flat/india.tsx). Every year comes from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { IndiaMap, frameOf, type StateFx } from "../../flat/india";
import { useMap } from "../../flat/map";

export type Frame = { center: [number, number]; scale: number };
const DEG = 180 / Math.PI;

/** These states framed in the frame's upper part (their middle `lift` px above the frame's middle), so the captions
 * keep the bottom. `zoom` < 1 pulls back from the tight fit. */
export const fit = (names: string[], zoom = 1, pad = 150, lift = 260): Frame => {
  const f = frameOf(names, 1080, 1250, pad);
  const scale = f.scale * zoom;
  return { center: [f.center[0], f.center[1] - (lift / scale) * DEG], scale };
};
export const lerpF = (a: Frame, b: Frame, k: number): Frame => {
  const q = Math.max(0, Math.min(1, k));
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * q) };
};

/** Each renamed state: its colour, old and new name (Devanagari), and where its camera sits. */
export const R = {
  kerala: { state: "Kerala", fill: "#2fb37a", old: "केरल", neu: "केरलम", gold: "#ff5fa8" },
  up: { state: "Uttar Pradesh", fill: "#f2a33a", old: "यूनाइटेड प्रोविंसेज़", neu: "उत्तर प्रदेश" },
  tn: { state: "Tamil Nadu", fill: "#e8604c", old: "मद्रास स्टेट", neu: "तमिलनाडु" },
  ka: { state: "Karnataka", fill: "#f5c542", old: "मैसूर स्टेट", neu: "कर्नाटक" },
  uk: { state: "Uttarakhand", fill: "#5ab0e8", old: "उत्तरांचल", neu: "उत्तराखंड" },
  od: { state: "Odisha", fill: "#b07ce0", old: "उड़ीसा", neu: "ओडिशा" },
} as const;
export type Key = keyof typeof R;
export const ORDER: Key[] = ["up", "tn", "ka", "uk", "od"];

export const FRAMES: Record<Key | "all" | "hook", Frame> = {
  hook: fit(["Kerala", "Tamil Nadu"], 1.05, 120, 230),
  kerala: fit(["Kerala"], 0.9, 200, 230),
  up: fit(["Uttar Pradesh", "Uttarakhand"], 0.9),
  tn: fit(["Tamil Nadu", "Kerala"], 0.95),
  ka: fit(["Karnataka"], 0.85),
  uk: fit(["Uttarakhand", "Himachal Pradesh"], 0.8),
  od: fit(["Odisha"], 0.85),
  all: fit(["India"], 1, 60, 180),
};

/** The map with these renamed states painted (`done` fully, the current one with its own effects). */
export const MapWith: React.FC<{ f: Frame; done: Key[]; cur?: Record<string, StateFx>; kerala?: StateFx; t?: number; children?: React.ReactNode }> = ({ f, done, cur = {}, kerala, t = 0, children }) => {
  const states: Record<string, StateFx> = { Kerala: kerala ?? { fill: R.kerala.fill, lift: 0.3 } };
  for (const k of done) states[R[k].state] = { fill: R[k].fill, lift: 0.2 };
  return <IndiaMap w={1080} h={1920} frame={f} states={{ ...states, ...cur }} dim={0.42} sheet="#f1e6cf"><SeaBands t={t} />{children}</IndiaMap>;
};

/** A state's middle on screen. */
export const AtState: React.FC<{ state: string; children: (x: number, y: number) => React.ReactNode }> = ({ state, children }) => {
  const { path } = useMap();
  return <StateMid state={state} path={path}>{children}</StateMid>;
};
import data from "../../flat/data/india.json";
type Feat = { type: "Feature"; properties: { name: string }; geometry: unknown };
const STATES = (data as unknown as { states: Feat[] }).states;
const StateMid: React.FC<{ state: string; path: ReturnType<typeof useMap>["path"]; children: (x: number, y: number) => React.ReactNode }> = ({ state, path, children }) => {
  const s = STATES.find((q) => q.properties.name === state);
  if (!s) return null;
  const [x, y] = path.centroid(s as unknown as Parameters<typeof path.centroid>[0]);
  if (!isFinite(x)) return null;
  return <>{children(x, y)}</>;
};


/** The open sea as bold wave bands drifting with `t`, drawn only outside India and its land neighbours, so the sea
 * round the peninsula never reads as an empty sheet (as in v-20261129-61). */
const ND = data as unknown as { outline: Feat; neighbours: Feat[] };
export const SeaBands: React.FC<{ t: number }> = ({ t }) => {
  const { path, proj } = useMap();
  const pd = (f: Feat) => path(f as unknown as Parameters<typeof path>[0]) ?? "";
  // no open sea north of the Bay of Bengal's head (about 23° N): the bands stop there, off the Himalaya and Tibet
  const top = Math.max(-400, (proj([80, 23]) as [number, number] | null)?.[1] ?? -400);
  return (
    <g data-probe="skip" opacity={0.55}>
      <defs>
        <pattern id="v2962sea" patternUnits="userSpaceOnUse" width={240} height={140} patternTransform={`translate(${(t * 0.7) % 240} ${Math.sin(t / 20) * 6})`}>
          <path d="M 0 50 q 30 -28 60 0 t 60 0 t 60 0 t 60 0 L 240 105 q -30 -24 -60 0 t -60 0 t -60 0 t -60 0 Z" fill="#4c97c6" />
          <path d="M 0 50 q 30 -28 60 0 t 60 0 t 60 0 t 60 0" fill="none" stroke="#c4e7f7" strokeWidth={10} strokeLinecap="round" />
        </pattern>
        <mask id="v2962mask" maskUnits="userSpaceOnUse" x={-400} y={-400} width={1880} height={2720}>
          <rect x={-400} y={-400} width={1880} height={2720} fill="#fff" />
          <path d={pd(ND.outline)} fill="#000" stroke="#000" strokeWidth={24} />
          {ND.neighbours.map((n, i) => <path key={i} d={pd(n)} fill="#000" stroke="#000" strokeWidth={10} />)}
        </mask>
      </defs>
      <rect x={-400} y={top} width={1880} height={2720} fill="url(#v2962sea)" mask="url(#v2962mask)" />
    </g>
  );
};

/** A name pill centred at (x, y); `strike` 0..1 draws a red line through it, `stamp` springs it in from big. */
export const NamePill: React.FC<{ x: number; y: number; text: string; k: number; size?: number; strike?: number; stamp?: boolean; bg?: string; fg?: string }> = ({ x, y, text, k, size = 58, strike = 0, stamp = false, bg = "#ffffff", fg = INK }) => {
  if (k <= 0) return null;
  const W = Math.max(180, text.length * size * 0.58 + 70), H = size * 1.55;
  const px = Math.min(Math.max(x, W / 2 + 50), 1080 - 170 - W / 2), py = Math.min(y, 1920 - 600 - H / 2);
  const q = Math.min(1, k);
  const s = stamp ? 1.5 - 0.5 * q : 0.6 + 0.4 * q;
  return (
    <g transform={`translate(${px} ${py}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 6} y={-H / 2 + 8} width={W} height={H} rx={H / 2} fill={INK} opacity={0.35} />
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={H / 2} fill={bg} stroke={INK} strokeWidth={STROKE * 0.7} />
      <Txt x={0} y={2} size={size} fill={fg} weight={800}>{text}</Txt>
      {strike > 0 ? <line x1={-W / 2 + 20} y1={4} x2={-W / 2 + 20 + (W - 40) * Math.min(1, strike)} y2={-4} stroke="#e8453c" strokeWidth={12} strokeLinecap="round" /> : null}
    </g>
  );
};

/** A hanging year board at (x, y): a yellow board on two cords, dropping in with `k` and swinging. */
export const YearBoard: React.FC<{ x: number; y: number; k: number; year: string; t: number; big?: boolean; glow?: number }> = ({ x, y, k, year, t, big = false, glow = 0 }) => {
  if (k <= 0) return null;
  const fs = big ? 120 : 92, W = year.length * fs * 0.62 + 90, H = fs * 1.5;
  const bx = Math.min(Math.max(x, W / 2 + 50), 1080 - 170 - W / 2);
  const drop = (1 - Math.min(1, k)) * -260;
  return (
    <g transform={`translate(${bx} ${y + drop}) rotate(${Math.sin(t / 10) * 2})`} opacity={Math.min(1, k * 2)}>
      <line x1={-W / 3} y1={-H / 2} x2={-W / 4} y2={-H / 2 - 70} stroke={INK} strokeWidth={5} />
      <line x1={W / 3} y1={-H / 2} x2={W / 4} y2={-H / 2 - 70} stroke={INK} strokeWidth={5} />
      {glow > 0 ? <rect x={-W / 2 - 18} y={-H / 2 - 18} width={W + 36} height={H + 36} rx={26} fill="#ffd84a" opacity={0.45 * glow} data-probe="skip" /> : null}
      <rect x={-W / 2 + 8} y={-H / 2 + 10} width={W} height={H} rx={18} fill={INK} opacity={0.4} />
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={18} fill="#ffc43d" stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={0} size={fs} fill={INK} weight={900}>{year}</Txt>
    </g>
  );
};

/** One renamed state on its year: the camera moves from `from` to this state's frame on the year word, the year board
 * drops, the old name pops and is struck out on "बना", the state paints in from its middle and the new name stamps on
 * the last word. Event keys: "main" (the year), `oldKey` (the old name), "bana", `newKey` (the new name). */
export const renameBeat = (key: Key, from: Frame, done: Key[], oldKey: string, newKey: string) => {
  const Beat: React.FC<SceneProps> = (p) => {
    const m = motion(p);
    const year = (p.beat.params as { fig?: { year?: string } }).fig?.year ?? "";
    const r = R[key];
    const mn = m.at("main", 2), ol = m.at(oldKey, 18), bn = m.at("bana", 34), nw = m.at(newKey, 42), ak = m.at("aakhri", -999);
    const f0 = lerpF(from, FRAMES[key], m.lerp([0, mn + 18], [0, 1]));
    const f = lerpF(f0, { center: FRAMES[key].center, scale: FRAMES[key].scale * 1.12 }, m.lerp([nw - 2, m.end], [0, 1]));
    const paint = m.lerp([nw - 4, nw + 14], [0, 1]);
    return (
      <Stage p={p} bg="#16354d" vignette={0.3}>
        <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(nw + 2, 6)}>
          <MapWith f={f} t={m.t} done={done} cur={paint > 0 ? { [r.state]: { fill: r.fill, paint, lift: 0.5 * paint, trace: m.lerp([nw, nw + 24], [0, 1]) } } : { [r.state]: { fill: "#f1e6cf", trace: m.lerp([ol, ol + 24], [0, 1]) } }}>
            <AtState state={r.state}>{(x, y) => (
              <g>
                <YearBoard x={x} y={y - 330} k={m.pop(mn, 12)} year={year} t={m.t} glow={m.pulse(mn + 6, 12)} />
                <NamePill x={x} y={y - 150} text={r.old} k={m.pop(ol, 12)} strike={m.lerp([bn, bn + 10], [0, 1])} size={54} />
                <g transform={`translate(${12 * Math.sin(m.t / 1.5) * m.pulse(ak, 14)} 0)`}><NamePill x={x} y={y - 20} text={r.neu} k={m.pop(nw, 10)} stamp size={64} bg={r.fill} /></g>
                <Question x={Math.min(x + 260, 840)} y={y - 20} k={ak > 0 ? m.pop(ak, 10) : 0} r={60} t={m.t} />
              </g>
            )}</AtState>
          </MapWith>
        </View>
      </Stage>
    );
  };
  return Beat;
};

/** A big question mark in a white disc at (x, y). */
export const Question: React.FC<{ x: number; y: number; k: number; r?: number; t?: number }> = ({ x, y, k, r = 90, t = 0 }) => {
  if (k <= 0) return null;
  const s = 0.6 + 0.4 * Math.min(1, k) + 0.15 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 8) * 6}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle cx={6} cy={8} r={r} fill={INK} opacity={0.35} />
      <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <Txt x={0} y={4} size={r * 1.4} fill="#e8453c" weight={900}>?</Txt>
    </g>
  );
};

/** A round government seal stamped beside (x, y): `k` springs it in. */
export const Seal: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const s = 1.5 - 0.5 * Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) rotate(${-12 + Math.sin(t / 15) * 2}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle r={100} fill={INK} opacity={0.35} transform="translate(6 8)" />
      <circle r={100} fill="#c0392b" stroke={INK} strokeWidth={6} />
      <circle r={82} fill="none" stroke="#ffd9d2" strokeWidth={5} strokeDasharray="10 8" />
      <Txt x={0} y={4} size={50} fill="#ffffff" weight={900}>संसद</Txt>
    </g>
  );
};

/** A comment bubble at (x, y). */
export const Bubble: React.FC<{ x: number; y: number; k: number; text: string }> = ({ x, y, k, text }) => {
  if (k <= 0) return null;
  const s = 0.5 + 0.5 * Math.min(1, k);
  const W = Math.max(260, text.length * 30 + 80), H = 110;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <path d={`M ${-W / 2 + 40} ${H / 2} L ${-W / 2 + 30} ${H / 2 + 46} L ${-W / 2 + 90} ${H / 2} Z`} fill="#ffffff" stroke={INK} strokeWidth={STROKE * 0.7} />
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={30} fill="#ffffff" stroke={INK} strokeWidth={STROKE * 0.7} />
      <Txt x={0} y={4} size={54} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};

const props = { R, ORDER };
export default props;
