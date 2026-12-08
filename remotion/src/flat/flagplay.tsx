/**
 * Flags and continent winners (2026-12-08, for the geography channel's `flag_lookalikes` and `every_continent` Shorts
 * only):
 *
 *   <FlagPair a="Indonesia" b="Monaco" k={…} diffs={[{ x: 0.5, y: 0.5, r: 0.3, at: m.at("ratio") }]} />
 *       two flags side by side, big, waving; each difference ringed on its word
 *   <ContinentPodium winners={[{ name: "Russia", badge: "EUROPE", text: fig.ru, at: m.at("europe") }, …]} />
 *       inside a `WorldMap`: each continent's winner coloured, its flag on it, a pin with a badge (continent, name,
 *       value from params) dropping onto it on its word
 *
 * Flags come from the flag kit (`flags.tsx`); figures only from params. Pure functions of their props and the story clock.
 */
import React from "react";
import { geoCentroid } from "d3-geo";
import { INK, STROKE, shade, useFrameSize } from "./kit";
import { labelZone } from "./zone";
import { Ring, life, useClock } from "./life";
import { FlagArt, RATIO, hasFlag } from "./flags";
import { country, useAt, useMap } from "./map";
import { shortName } from "./choropleth";
import { textWidth } from "../design/fit";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type FlagDiff = { /** where on the flag, 0..1 across and down */ x: number; y: number; /** ring radius, share of the flag's width */ r?: number; /** the word's frame */ at: number };

/**
 * Two flags side by side (a above b in `stack` mode, for a tall frame), as big as the box (x, y, w) allows, each on its
 * pole-less card with its name under it (`labels`, default the short country names). `k` swings them in (a from the
 * left, b from the right) and unfurls them; `diffs` rings each difference on both flags at its frame (pen rings that
 * breathe); `hit` punches both; `out` sends them off. `between` draws "≈" (or any short word) between them.
 */
export const FlagPair: React.FC<{
  a: string; b: string; x?: number; y: number; w?: number; k?: number; diffs?: FlagDiff[]; labels?: [string, string]; stack?: boolean;
  between?: string; hit?: number; out?: number; size?: number; ringColor?: string;
}> = ({ a, b, x = 60, y, w = 960, k = 1, diffs = [], labels, stack = true, between = "≈", hit, out, size = 60, ringColor = "#ffd84a" }) => {
  const { t, fps } = useClock();
  const fw = stack ? Math.min(w, 760) : (w - 80) / 2;
  const fh = fw / RATIO;
  const boxes = stack
    ? [{ x: x + (w - fw) / 2, y }, { x: x + (w - fw) / 2, y: y + fh + size * 2.6 }]
    : [{ x, y }, { x: x + fw + 80, y }];
  const names = [a, b];
  const text = labels ?? [shortName(a).toUpperCase(), shortName(b).toUpperCase()];
  return (
    <g>
      {names.map((n, i) => {
        const kk = clamp01(k * 1.25 - i * 0.25);
        const L = life(t, fps, { k: kk, hit, out, idle: 0.4, seed: `fp${n}${i}`, punch: 0.06 });
        if (kk <= 0 || L.o <= 0.001) return null;
        const bx = boxes[i]!.x, by = boxes[i]!.y;
        const slide = (1 - Math.min(1, kk)) * (i ? 1 : -1) * 700;
        const cx = bx + fw / 2, cy = by + fh / 2;
        return (
          <g key={i} opacity={L.o} transform={`translate(${slide + L.shake} ${L.dy}) translate(${cx} ${cy}) rotate(${L.rot}) scale(${L.s * L.sx} ${L.s * L.sy}) translate(${-cx} ${-cy})`}>
            <rect x={bx + 10} y={by + 14} width={fw} height={fh} fill={INK} opacity={0.3} />
            {hasFlag(n) ? <FlagArt name={n} x={bx} y={by} w={fw} h={fh} k={kk} /> : <rect x={bx} y={by} width={fw} height={fh} fill="#ccc" />}
            <rect x={bx} y={by} width={fw} height={fh} fill="none" stroke={INK} strokeWidth={STROKE} />
            <text x={cx} y={by + fh + size * 1.05} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke">{text[i]}</text>
            {diffs.map((d, j) => (t >= d.at ? (
              <Ring key={j} x={bx + d.x * fw} y={by + d.y * fh} r={(d.r ?? 0.14) * fw} k={clamp01((t - d.at) / (fps * 0.4))} color={ringColor} width={10} seed={`d${i}${j}`} />
            ) : null))}
          </g>
        );
      })}
      {between && k >= 0.9 ? (
        <text x={stack ? x + w / 2 : x + fw + 40} y={stack ? y + fh + size * 1.7 + size * 0.15 : y + fh / 2} fontFamily="Poppins" fontWeight={900} fontSize={size * 1.1}
          textAnchor="middle" dominantBaseline="central" fill={ringColor} stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke"
          opacity={clamp01((k - 0.9) * 10)} transform={stack ? `translate(${fw * 0.42} 0)` : undefined}>{between}</text>
      ) : null}
    </g>
  );
};

export type Winner = {
  /** the winning country (Natural Earth name) */ name: string;
  /** the badge's top line: the continent ("ASIA") */ badge: string;
  /** the value (a string from params) */ text?: string;
  /** its word's frame: the country colours, its flag and pin drop in */ at: number;
  /** the continent's colour */ color?: string;
  /** where the badge sits relative to the country (px), when the default spot is crowded */ dx?: number; dy?: number;
};

