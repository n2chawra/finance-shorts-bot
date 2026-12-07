/**
 * Water that moves on a map (owner, 2026-11-25, v-20261125-12 "What if Africa split in two?": "Floods and
 * water moving could have been animated much better kinda showing growing like waves or something. Right
 * now it's a shape and line which is very bad animated.").
 *
 *   <MapWater>   a sea, flood or lake spreading over a place: a living, wavy front with a foam line rolls
 *                out from `from` as `k` goes 0 → 1, a lighter shallow band behind the front, deep water
 *                behind that with ripples drifting across it, spray on the front, and waves lapping the
 *                new shore once it is full. Never a flat shape that scales up.
 *
 * A child of `WorldMap` or `IndiaMap` (it reads the map's projection). Pure: pass `t` from `motion(p)`.
 */
import React, { useId } from "react";
import { country, useMap } from "./map";
import { INK } from "./kit";
import { frontRing, reachOf, rippleD } from "./waterGeo";
export { frontRing, reachOf, rippleD };

type XY = [number, number];

const d = (pts: XY[], close = true): string =>
  pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + (close ? " Z" : "");

export const MapWater: React.FC<{
  /** where it spreads: a ring of [lon, lat] points, or a country by its Natural Earth name */
  area?: XY[]; name?: string;
  /** where the water comes in ([lon, lat]: a strait, a breached bank, a river mouth) */
  from: XY;
  /** how far it has spread, 0 → 1 (1 = the whole area under water) */
  k: number;
  /** the story clock (`m.t`), so the waves keep moving */
  t: number;
  deep?: string; shallow?: string; foam?: string;
  /** the shallow band behind the front (px) */
  band?: number;
  seed?: number;
}> = ({ area, name, from, k, t, deep = "#3f86a8", shallow = "#7cc3d8", foam = "#f4fbfb", band = 48, seed = 0 }) => {
  const { proj, path } = useMap();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const o = proj(from) as XY | null;
  if (!o || k <= 0) return null;
  let shape: string | null = null;
  let box: [XY, XY] | null = null;
  if (area && area.length >= 3) {
    const xy = area.map((p) => proj(p) as XY | null).filter((p): p is XY => !!p);
    if (xy.length >= 3) {
      shape = d(xy);
      box = [[Math.min(...xy.map((p) => p[0])), Math.min(...xy.map((p) => p[1]))], [Math.max(...xy.map((p) => p[0])), Math.max(...xy.map((p) => p[1]))]];
    }
  } else if (name) {
    const c = country(name);
    if (c) { shape = path(c); box = path.bounds(c) as [XY, XY]; }
  }
  if (!shape || !box) return null;
  const q = Math.max(0, Math.min(1, k));
  // ease out: the water rushes in, then slows as it fills the low ground
  const r = reachOf(o[0], o[1], box) * (1 - Math.pow(1 - q, 2.2));
  const outer = frontRing(o[0], o[1], r, t, seed);
  const inner = frontRing(o[0], o[1], r - band, t + 11, seed + 1);
  const full = q >= 1 ? 1 : Math.max(0, (q - 0.85) / 0.15);
  const rows: number[] = [];
  for (let y = box[0][1] - 20; y <= box[1][1] + 20; y += 64) rows.push(y);
  const spray = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2 + seed;
    const p = outer[Math.floor((a / (Math.PI * 2)) * outer.length) % outer.length]!;
    const bob = Math.abs(Math.sin(t / 5 + i * 1.3));
    return { x: p[0], y: p[1] - 6 - 12 * bob, rr: 5 + 4 * bob };
  });
  return (
    <g>
      <defs>
        <clipPath id={`wa${uid}`}><path d={shape} /></clipPath>
        <clipPath id={`wi${uid}`}><path d={d(inner)} /></clipPath>
      </defs>
      <g clipPath={`url(#wa${uid})`}>
        {outer.length ? <path d={d(outer)} fill={shallow} /> : null}
        {inner.length ? <path d={d(inner)} fill={deep} /> : null}
        {inner.length ? (
          <g clipPath={`url(#wi${uid})`} opacity={0.45}>
            {rows.map((y, i) => (
              <path key={i} d={rippleD(box![0][0] - 20, box![1][0] + 20, y + 10 * Math.sin(t / 20 + i), t, i)} fill="none" stroke={foam} strokeWidth={5} strokeLinecap="round" strokeDasharray="70 60" />
            ))}
          </g>
        ) : null}
        {q < 1 && outer.length ? (
          <>
            <path d={d(outer)} fill="none" stroke={foam} strokeWidth={14} strokeLinejoin="round" strokeDasharray="34 16" strokeDashoffset={-t * 3} />
            <path d={d(frontRing(o[0], o[1], r - 18, t + 5, seed + 2))} fill="none" stroke={foam} strokeWidth={5} opacity={0.6} strokeDasharray="18 22" strokeDashoffset={t * 2} />
            {spray.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.rr} fill={foam} opacity={0.85} />)}
          </>
        ) : null}
      </g>
      {full > 0 ? (
        // the new shore: waves lap the edge once the water has filled it
        <path d={shape} fill="none" stroke={foam} strokeWidth={8 + 3 * Math.sin(t / 6)} strokeLinejoin="round" opacity={0.85 * full}
          strokeDasharray="26 14" strokeDashoffset={-t * 2} />
      ) : null}
    </g>
  );
};

