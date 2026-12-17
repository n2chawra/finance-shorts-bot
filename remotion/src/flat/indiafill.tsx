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

import { INK, STROKE, Txt } from "./kit";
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

/** `label` (optional, 2026-12-17): the band's name in Devanagari, worn as a tag across the band's middle once it has
 * risen (fades in with `k`, hidden while the band is thinner than the tag); `splash` (optional, 0..1): droplets thrown
 * up off the band's surface as a country pours in (a pulse the caller drives on its landing word). */
export type FillBand = { to: number; fill: string; k?: number; label?: string; splash?: number };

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
    const out = { from: prev, lvl, fill: b.fill, rising: k > 0 && k < 1, on: k > 0, k, label: b.label, splash: b.splash ?? 0 };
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
      {shown.map((b, i) => {
        if (b.splash <= 0) return null;
        const y = b.lvl >= 0.999 ? yTop : yOf(b.lvl);
        const xm = proj([80, indiaLevelLat(b.lvl)])?.[0] ?? (x0 + x1) / 2;
        const s = Math.min(1, b.splash);
        return (
          <g key={`s${i}`}>
            {Array.from({ length: 9 }, (_, j) => {
              const dx = (j - 4) * 34 + Math.sin(j * 2.3) * 12;
              const hgt = (70 + ((j * 37) % 60)) * Math.sin(s * Math.PI);
              const r = 9 + ((j * 5) % 7);
              return <circle key={j} cx={xm + dx * (0.6 + s)} cy={y - hgt} r={r * (1 - 0.5 * s)} fill={b.fill} stroke={INK} strokeWidth={3} opacity={1 - s * 0.6} />;
            })}
          </g>
        );
      })}
      {shown.map((b, i) => {
        if (!b.label || b.k < 0.4) return null;
        const yLo = i === 0 ? yBot : yOf(b.from), yHi = b.lvl >= 0.999 ? yTop : yOf(b.lvl);
        const size = 44;
        if (yLo - yHi < size * 1.3) return null;
        const lat = indiaLevelLat((b.from + b.lvl) / 2);
        // kept clear of the captions (y 1380+) and the top board: slid up inside its band, or hidden
        const yMid = Math.min((yLo + yHi) / 2, yLo - size, 1340);
        if (yMid < yHi + size * 0.8 || yMid < 440) return null;
        const xm = proj([79, lat])?.[0] ?? (x0 + x1) / 2;
        const w = b.label.length * size * 0.62 + 50;
        const q = Math.min(1, (b.k - 0.4) / 0.4);
        return (
          <g key={`l${i}`} opacity={q} transform={`translate(${xm} ${yMid}) scale(${0.8 + 0.2 * q})`}>
            <rect x={-w / 2} y={-size * 0.75} width={w} height={size * 1.5} rx={size * 0.75} fill={INK} opacity={0.55} />
            <Txt x={0} y={3} size={size} fill="#ffffff" weight={800}>{b.label}</Txt>
          </g>
        );
      })}
    </g>
  );
};

export default IndiaFill;
