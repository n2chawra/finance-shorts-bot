// Shared pieces for "Aapka state kitna purana hai?" (India Maps: the year every state was formed, the map filling
// state by state in that order, Telangana last). India's official map from flat/india.tsx. Which state belongs to which
// year comes from the topic's sourced items; every year shown comes from params.fig.
import React from "react";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { CoastSurf, IndiaMap, SeaRipples, StateTag, frameOf, lerpFrame, stateColours, type StateFx } from "../../flat/india";

export { lerpFrame, StateTag };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const G50 = ["Assam", "Bihar", "Odisha", "Rajasthan", "Uttar Pradesh", "West Bengal"];
export const G56 = ["Andhra Pradesh", "Karnataka", "Kerala", "Madhya Pradesh", "Tamil Nadu"];
export const G60 = ["Gujarat", "Maharashtra", "Nagaland", "Punjab", "Haryana"];
export const G71 = ["Himachal Pradesh", "Manipur", "Meghalaya", "Tripura", "Sikkim"];
export const G87 = ["Goa", "Arunachal Pradesh", "Mizoram"];
export const G00 = ["Chhattisgarh", "Jharkhand", "Uttarakhand"];
export const NEWEST = "Telangana";
export const ALL = [...G50, ...G56, ...G60, ...G71, ...G87, ...G00, NEWEST];

const TONES = ["#e8453c", "#f08a3c", "#ffc43d", "#2fb5a5", "#3d8bd9", "#b467c9", "#e66aa0", "#8fbf3f"];
export const COLOUR: Record<string, string> = { ...stateColours(TONES, ALL, 1), [NEWEST]: "#ffd84a" };

const up = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - px / (f.scale * Math.PI / 180)], scale: f.scale });
const fit = (names: string[], pad: number, h = 1300, lift = 300): Frame => up(frameOf(names, 1080, h, pad), lift);

export const F = {
  india: fit(["India"], 50, 1420, 250),
  north: fit(["Rajasthan", "Uttar Pradesh", "Bihar", "West Bengal", "Odisha"], 70),
  east: fit(["Assam", "West Bengal", "Odisha", "Bihar"], 80),
  south: fit(["Andhra Pradesh", "Karnataka", "Kerala", "Tamil Nadu", "Madhya Pradesh", "Telangana"], 70),
  west: fit(["Gujarat", "Maharashtra"], 90),
  ne: fit(["Nagaland", "Manipur", "Meghalaya", "Tripura", "Mizoram", "Sikkim", "Arunachal Pradesh"], 70),
  nw: fit(["Punjab", "Haryana", "Himachal Pradesh", "Uttarakhand"], 90),
  mid: fit(["Chhattisgarh", "Jharkhand", "Uttarakhand", "Madhya Pradesh"], 70),
  deccan: fit(["Telangana", "Andhra Pradesh", "Karnataka"], 90),
  goa: fit(["Goa", "Karnataka", "Maharashtra"], 110),
  band: fit(["Goa", "Maharashtra", "Arunachal Pradesh", "Mizoram", "Telangana"], 60),
} satisfies Record<string, Frame>;

export type BeatId = "hook" | "old" | "y56" | "y60" | "y71" | "turn" | "y2000" | "payoff" | "loop";
const ORDER: [BeatId, string[]][] = [["old", G50], ["y56", G56], ["y60", G60], ["y71", G71], ["turn", G87], ["y2000", G00], ["payoff", [NEWEST]]];
/** The states painted before a beat starts. */
export const doneBefore = (b: BeatId): string[] => {
  if (b === "loop") return ALL;
  const i = ORDER.findIndex(([id]) => id === b);
  return i <= 0 ? [] : ORDER.slice(0, i).flatMap(([, s]) => s);
};
export const painted = (names: string[]): Record<string, StateFx> => Object.fromEntries(names.map((n) => [n, { fill: COLOUR[n]! }]));

