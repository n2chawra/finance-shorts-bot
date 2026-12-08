/**
 * Military geography on a map (2026-12-08, the geography channel's war formats: bases, chokepoints, no-fly zones,
 * routes, alternate-history fronts). Map-only pictures: no weapon fires, no person is hurt, no side wins (the channel's
 * war rules). Every figure (troops, ships) comes from the script's sourced facts through params, never from here.
 * Inside a `WorldMap` (or `IndiaMap`):
 *
 *   <Base at={[72.4, -7.3]} label="DIEGO GARCIA" flag="United Kingdom" k={…} />   a base: fence, hangar, radar dish, flag
 *   <NoFlyZone center={[…]} km={300} k={…} label="NO-FLY ZONE" />               a shaded circle (or `poly`), rim marching
 *   <Fleet via={[[…], […]]} k={…} ships={3} />                                  ships in line along a route, with wakes
 *   <Front from={[[…]…]} to={[[…]…]} k={…} color="#d8323c" />                   a line that moves between two positions,
 *                                                                               the ground it sweeps shaded behind it
 */
import React, { useId, useMemo } from "react";
import { geoCircle, geoInterpolate } from "d3-geo";
import { INK, STROKE, shade, useFrameSize } from "./kit";
import { labelZone } from "./zone";
import { ImpactRing, life, useClock } from "./life";
import { FlagArt } from "./flags";
import { MapRoute, useAt, useMap } from "./map";
import { textWidth } from "../design/fit";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** A small label board under a map marker, kept inside the frame (at least 44 px). */
const Board: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; frame?: [number, number] }> = ({ x, y, text, size = 46, color = "#fffaf0", frame: frame0 }) => {
  const fs = useFrameSize();
  const frame: [number, number] = frame0 ?? [fs.w, fs.h];   // the Stage's frame (1080 × 1920 outside one)
  const z = labelZone(frame[0], frame[1]);
  const w = textWidth(text, size, true) + size * 0.9, h = size * 1.45;
  const cx = Math.min(Math.max(x, z.minX + w / 2), z.maxX - w / 2);
  // a long frame also keeps the board above the captions (a Short's boards are placed as before)
  if (frame[0] > frame[1]) y = Math.min(y, z.maxY - h);
  return (
    <g>
      <rect x={cx - w / 2 + 6} y={y + 7} width={w} height={h} rx={12} fill={INK} opacity={0.3} />
      <rect x={cx - w / 2} y={y} width={w} height={h} rx={12} fill={color} stroke={INK} strokeWidth={STROKE * 0.8} />
      <text x={cx} y={y + h / 2 + 2} fontFamily="Poppins" fontWeight={800} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={INK}>{text}</text>
    </g>
  );
};

/**
 * A military base at [lon, lat]: a fenced compound seen from slightly above (a hangar, a runway strip, a radar dish
 * that turns, a flag on a mast), dropping in with weight on `k`, its dish sweeping while it stands; `hit` hops it with
 * a ring; `out` sends it away. `s` scales it (1 ≈ 200 px wide); `label` hangs a board under it; `flag` names the
 * flag on its mast (the flag kit's names). No weapons.
 */