/**
 * RisingWater: the water rising seen at a person's height, side on (owner, 2026-12-06, v-20261206-12: "how water gets
 * growing also not shown in an engaging way"). A street of houses, a tree, a lamp post and a tide post with tick marks
 * stand on the ground; as `k` goes 0 → 1 the water climbs from the ground up the walls with a rolling, foaming
 * surface, everything under it goes dark and blue, a crate and a ball float up and bob on top, bubbles rise from the
 * doors, and a lamp flickers out when the water reaches it. Use it as the cut-in after a map line that says the sea
 * rises, floods or rolls over a place: the map shows where, this shows how high, on the word that says so.
 * Draw it in a box: `x`, `y` (the box's top left), `w`, `h`; the ground is the box's bottom. `k` its depth (1 = the
 * roofs are under), `t` the story clock (`m.t`), `seed` changes the street. No text: a figure goes on a `Sign`.
 */
export const RisingWater: React.FC<{ x: number; y: number; w: number; h: number; k: number; t: number; seed?: number; sky?: string; deep?: string; foam?: string }> = ({
  x, y, w, h, k, t, seed = 1, sky = "#9fd3e6", deep = "#2f6f8f", foam = "#f4fbfb",
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const kk = Math.max(0, Math.min(1, k));
  const ground = y + h;
  const r = (i: number) => { const v = Math.sin((seed * 97.13 + i * 12.9898) * 43758.5453); return v - Math.floor(v); };
  const HOUSES = ["#e8b36a", "#d9776b", "#9cc28a", "#c7a3d6", "#e8d27a", "#86b8c9"];
  const n = Math.max(3, Math.round(w / 230));
  const houses = Array.from({ length: n }, (_, i) => {
    const hw = (w / n) * (0.62 + 0.18 * r(i));
    const hh = h * (0.28 + 0.2 * r(i + 10));
    return { x: x + (w / n) * i + (w / n - hw) / 2, w: hw, h: hh, fill: HOUSES[(i + seed) % HOUSES.length]! };
  });
  const tallest = Math.max(...houses.map((b) => b.h + b.w * 0.42));
  const level = ground - kk * (tallest + h * 0.06);   // the surface's height in the box
  const wav = (xx: number, a: number, ph: number) => level + a * Math.sin(xx / 46 + t / 5 + ph) + a * 0.5 * Math.sin(xx / 19 - t / 3 + ph);
  const surf = (a: number, ph: number) => {
    const pts: string[] = [];
    for (let xx = x - 10; xx <= x + w + 10; xx += 12) pts.push(`${xx.toFixed(1)},${wav(xx, a, ph).toFixed(1)}`);
    return pts;
  };
  const top = surf(9, 0);
  const water = `M${top.join(" L")} L${x + w + 10},${ground + 10} L${x - 10},${ground + 10} Z`;
  const lampX = x + w * 0.9, lampTop = ground - h * 0.5, lampOn = level > lampTop + 20 ? 1 : 0.5 + 0.5 * Math.sin(t * 2.7) > 0.5 ? 0.25 : 0;
  const postX = x + w * 0.06;
  const floaters = [{ fx: x + w * 0.3, s: 38, c: "#b0773f", box: true }, { fx: x + w * 0.66, s: 26, c: "#e8453c", box: false }];
  return (
    <g>
      <defs><clipPath id={`rb${uid}`}><rect x={x} y={y} width={w} height={h + 4} /></clipPath></defs>
      <g clipPath={`url(#rb${uid})`}>
        <rect x={x} y={y} width={w} height={h} fill={sky} />
        <rect x={x} y={ground - 14} width={w} height={18} fill="#8a6a48" stroke={INK} strokeWidth={4} />
        {houses.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={ground - b.h} width={b.w} height={b.h} fill={b.fill} stroke={INK} strokeWidth={5} />
            <path d={`M${b.x - 12},${ground - b.h} L${b.x + b.w / 2},${ground - b.h - b.w * 0.42} L${b.x + b.w + 12},${ground - b.h} Z`} fill="#8e4a3a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <rect x={b.x + b.w * 0.4} y={ground - b.h * 0.42} width={b.w * 0.2} height={b.h * 0.42} fill="#5a3a28" stroke={INK} strokeWidth={4} />
            {[0.18, 0.66].map((fx) => <rect key={fx} x={b.x + b.w * fx} y={ground - b.h * 0.8} width={b.w * 0.16} height={b.h * 0.2} fill="#fff3c4" stroke={INK} strokeWidth={4} />)}
          </g>
        ))}
        <g>
          <rect x={x + w * 0.8 - 10} y={ground - h * 0.3} width={20} height={h * 0.3} fill="#6b4a2e" stroke={INK} strokeWidth={4} />
          <circle cx={x + w * 0.8} cy={ground - h * 0.33} r={h * 0.1} fill="#5f9a4f" stroke={INK} strokeWidth={5} />
        </g>
        <g>
          <rect x={lampX - 6} y={lampTop} width={12} height={ground - lampTop} fill="#3a3f48" />
          <circle cx={lampX} cy={lampTop} r={16} fill="#ffe27a" opacity={0.3 + 0.7 * lampOn} stroke={INK} strokeWidth={4} />
          {lampOn > 0.5 ? <circle cx={lampX} cy={lampTop} r={46} fill="#ffe27a" opacity={0.25} /> : null}
        </g>
        {/* the tide post: the scale the water climbs */}
        <rect x={postX - 9} y={y + h * 0.08} width={18} height={h * 0.92} fill="#f4f0e6" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={postX - 9} y={ground - (i + 1) * h * 0.09} width={i % 2 ? 18 : 30} height={6} fill={i % 2 ? INK : "#d9452f"} />
        ))}
        {kk > 0 ? (
          <g>
            <path d={water} fill={deep} opacity={0.78} />
            {[0.3, 0.55, 0.8].map((f, i) => level + (ground - level) * f < ground - 4 ? (
              <path key={i} d={`M${x},${level + (ground - level) * f} q ${w / 8} ${-8} ${w / 4} 0 t ${w / 4} 0 t ${w / 4} 0 t ${w / 4} 0`} fill="none" stroke={foam} strokeWidth={4}
                opacity={0.25} strokeDasharray="40 50" strokeDashoffset={-t * (2 + i)} />
            ) : null)}
            {houses.map((b, i) => {
              const by = ground - 10 - ((t * 3 + i * 47) % Math.max(1, ground - level - 10));
              return by > level + 8 ? <circle key={i} cx={b.x + b.w / 2 + 6 * Math.sin(t / 4 + i)} cy={by} r={6 + (i % 3) * 2} fill="none" stroke={foam} strokeWidth={3} opacity={0.7} /> : null;
            })}
            <path d={`M${surf(6, 2).join(" L")}`} fill="none" stroke={foam} strokeWidth={5} opacity={0.5} transform="translate(0 10)" />
            <path d={`M${top.join(" L")}`} fill="none" stroke={foam} strokeWidth={10} strokeLinecap="round" strokeDasharray="30 12" strokeDashoffset={-t * 3} />
            {kk > 0.15 ? floaters.map((f, i) => {
              const fy = wav(f.fx, 9, 0) - f.s * 0.45, rot = 8 * Math.sin(t / 7 + i);
              return (
                <g key={i} transform={`translate(${f.fx} ${fy}) rotate(${rot})`}>
                  {f.box ? <rect x={-f.s} y={-f.s * 0.7} width={f.s * 2} height={f.s * 1.4} fill={f.c} stroke={INK} strokeWidth={4} /> : <circle r={f.s} fill={f.c} stroke={INK} strokeWidth={4} />}
                </g>
              );
            }) : null}
          </g>
        ) : null}
      </g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={6} />
    </g>
  );
};