const CONT_COLORS = ["#e8453c", "#3a7fd5", "#f2b43c", "#3fa66b", "#9a5bc4", "#ef7d3c", "#2fb4b0"];

/**
 * One winner per continent on a map (inside a `WorldMap`; frame it close on the continent being named, and move the
 * camera continent to continent): on its frame each winner fills in its colour with its flag fitted on it, a pin drops
 * on its middle and a badge (continent, country, value) pops beside it; earlier winners stay. `hi` (a winner's index)
 * punches that badge; `frame` + `maxY` keep badges inside the frame, above the captions.
 */
export const ContinentPodium: React.FC<{ winners: Winner[]; hi?: number; frame?: [number, number]; minY?: number; maxY?: number; size?: number; flags?: boolean }> = ({
  winners, hi, frame: frame0, minY: minY0, maxY = 1300, size = 50, flags = true,
}) => {
  const fs = useFrameSize();
  const frame: [number, number] = frame0 ?? [fs.w, fs.h];   // the Stage's frame (1080 × 1920 outside one)
  const z = labelZone(frame[0], frame[1]);
  const minY = minY0 ?? z.minY;
  const { path } = useMap();
  const toXY = useAt();
  const { t, fps } = useClock();
  return (
    <g>
      {winners.map((wn, i) => {
        const c = country(wn.name);
        const kk = clamp01((t - wn.at) / (fps * 0.35));
        if (!c || kk <= 0) return null;
        const col = wn.color ?? CONT_COLORS[i % CONT_COLORS.length]!;
        const d = path(c) ?? undefined;
        const [[x0, y0], [x1, y1]] = path.bounds(c);
        const fwid = Math.min(260, Math.max(90, (x1 - x0) * 0.4));
        const mid = toXY(geoCentroid(c) as [number, number]);
        if (!mid) return null;
        const L = life(t, fps, { enter: wn.at, k: kk, hit: hi === i ? wn.at + fps * 0.8 : undefined, idle: 0.5, seed: `win${wn.name}`, punch: 0.12 });
        const label = shortName(wn.name).toUpperCase();
        const bw = Math.max(textWidth(wn.badge, size * 0.8, true), textWidth(label, size, true), wn.text ? textWidth(wn.text, size * 1.1, true) : 0) + size * 1.2;
        const bh = size * (wn.text ? 3.7 : 2.6);
        let bx = mid[0] + (wn.dx ?? 0), by = mid[1] + (wn.dy ?? -(bh / 2 + 120));
        bx = Math.min(Math.max(bx, z.minX + bw / 2), z.maxX - bw / 2);
        by = Math.min(Math.max(by, minY + bh / 2), Math.min(maxY, z.maxY) - bh / 2);
        const pinDrop = (1 - Math.min(1, kk)) * 140;
        return (
          <g key={`${wn.name}${i}`}>
            <path d={d} fill={col} opacity={Math.min(1, kk)} stroke={INK} strokeWidth={STROKE * 0.6} strokeLinejoin="round" />
            {flags && hasFlag(wn.name) && kk > 0.5 ? (
              <g opacity={clamp01((kk - 0.5) * 2)}>
                <rect x={mid[0] - fwid / 2 + 5} y={mid[1] - fwid / RATIO / 2 + 6} width={fwid} height={fwid / RATIO} fill={INK} opacity={0.3} />
                <FlagArt name={wn.name} x={mid[0] - fwid / 2} y={mid[1] - fwid / RATIO / 2} w={fwid} h={fwid / RATIO} wave={false} />
                <rect x={mid[0] - fwid / 2} y={mid[1] - fwid / RATIO / 2} width={fwid} height={fwid / RATIO} fill="none" stroke={INK} strokeWidth={4} />
              </g>
            ) : null}
            {/* the stem from the badge to the country */}
            <line x1={mid[0]} y1={mid[1]} x2={bx} y2={by + (by < mid[1] ? bh / 2 : -bh / 2)} stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={L.o * clamp01(kk * 2)} />
            <line x1={mid[0]} y1={mid[1]} x2={bx} y2={by + (by < mid[1] ? bh / 2 : -bh / 2)} stroke={col} strokeWidth={4} strokeLinecap="round" opacity={L.o * clamp01(kk * 2)} />
            <g transform={`translate(${bx + L.shake} ${by + L.dy - pinDrop}) scale(${L.s * L.sx} ${L.s * L.sy}) rotate(${L.rot})`} opacity={L.o}>
              <rect x={-bw / 2 + 8} y={-bh / 2 + 10} width={bw} height={bh} rx={22} fill={INK} opacity={0.3} />
              <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={22} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
              <rect x={-bw / 2} y={-bh / 2} width={bw} height={size * 1.15} rx={22} fill={col} stroke={INK} strokeWidth={STROKE} />
              <text x={0} y={-bh / 2 + size * 0.6} fontFamily="Poppins" fontWeight={900} fontSize={Math.max(44, size * 0.8)} textAnchor="middle" dominantBaseline="central" fill="#ffffff" stroke={INK} strokeWidth={8} paintOrder="stroke">{wn.badge}</text>
              <text x={0} y={-bh / 2 + size * 1.85} fontFamily="Poppins" fontWeight={800} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={shade(INK, 0.15)}>{label}</text>
              {wn.text ? <text x={0} y={-bh / 2 + size * 3.0} fontFamily="Poppins" fontWeight={900} fontSize={size * 1.1} textAnchor="middle" dominantBaseline="central" fill={INK}>{wn.text}</text> : null}
            </g>
          </g>
        );
      })}
    </g>
  );
};