export const Base: React.FC<{ at: [number, number]; k?: number; hit?: number; out?: number; s?: number; label?: string; flag?: string; color?: string; size?: number }> = ({
  at, k = 1, hit, out, s = 1.4, label, flag, color = "#6f8a5a", size = 48,
}) => {
  const xy = useAt()(at);
  const { t, fps } = useClock();
  const L = life(t, fps, { k, hit, out, idle: 0.3, seed: `base${at.join(",")}`, punch: 0.12 });
  if (!xy || k <= 0 || L.o <= 0.001) return null;
  const [x, y] = xy;
  const W = 200 * s, H = 120 * s;
  const drop = -(1 - Math.min(1, k)) * 160 * s;
  const dish = (t * 4) % 360;
  return (
    <g opacity={L.o}>
      <ellipse cx={x} cy={y + 6} rx={W * 0.55 * Math.min(1, k)} ry={H * 0.2} fill={INK} opacity={0.25} />
      {L.ring > 0 ? <ImpactRing x={x} y={y} r={W * 0.4} p={L.ring} flat={0.4} color="#ffffff" /> : null}
      <g transform={`translate(${x + L.shake} ${y + drop + L.dy}) scale(${L.s * L.sx} ${L.s * L.sy})`}>
        {/* the ground pad and its fence */}
        <path d={`M${-W / 2},0 L${-W * 0.38},${-H * 0.55} L${W * 0.42},${-H * 0.55} L${W / 2},0 Z`} fill={shade(color, 0.15)} stroke={INK} strokeWidth={STROKE * 0.7} strokeLinejoin="round" />
        <path d={`M${-W * 0.44},${-H * 0.06} L${-W * 0.34},${-H * 0.48} L${W * 0.38},${-H * 0.48} L${W * 0.45},${-H * 0.06} Z`} fill="none" stroke={shade(color, -0.45)} strokeWidth={3} strokeDasharray="6 5" />
        {/* the runway strip */}
        <path d={`M${-W * 0.3},${-H * 0.12} L${W * 0.36},${-H * 0.12} L${W * 0.32},${-H * 0.22} L${-W * 0.26},${-H * 0.22} Z`} fill="#55585e" stroke={INK} strokeWidth={3} />
        <line x1={-W * 0.22} y1={-H * 0.17} x2={W * 0.3} y2={-H * 0.17} stroke="#f4f1e8" strokeWidth={3} strokeDasharray="10 8" />
        {/* the hangar: a half-barrel */}
        <path d={`M${-W * 0.3},${-H * 0.28} L${-W * 0.3},${-H * 0.5} Q${-W * 0.18},${-H * 0.82} ${-W * 0.04},${-H * 0.5} L${-W * 0.04},${-H * 0.28} Z`} fill="#c9cdd2" stroke={INK} strokeWidth={STROKE * 0.7} strokeLinejoin="round" />
        <path d={`M${-W * 0.26},${-H * 0.28} L${-W * 0.26},${-H * 0.44} L${-W * 0.08},${-H * 0.44} L${-W * 0.08},${-H * 0.28}`} fill="#2f3440" />
        {/* the radar dish on its post, turning */}
        <line x1={W * 0.14} y1={-H * 0.3} x2={W * 0.14} y2={-H * 0.66} stroke={INK} strokeWidth={6} />
        <g transform={`translate(${W * 0.14} ${-H * 0.7}) scale(${Math.cos((dish * Math.PI) / 180)} 1)`}>
          <path d={`M${-W * 0.09},${-H * 0.1} Q0,${H * 0.12} ${W * 0.09},${-H * 0.1} Z`} fill="#eef0f2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
        {/* the mast and its flag */}
        <line x1={W * 0.32} y1={-H * 0.3} x2={W * 0.32} y2={-H * 1.15} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        {flag ? <g><rect x={W * 0.32 + 2} y={-H * 1.15} width={W * 0.3} height={W * 0.2} fill="none" stroke={INK} strokeWidth={4} /><FlagArt name={flag} x={W * 0.32 + 2} y={-H * 1.15} w={W * 0.3} h={W * 0.2} /></g> : null}
      </g>
      {label ? <g opacity={clamp01((k - 0.6) * 3)}><Board x={x} y={y + 18} text={label} size={size} /></g> : null}
    </g>
  );
};

/**
 * A no-fly zone: a circle of `km` kilometres round `center` on the globe (or the ring `poly`, [lon, lat]), shaded red
 * with diagonal hatching and a dashed rim that marches round it, growing from its middle as `k` goes 0 → 1; a crossed
 * plane sits in it, a `label` board over it. `hit` flashes the rim; `out` fades it.
 */
