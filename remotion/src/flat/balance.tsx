// A balance scale on the flat kit (2026-12-16, for v-20261216-62): a brass stand, a beam that tips by `tilt` (degrees,
// + = right pan down) with a little swing on `hit`, two pans hanging on chains, each carrying a heap of people dots (`left`,
// `right`: dot counts, from params, never typed) poured in as `kl`/`kr` go 0 -> 1. Pure function of its props (`t` = the
// story clock for idle life). `panAt(x, y, w, tilt, side)` gives a pan's screen point, for things that fly into it.
import React from "react";
import { INK, Txt } from "./kit";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Where a pan hangs (its rim middle) for a balance at (`x`, `y`) with beam half-width `w` tipped by `tilt`. */
export const panAt = (x: number, y: number, w: number, tilt: number, side: -1 | 1): [number, number] => {
  const a = (tilt * Math.PI) / 180;
  return [x + side * w * Math.cos(a), y + side * w * Math.sin(a) + w * 0.62];
};

/** A heap of dots inside a pan: `n` dots of radius `r`, the first `shown` of them in, stacked from the bottom up. */
const Heap: React.FC<{ cx: number; cy: number; pw: number; n: number; shown: number; r: number; color: string; t: number }> = ({ cx, cy, pw, n, shown, r, color, t }) => {
  const per = Math.max(1, Math.floor((pw * 0.86) / (r * 2.1)));
  return (
    <g data-probe="skip">
      {Array.from({ length: Math.min(n, Math.ceil(shown)) }, (_, i) => {
        const row = Math.floor(i / per), col = i % per, inRow = Math.min(per, n - row * per);
        const x = cx + (col - (inRow - 1) / 2) * r * 2.1 + (row % 2 ? r * 0.5 : 0), y = cy - r - row * r * 1.8;
        const q = clamp01(shown - i), drop = (1 - q) * -90;
        return (
          <g key={i} opacity={q}>
            <circle cx={x + 1.5} cy={y + drop + 2} r={r} fill={INK} opacity={0.3} />
            <circle cx={x} cy={y + drop + Math.sin(t / 9 + i) * 0.8} r={r} fill={color} stroke={INK} strokeWidth={Math.max(1.5, r * 0.28)} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * `<Balance x={540} y={1050} w={330} tilt={-12} left={145} right={111} kl={1} kr={k} t={m.t} leftColor="#f2a33a" />`
 * `labelL`/`labelR`: names under the pans (Devanagari, at least 44 px).
 */
export const Balance: React.FC<{
  x: number; y: number; w: number; tilt: number; t: number;
  left: number; right: number; kl?: number; kr?: number; leftColor?: string; rightColor?: string; rightColors?: { n: number; color: string }[];
  labelL?: string; labelR?: string; hit?: number;
}> = ({ x, y, w, tilt, t, left, right, kl = 1, kr = 1, leftColor = "#f2a33a", rightColor = "#3b7dd8", rightColors, labelL, labelR, hit = 0 }) => {
  const swing = tilt + 3 * Math.sin(t / 7) * clamp01(hit);
  const a = (swing * Math.PI) / 180;
  const ends: [number, number][] = [[x - w * Math.cos(a), y - w * Math.sin(a)], [x + w * Math.cos(a), y + w * Math.sin(a)]];
  const pw = w * 0.82, ch = w * 0.62, r = Math.max(7, Math.min(13, pw / 18));
  const pan = (side: 0 | 1) => {
    const [ex, ey] = ends[side]!, py = ey + ch;
    const n = side ? right : left, shown = (side ? kr : kl) * n;
    const parts = side && rightColors ? rightColors : [{ n, color: side ? rightColor : leftColor }];
    let done = 0;
    return (
      <g key={side}>
        <line x1={ex} y1={ey} x2={ex - pw / 2} y2={py} stroke={INK} strokeWidth={5} />
        <line x1={ex} y1={ey} x2={ex + pw / 2} y2={py} stroke={INK} strokeWidth={5} />
        {parts.map((pt, j) => {
          const s0 = done; done += pt.n;
          // each part's heap continues where the last stopped, in its own colour
          return (
            <g key={j}>
              <Heap cx={ex} cy={py - Math.floor(s0 / Math.max(1, Math.floor((pw * 0.86) / (r * 2.1)))) * r * 1.8} pw={pw} n={pt.n} shown={Math.max(0, shown - s0)} r={r} color={pt.color} t={t} />
            </g>
          );
        })}
        <path d={`M ${ex - pw / 2 - 14} ${py} L ${ex + pw / 2 + 14} ${py} Q ${ex + pw / 2} ${py + 70} ${ex} ${py + 74} Q ${ex - pw / 2} ${py + 70} ${ex - pw / 2 - 14} ${py} Z`} fill="#d9a441" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M ${ex - pw / 2} ${py + 12} Q ${ex} ${py + 30} ${ex + pw / 2} ${py + 12}`} fill="none" stroke="#f6d27a" strokeWidth={6} opacity={0.8} />
        {(side ? labelR : labelL) ? <Txt x={ex} y={py + 130} size={48} fill="#ffffff" stroke={INK} weight={900}>{side ? labelR : labelL}</Txt> : null}
      </g>
    );
  };
  return (
    <g>
      <path d={`M ${x - 26} ${y} L ${x - 60} ${y + w * 1.25} L ${x + 60} ${y + w * 1.25} L ${x + 26} ${y} Z`} fill="#b8862f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={x - 130} y={y + w * 1.25} width={260} height={36} rx={14} fill="#9c6f22" stroke={INK} strokeWidth={6} />
      <line x1={ends[0]![0]} y1={ends[0]![1]} x2={ends[1]![0]} y2={ends[1]![1]} stroke={INK} strokeWidth={26} strokeLinecap="round" />
      <line x1={ends[0]![0]} y1={ends[0]![1]} x2={ends[1]![0]} y2={ends[1]![1]} stroke="#e3b04b" strokeWidth={14} strokeLinecap="round" />
      <circle cx={x} cy={y} r={30} fill="#e3b04b" stroke={INK} strokeWidth={6} />
      <path d={`M ${x} ${y - 30} L ${x - 12} ${y - 70} L ${x + 12} ${y - 70} Z`} fill="#e3b04b" stroke={INK} strokeWidth={5} transform={`rotate(${swing} ${x} ${y})`} />
      {pan(0)}{pan(1)}
    </g>
  );
};