/** The map with the camera at `frame`. */
export const MapView: React.FC<{ frame: Frame; states: Record<string, StateFx>; dim?: number; t?: number; children?: React.ReactNode }> = ({ frame, states, dim = 0.45, t = 0, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim}>
    <g data-probe="skip"><SeaRipples t={t} gap={56} /><CoastSurf t={t} k={0.8} /></g>
    {children}
  </IndiaMap>
);

/** A tear-off calendar sheet (screen pixels, its middle at x, y) showing `year`; `flip` 0 -> 1 turns the old sheet away
 * over `prev`. `hit` punches it on a word. */
export const Calendar: React.FC<{ x: number; y: number; k: number; year: string; prev?: string; flip?: number; hit?: number; w?: number }> = ({ x, y, k, year, prev, flip = 1, hit, w = 330 }) => {
  if (k <= 0) return null;
  const h = w * 0.95, q = Math.max(0, Math.min(1, flip));
  const sheet = (txt: string, o: number, ry: number) => (
    <g opacity={o} transform={`translate(0 ${-h / 2 + 40}) scale(1 ${Math.max(0.02, Math.cos(ry))}) translate(0 ${h / 2 - 40})`}>
      <Block x={-w / 2} y={-h / 2 + 40} w={w} h={h - 40} r={18} fill="#ffffff" sw={STROKE} shadow={false} />
      <Txt x={0} y={h * 0.12} size={Math.min(120, (w - 40) / Math.max(1, txt.length * 0.6))} fill={INK} weight={900}>{txt}</Txt>
    </g>
  );
  return (
    <Alive x={x} y={y + h / 2} k={k} hit={hit} idle={0.5}>
      <g transform={`translate(${x} ${y})`}>
        <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={18} fill={INK} opacity={0.35} />
        {sheet(prev && q < 0.5 ? "" : year, 1, 0)}
        {prev && q < 0.5 ? sheet(prev, 1, q * Math.PI) : null}
        <Block x={-w / 2} y={-h / 2} w={w} h={70} r={18} fill="#e8453c" sw={STROKE} shadow={false} />
        <circle cx={-w / 4} cy={-h / 2 + 4} r={12} fill="#ffffff" stroke={INK} strokeWidth={5} />
        <circle cx={w / 4} cy={-h / 2 + 4} r={12} fill="#ffffff" stroke={INK} strokeWidth={5} />
      </g>
    </Alive>
  );
};

/** A school bag (screen pixels, its foot at x, y). */
export const SchoolBag: React.FC<{ x: number; y: number; k: number; hit?: number; s?: number }> = ({ x, y, k, hit, s = 1 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -200;
  return (
    <Alive x={x} y={y} k={k} hit={hit} shadow={110 * s}>
      <g transform={`translate(${x} ${y + drop}) scale(${s})`}>
        <path d="M -40 -150 C -40 -200 40 -200 40 -150" fill="none" stroke={INK} strokeWidth={14} />
        <path d="M -40 -150 C -40 -200 40 -200 40 -150" fill="none" stroke="#6b4a2f" strokeWidth={8} />
        <Block x={-70} y={-160} w={140} h={160} r={30} fill="#3d8bd9" sw={STROKE} shadow={false} />
        <Block x={-50} y={-80} w={100} h={60} r={14} fill="#2a6fb8" sw={5} shadow={false} />
        <rect x={-30} y={-60} width={60} height={8} rx={4} fill="#ffd84a" />
      </g>
    </Alive>
  );
};

/** A question mark in a white disc. */
export const Question: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 60 }) => {
  if (k <= 0) return null;
  const s = 0.6 + 0.4 * Math.min(1, k) + 0.15 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle cx={6} cy={8} r={r} fill={INK} opacity={0.35} />
      <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <Txt x={0} y={4} size={r * 1.4} fill="#e8453c" weight={900}>?</Txt>
    </g>
  );
};

export default MapView;