export const NoFlyZone: React.FC<{ center?: [number, number]; km?: number; poly?: [number, number][]; k?: number; hit?: number; out?: number; label?: string; color?: string; size?: number }> = ({
  center, km = 200, poly, k = 1, hit, out, label, color = "#d8323c", size = 46,
}) => {
  const { path } = useMap();
  const toXY = useAt();
  const { t, fps } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const kk = clamp01(k);
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.4)) : 1;
  const flash = hit !== undefined && t >= hit ? Math.max(0, 1 - (t - hit) / (fps * 0.5)) : 0;
  if (kk <= 0 || fade <= 0) return null;
  let d: string | undefined, mid: [number, number] | null = null;
  if (poly && poly.length >= 3) {
    const m: [number, number] = [poly.reduce((a, p) => a + p[0], 0) / poly.length, poly.reduce((a, p) => a + p[1], 0) / poly.length];
    // grow from its middle: every point pulled toward the middle by (1 - k)
    const g = 0.15 + 0.85 * kk;
    const ring = poly.map((p) => [m[0] + (p[0] - m[0]) * g, m[1] + (p[1] - m[1]) * g] as [number, number]);
    ring.push(ring[0]!);
    let s = 0;
    for (let i = 0; i < ring.length - 1; i++) s += ring[i]![0] * ring[i + 1]![1] - ring[i + 1]![0] * ring[i]![1];
    if (s > 0) ring.reverse();
    d = path({ type: "Polygon", coordinates: [ring] }) ?? undefined;
    mid = m;
  } else if (center) {
    d = path(geoCircle().center(center).radius((km / 111.2) * (0.15 + 0.85 * kk)).precision(2)()) ?? undefined;
    mid = center;
  }
  const xy = mid ? toXY(mid) : null;
  if (!d) return null;
  return (
    <g opacity={fade}>
      <defs>
        <pattern id={`nf${uid}`} patternUnits="userSpaceOnUse" width={28} height={28} patternTransform="rotate(45)">
          <rect width={9} height={28} fill={color} opacity={0.55} />
        </pattern>
      </defs>
      <path d={d} fill={color} opacity={0.18} />
      <path d={d} fill={`url(#nf${uid})`} />
      <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 1.4} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={flash > 0 ? "#ffffff" : color} strokeWidth={STROKE * 0.8} strokeDasharray="22 14" strokeDashoffset={-t * 2} strokeLinejoin="round" />
      {xy && kk > 0.5 ? (
        <g transform={`translate(${xy[0]} ${xy[1]}) scale(${clamp01((kk - 0.5) * 2)})`}>
          <circle r={46} fill="#fffaf0" stroke={INK} strokeWidth={STROKE * 0.8} />
          <path d="M-26,4 L-4,0 L4,-24 L10,-24 L6,0 L22,2 L28,-6 L32,-6 L30,6 L32,18 L28,18 L22,10 L6,12 L10,34 L4,34 L-4,12 L-26,8 Z" fill="#5a6270" stroke={INK} strokeWidth={2} transform="translate(-2 -5) scale(0.95)" />
          <circle r={38} fill="none" stroke={color} strokeWidth={8} />
          <line x1={-27} y1={27} x2={27} y2={-27} stroke={color} strokeWidth={8} strokeLinecap="round" />
        </g>
      ) : null}
      {label && xy && kk >= 1 ? <Board x={xy[0]} y={xy[1] + 60} text={label} size={size} /> : null}
    </g>
  );
};

