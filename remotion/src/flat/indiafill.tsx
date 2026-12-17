/**
 * India's official outline filling up like a tank (2026-12-18, v-20261218-61, "Southeast Asia ke aath desh India mein
 * samayenge?"): a size battle where other countries' areas are poured into India one after another. Each band is one
 * country's share of India's area, stacked from the south coast up, its top a rolling wave while it rises; the level
 * is placed by area, not by height (each state's area is spread evenly over its own latitude span, so a band that is
 * 10% of India's area covers about 10% of the map's land). Inside `IndiaMap` (it uses the map's projection).
 *
 *   <IndiaFill t={m.t} bands={[{ to: 0.58, fill: "#d9443b", k: risen }, ...]} />
 *
 * `to` is the running share after that band (a fraction of India's area, from code: an @result or a figure read from
 * params.fig, never typed), `k` 0 → 1 raises it from the band below. `indiaLevelY(proj, frac)` gives the screen y of a
 * level, for a label or a meter tick. Pure function of its props.
 */
import React, { useId } from "react";
import { geoArea, geoBounds } from "d3-geo";

import { INK, STROKE } from "./kit";
import { MapCtx } from "./map";
import { INDIA_STATES, indiaOutline, stateShape } from "./india";

type Strip = { a: number; lat0: number; lat1: number };
let STRIPS: Strip[] | null = null;
const strips = (): Strip[] => {
  if (!STRIPS) {
    STRIPS = INDIA_STATES.flatMap((n) => {
      const s = stateShape(n);
      if (!s) return [];
      const [[, lat0], [, lat1]] = geoBounds(s);
      return [{ a: geoArea(s), lat0, lat1 }];
    });
  }
  return STRIPS;
};

/** The share of India's area south of latitude `lat`. */
const below = (lat: number): number => {
  const all = strips();
  const total = all.reduce((s, x) => s + x.a, 0);
  const got = all.reduce((s, x) => s + x.a * Math.max(0, Math.min(1, (lat - x.lat0) / Math.max(1e-6, x.lat1 - x.lat0))), 0);
  return total > 0 ? got / total : 0;
};

/** The latitude below which `frac` of India's area lies (bisection over India's span). */
export function indiaLevelLat(frac: number): number {
  const f = Math.max(0, Math.min(1, frac));
  let lo = 6, hi = 38;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (below(mid) < f) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Screen y of the level that holds `frac` of India's area, on this map's projection. */
export function indiaLevelY(proj: (p: [number, number]) => [number, number] | null, frac: number): number {
  return proj([80, indiaLevelLat(frac)])?.[1] ?? 0;
}

export type FillBand = { to: number; fill: string; k?: number };

export const IndiaFill: React.FC<{ bands: FillBand[]; t: number; o?: number; wave?: number; line?: string }> = ({ bands, t, o = 1, wave = 10, line = "#ffffff" }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ctx = React.useContext(MapCtx);
  if (!ctx || o <= 0) return null;
  const { proj, path } = ctx;
  const outline = path(indiaOutline()) ?? undefined;
  const [[x0, yTop], [x1, yBot]] = path.bounds(indiaOutline());
  const yOf = (f: number) => indiaLevelY(proj, f);
  let prev = 0;
  const shown = bands.map((b) => {
    const k = Math.max(0, Math.min(1, b.k ?? 1));
    const lvl = prev + (b.to - prev) * k;
    const out = { from: prev, lvl, fill: b.fill, rising: k > 0 && k < 1, on: k > 0 };
    prev = k > 0 ? lvl : prev;
    return out;
  }).filter((b) => b.on);
  const top = shown.length ? shown[shown.length - 1]! : null;
  const surf = (y: number, amp: number) => {
    const n = 24, pts: string[] = [];
    for (let i = 0; i <= n; i++) {
      const x = x0 - 40 + ((x1 - x0 + 80) * i) / n;
      pts.push(`${x.toFixed(1)},${(y + Math.sin(i * 0.9 + t / 6) * amp).toFixed(1)}`);
    }
    return pts;
  };
  return (
    <g opacity={Math.max(0, Math.min(1, o))} data-probe="skip">
      <defs><clipPath id={`if${uid}`}><path d={outline} /></clipPath></defs>
      <g clipPath={`url(#if${uid})`}>
        {shown.map((b, i) => {
          const yLo = i === 0 ? yBot + 40 : yOf(b.from);
          const yHi = b.lvl >= 0.999 ? yTop - 40 : yOf(b.lvl);
          const amp = b === top && b.lvl < 0.999 ? wave : 0;
          const pts = surf(yHi, amp);
          const d = `M ${x0 - 40},${yLo} L ${pts.join(" L ")} L ${x1 + 40},${yLo} Z`;
          return (
            <g key={i}>
              <path d={d} fill={b.fill} opacity={0.92} />
              {b.lvl < 0.999 ? <polyline points={pts.join(" ")} fill="none" stroke={line} strokeWidth={STROKE * 0.7} opacity={0.75} /> : null}
            </g>
          );
        })}
      </g>
      <path d={outline} fill="none" stroke={INK} strokeWidth={Math.max(3, STROKE * 0.75)} strokeLinejoin="round" />
    </g>
  );
};

export default IndiaFill;