/** A warship from above: grey hull pointing along +x, a bridge, a mast; `s` 1 ≈ 90 px long. */
export const Ship: React.FC<{ x: number; y: number; angle: number; s?: number; color?: string; wake?: number; t?: number }> = ({ x, y, angle, s = 1, color = "#7d8794", wake = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
    {wake > 0 ? (
      <g opacity={0.8 * wake} data-probe="skip">
        <path d="M-40,0 L-120,-26 M-40,0 L-120,26" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
        {[0, 1, 2].map((i) => {
          const u = ((t * 0.04 + i / 3) % 1);
          return <ellipse key={i} cx={-44 - u * 70} cy={0} rx={8 + u * 10} ry={4 + u * 14} fill="none" stroke="#ffffff" strokeWidth={3} opacity={1 - u} />;
        })}
      </g>
    ) : null}
    <path d="M-44,-11 L26,-11 Q48,-6 52,0 Q48,6 26,11 L-44,11 Q-50,0 -44,-11 Z" fill={shade(color, -0.4)} transform="translate(4 5)" opacity={0.5} />
    <path d="M-44,-11 L26,-11 Q48,-6 52,0 Q48,6 26,11 L-44,11 Q-50,0 -44,-11 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-20} y={-7} width={22} height={14} rx={3} fill={shade(color, 0.3)} stroke={INK} strokeWidth={3} />
    <circle cx={-4} cy={0} r={3.5} fill={INK} />
    <rect x={10} y={-4} width={14} height={8} rx={2} fill={shade(color, 0.15)} stroke={INK} strokeWidth={2} />
  </g>
);

/**
 * A fleet sailing a great-circle route through `via` ([lon, lat] stops): the route draws on as `k` goes 0 → 1
 * (`MapRoute`), `ships` warships in line astern ride its tip, each `gap` (a share of the route) behind the one ahead,
 * with foaming wakes. `label` hangs a board on the lead ship. `color` the route, `hull` the ships.
 */
export const Fleet: React.FC<{ via: [number, number][]; k?: number; ships?: number; gap?: number; s?: number; color?: string; hull?: string; label?: string; route?: boolean; size?: number }> = ({
  via, k = 1, ships = 3, gap = 0.05, s = 1.4, color = "#ffffff", hull = "#7d8794", label, route = true, size = 46,
}) => {
  const toXY = useAt();
  const { t } = useClock();
  const pts = useMemo(() => {
    const out: [number, number][] = [];
    for (let i = 0; i < via.length - 1; i++) {
      const f = geoInterpolate(via[i]!, via[i + 1]!);
      for (let q = 0; q <= 60; q++) out.push(f(q / 60) as [number, number]);
    }
    return out;
  }, [via.map((v) => v.join(",")).join(";")]);   // eslint-disable-line react-hooks/exhaustive-deps
  const xy = pts.map((p) => toXY(p));
  const kk = clamp01(k);
  if (kk <= 0) return null;
  const at = (u: number) => {
    const f = clamp01(u) * (xy.length - 1);
    const i = Math.min(xy.length - 2, Math.floor(f)), r = f - i;
    const a = xy[i], b = xy[i + 1];
    if (!a || !b) return null;
    return { x: a[0] + (b[0] - a[0]) * r, y: a[1] + (b[1] - a[1]) * r, ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
  };
  const lead = at(kk);
  return (
    <g>
      {route ? <MapRoute via={via} k={kk} color={color} width={8} /> : null}
      {Array.from({ length: ships }, (_, i) => {
        const u = kk - i * gap;
        if (u <= 0) return null;
        const p = at(u);
        return p ? <Ship key={i} x={p.x} y={p.y} angle={p.ang} s={s * (i ? 0.85 : 1)} color={hull} t={t + i * 9} wake={kk < 1 ? 1 : 0.5} /> : null;
      })}
      {label && lead ? <Board x={lead.x} y={lead.y + 40 * s} text={label} size={size} /> : null}
    </g>
  );
};

/** Points resampled evenly along a [lon, lat] line (so two lines of different lengths can be blended). */
function resample(line: [number, number][], n: number): [number, number][] {
  if (line.length < 2) return Array.from({ length: n }, () => line[0] ?? [0, 0]);
  const seg = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i]![0], p[1] - line[i]![1]));
  const total = seg.reduce((a, b) => a + b, 0) || 1;
  const out: [number, number][] = [];
  for (let q = 0; q < n; q++) {
    let d = (q / (n - 1)) * total, i = 0;
    while (i < seg.length - 1 && d > seg[i]!) { d -= seg[i]!; i++; }
    const r = seg[i] ? d / seg[i]! : 0, a = line[i]!, b = line[i + 1]!;
    out.push([a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]);
  }
  return out;
}

/**
 * A front line for an alternate-history map (no people drawn): the line runs from its position `from` (a [lon, lat]
 * line) to `to` as `k` goes 0 → 1, eased, and the ground it has swept is shaded in `color` behind it (`sweep`, 0..1
 * strength). Small triangles on the line point the way it moves (`teeth`). `width` the line's thickness; `hit` pulses it.
 */
export const Front: React.FC<{ from: [number, number][]; to: [number, number][]; k?: number; color?: string; sweep?: number; teeth?: boolean; width?: number; hit?: number; out?: number }> = ({
  from, to, k = 1, color = "#d8323c", sweep = 0.4, teeth = true, width = 12, hit, out,
}) => {
  const toXY = useAt();
  const { t, fps } = useClock();
  const N = 40;
  const A = useMemo(() => resample(from, N), [JSON.stringify(from)]);   // eslint-disable-line react-hooks/exhaustive-deps
  const B = useMemo(() => resample(to, N), [JSON.stringify(to)]);       // eslint-disable-line react-hooks/exhaustive-deps
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.4)) : 1;
  if (fade <= 0) return null;
  const e = (() => { const x = clamp01(k); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; })();
  const now = A.map((a, i) => [a[0] + (B[i]![0] - a[0]) * e, a[1] + (B[i]![1] - a[1]) * e] as [number, number]);
  const P = now.map((p) => toXY(p)).filter((p): p is [number, number] => !!p);
  const P0 = A.map((p) => toXY(p)).filter((p): p is [number, number] => !!p);
  if (P.length < 2) return null;
  const line = P.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const swept = e > 0 && P0.length === P.length ? `${line} ` + [...P0].reverse().map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + " Z" : null;
  const pulse = hit !== undefined && t >= hit ? Math.max(0, 1 - (t - hit) / (fps * 0.5)) : 0;
  // which side the teeth point: the way the line's middle moved (or, before it moves, toward `to`)
  const mi = Math.floor(N / 2);
  const ma = toXY(A[mi]!), mb = toXY(B[mi]!);
  const dir = ma && mb ? [mb[0] - ma[0], mb[1] - ma[1]] : [0, -1];
  const tooth: React.ReactNode[] = [];
  if (teeth) {
    for (let i = 2; i < P.length - 2; i += 4) {
      const a = P[i - 1]!, b = P[i + 1]!, c = P[i]!;
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      const l = Math.hypot(nx, ny) || 1;
      nx /= l; ny /= l;
      if (nx * dir[0]! + ny * dir[1]! < 0) { nx = -nx; ny = -ny; }
      const tx = (b[0] - a[0]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), ty = (b[1] - a[1]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
      const s = width * 1.4;
      tooth.push(<polygon key={i} points={`${c[0] - tx * s},${c[1] - ty * s} ${c[0] + tx * s},${c[1] + ty * s} ${c[0] + nx * s * 1.3},${c[1] + ny * s * 1.3}`} fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />);
    }
  }
  return (
    <g opacity={fade}>
      {swept && sweep > 0 ? <path d={swept} fill={color} opacity={sweep * Math.min(1, e * 3)} data-probe="skip" /> : null}
      {tooth}
      <path d={line} fill="none" stroke={INK} strokeWidth={width + 8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={line} fill="none" stroke={pulse > 0 ? shade(color, 0.5 * pulse) : color} strokeWidth={width * (1 + 0.4 * pulse)} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
