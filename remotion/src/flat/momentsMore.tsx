/**
 * More map moments (owner, 2026-12-04: the geography channel's key moments were stand-ins, a glow, a recolour, a label,
 * a circle or a stamp, instead of the event itself). Four physical pieces, re-exported by moments.tsx:
 *
 *   <Flood>       water pours in at a point and spreads over an area: wavy foam front, ripples, the water deepening behind
 *   <Enclose>     an ocean region becomes an inland sea: the water shrinks to a smaller ring as land closes round it,
 *                 foam churns at the closing gaps, and the new shore strokes on and glows once when it is sealed
 *   <DropOn>      a country lifted from home (rises, shadow grows), carried at true scale and dropped on another place:
 *                 squash on landing, an impact ripple ring and a dust burst
 *   <RouteBreak>  a route draws along great circles to a gap and stops: the head strains, a red cracked-road marker pops,
 *                 the drawn line pulses, the rest of the way shows faint and dashed
 *
 * All are children of `WorldMap` (they read its projection through `useMap`), take progress `k` 0..1 (drive it with
 * `m.lerp` on the spoken words), an optional story clock `t` (pass `m.t`; defaults to the kit's clock) and, where
 * something lands, an optional `hit` frame. Deterministic: no Math.random or Date, scatter from seeded streams.
 */
import React, { useId } from "react";
import { geoCentroid, geoInterpolate, geoPath } from "d3-geo";
import type { Feature, Geometry } from "geojson";
import { Glow, INK, STROKE, shade, useClock } from "./kit";
import { country, useMap } from "./map";
import { MapWater, frontRing, reachOf, rippleD } from "./water";
import {
  type LL, type XY, along, burst, centroidOf, clamp01, dOf, ease, greatCircle, jagged, lengths, mapCoords, mixHex,
  plateMove, seeded, span, squashMatrix, wobble,
} from "./momentsGeo";

export type { LL } from "./momentsGeo";

const uidOf = (raw: string) => raw.replace(/[^a-zA-Z0-9]/g, "");
const onScreen = (proj: (p: LL) => [number, number] | null, ring: LL[]): XY[] =>
  ring.map((p) => proj(p) as XY | null).filter((p): p is XY => !!p);

/** A closed ring resampled to `n` points evenly spaced along its perimeter. */
function resample(ring: XY[], n: number): XY[] {
  if (ring.length < 2) return ring.slice();
  const closed = [...ring, ring[0]!];
  const L = lengths(closed);
  const total = L[L.length - 1]! || 1;
  const out: XY[] = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const want = (i / n) * total;
    while (j < closed.length - 1 && L[j]! < want) j++;
    const a = closed[j - 1]!, b = closed[j]!, seg = L[j]! - L[j - 1]!;
    const u = seg > 0 ? (want - L[j - 1]!) / seg : 0;
    out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
  }
  return out;
}

/** `b` turned (index offset, and direction) so its points line up with `a`'s: the least total travel between them. */
function align(a: XY[], b: XY[]): XY[] {
  const n = a.length;
  let best = b, bestCost = Infinity;
  for (const cand of [b, b.slice().reverse()]) {
    for (let off = 0; off < n; off += Math.max(1, Math.floor(n / 48))) {
      let cost = 0;
      for (let i = 0; i < n; i += 4) { const q = cand[(i + off) % n]!; cost += Math.hypot(q[0] - a[i]![0], q[1] - a[i]![1]); }
      if (cost < bestCost) { bestCost = cost; best = cand.map((_, i) => cand[(i + off) % n]!); }
    }
  }
  return best;
}

// ------------------------------------------------------------------ Flood

/**
 * Water pours in at `from` and spreads over `area` (spoken: flood, fill, pour, rush, drown, submerge, swamp, spill,
 * overflow). `MapWater`'s living front (wavy foam edge, shallow band, ripples), plus: the water deepens in colour behind
 * the front the longer it has stood, a splash churns at the entry point while it pours, and the foam front fades once
 * the area is full.
 *
 *   <Flood area={BASIN} from={[-5.6, 36]} k={m.lerp([m.at("poured"), m.end], [0, 1])} t={m.t} />
 */
export const Flood: React.FC<{
  /** the area that floods, a ring of [lon, lat] */
  area: LL[];
  /** where the water comes in, [lon, lat] (a strait, a breached bank, a river mouth) */
  from: LL;
  k: number;
  /** the deep water colour; the shallow band and foam are derived from it */
  color?: string;
  t?: number; seed?: number;
}> = ({ area, from, k, color = "#3f86a8", t, seed = 0 }) => {
  const clock = useClock();
  const tt = t ?? clock.t;
  const { proj } = useMap();
  const uid = uidOf(useId());
  const kk = clamp01(k);
  const o = proj(from) as XY | null;
  const xy = onScreen(proj, area);
  if (!o || xy.length < 3 || kk <= 0) return null;
  const box: [XY, XY] = [[Math.min(...xy.map((p) => p[0])), Math.min(...xy.map((p) => p[1]))], [Math.max(...xy.map((p) => p[0])), Math.max(...xy.map((p) => p[1]))]];
  const shallow = mixHex(color, "#ffffff", 0.38);
  const deeper = shade(color, -0.22);
  // the same reach MapWater uses, so the deepening sits a band behind its front
  const r = reachOf(o[0], o[1], box) * (1 - Math.pow(1 - kk, 2.2));
  const deepR = r * 0.55;
  const pour = 1 - span(kk, 0.55, 0.9);
  const rnd = seeded(seed + 31);
  const drops = Array.from({ length: 9 }, () => ({ a: rnd() * Math.PI * 2, s: 0.6 + rnd() * 0.8, ph: rnd() * 6 }));
  return (
    <g>
      <defs><clipPath id={`fa${uid}`}><path d={dOf(xy, true)} /></clipPath></defs>
      <MapWater area={area} from={from} k={kk} t={tt} deep={color} shallow={shallow} seed={seed} />
      {deepR > 20 ? (
        // the water that has stood longest is deepest: a darker core following the front at half its reach
        <g clipPath={`url(#fa${uid})`} data-probe="skip">
          <path d={dOf(frontRing(o[0], o[1], deepR, tt + 23, seed + 4), true)} fill={deeper} opacity={0.45 * span(kk, 0.1, 0.5)} />
          {Array.from({ length: 4 }, (_, i) => {
            const y = box[0][1] + ((i + 0.5) / 4) * (box[1][1] - box[0][1]);
            return <path key={i} d={rippleD(box[0][0] - 20, box[1][0] + 20, y, tt * 0.7, i + 7)} fill="none" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" strokeDasharray="40 70" opacity={0.25} />;
          })}
        </g>
      ) : null}
      {pour > 0 ? (
        // the splash at the entry: foam drops bouncing up and falling back while the water pours in
        <g opacity={pour} data-probe="skip">
          <circle cx={o[0]} cy={o[1]} r={26 + 6 * Math.sin(tt / 3)} fill={shallow} stroke={INK} strokeWidth={3} />
          {drops.map((d, i) => {
            const ph = ((tt / 9) * d.s + d.ph) % 1;
            const dist = 20 + 46 * ph;
            return <circle key={i} cx={o[0] + Math.cos(d.a) * dist} cy={o[1] + Math.sin(d.a) * dist * 0.6 - 40 * Math.sin(Math.PI * ph)} r={4 + 4 * (1 - ph)} fill="#f4fbfb" stroke={INK} strokeWidth={2} opacity={1 - ph * 0.6} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

// ------------------------------------------------------------------ Enclose

/**
 * An ocean region becomes an inland sea (spoken: enclosed, inland, trapped, landlocked, surrounded, cut off, isolated).
 * The water starts as `sea` (a ring of [lon, lat]) and shrinks to `to` (a smaller ring; default `sea` at 55% about its
 * middle) while land in the map's `land` colour closes round it with an ink coast. Foam churns where the shore is still
 * moving most (the closing gaps) and calms as they shut; at the end the remaining shore strokes on once in `glow`,
 * glows, and `label` pops on.
 *
 *   <Enclose sea={TETHYS} to={MED} label="INLAND SEA" land="#e8d4a2" k={m.lerp([m.at("closed"), m.at("inland") + 8], [0, 1])} t={m.t} />
 */
export const Enclose: React.FC<{
  sea: LL[]; to?: LL[]; k: number; label?: string; labelSize?: number;
  land?: string; water?: string; foam?: string; glow?: string; t?: number;
}> = ({ sea, to, k, label, labelSize = 48, land = "#e9dcc1", water = "#8ec5e0", foam = "#f4fbfb", glow = "#ffd84a", t }) => {
  const clock = useClock();
  const tt = t ?? clock.t;
  const { proj } = useMap();
  const uid = uidOf(useId());
  const S = onScreen(proj, sea);
  if (S.length < 3) return null;
  const N = 120;
  const A = resample(S, N);
  const c0 = centroidOf(A);
  const T0 = to && to.length >= 3 ? onScreen(proj, to) : A.map(([x, y]) => [c0[0] + (x - c0[0]) * 0.55, c0[1] + (y - c0[1]) * 0.55] as XY);
  if (T0.length < 3) return null;
  const B = align(A, resample(T0, N));
  const s = ease(span(k, 0, 0.82));
  const W = A.map((p, i) => [p[0] + (B[i]![0] - p[0]) * s, p[1] + (B[i]![1] - p[1]) * s] as XY);
  const c = centroidOf(W);
  const sealed = span(k, 0.84, 1);
  // the closing gaps: where the shore still has furthest to go
  const left = A.map((_, i) => Math.hypot(B[i]![0] - W[i]![0], B[i]![1] - W[i]![1]));
  const maxLeft = Math.max(1, ...left);
  const gaps: number[] = [];
  for (let i = 0; i < N; i += 6) if (left[i]! > maxLeft * 0.55) gaps.push(i);
  const xs = A.map((p) => p[0]), ys = A.map((p) => p[1]);
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys);
  const far = Math.max(bx1 - bx0, by1 - by0);
  const rows: number[] = [];
  for (let y = by0; y <= by1; y += 56) rows.push(y);
  const lab = span(k, 0.92, 1);
  const wD = dOf(W, true);
  return (
    <g>
      <defs><clipPath id={`ew${uid}`}><path d={wD} /></clipPath></defs>
      {/* the land that closed in: the old sea minus the water left */}
      {s > 0.001 ? <path d={`${dOf(A, true)} ${dOf(W.slice().reverse(), true)}`} fill={land} fillRule="evenodd" /> : null}
      <path d={wD} fill={water} />
      <g clipPath={`url(#ew${uid})`} opacity={0.4}>
        {rows.map((y, i) => <path key={i} d={rippleD(bx0 - 40, bx1 + 40, y, tt, i)} fill="none" stroke={foam} strokeWidth={4} strokeLinecap="round" strokeDasharray="60 50" />)}
      </g>
      {/* foam churning at the gaps still closing */}
      {s > 0 && sealed < 1 ? (
        <g data-probe="skip" opacity={1 - sealed}>
          {gaps.map((i, j) => {
            const seg = [W[(i - 3 + N) % N]!, W[i]!, W[(i + 3) % N]!];
            const bob = Math.sin(tt / 4 + j * 1.7);
            return (
              <g key={i}>
                <path d={dOf(seg)} fill="none" stroke={foam} strokeWidth={10 + 3 * bob} strokeLinecap="round" opacity={0.85} />
                <circle cx={W[i]![0] + (c[0] - W[i]![0]) * 0.06} cy={W[i]![1] + (c[1] - W[i]![1]) * 0.06 - 4 * bob} r={5 + 2 * bob} fill={foam} stroke={INK} strokeWidth={2} />
              </g>
            );
          })}
        </g>
      ) : null}
      <path d={wD} fill="none" stroke={INK} strokeWidth={STROKE * 0.7} strokeLinejoin="round" />
      {sealed > 0 ? (
        <g data-probe="skip">
          <path d={wD} fill="none" stroke={glow} strokeWidth={20 + 5 * Math.sin(tt / 5)} strokeLinejoin="round" opacity={0.3 * sealed} />
          <path d={wD} fill="none" stroke={glow} strokeWidth={STROKE * 1.3} strokeLinejoin="round" strokeLinecap="round" pathLength={1}
            strokeDasharray={sealed < 1 ? `${sealed} 1` : undefined} />
          <Glow x={c[0]} y={c[1]} r={Math.max(60, far * 0.22)} color={glow} o={0.35 * sealed * (1 - lab * 0.5)} />
        </g>
      ) : null}
      {label && lab > 0 ? (
        <text x={c[0]} y={c[1]} fontFamily="Poppins" fontWeight={800} fontSize={labelSize * Math.min(1, 0.6 + lab * 0.6)} textAnchor="middle" dominantBaseline="middle"
          fill="#ffffff" stroke={INK} strokeWidth={labelSize * 0.16} paintOrder="stroke" opacity={Math.min(1, lab * 2)}>{label}</text>
      ) : null}
    </g>
  );
};

// ------------------------------------------------------------------ DropOn

/**
 * A country lifted from home, carried and dropped on another place at its true size (spoken: drop, lay, overlay, fits,
 * place, put, compare, bigger, smaller, true size). It rises (its ground shadow spreads and softens, a dashed socket is
 * left at home), is turned along the great circle to `to` like `Slide` (so on a Mercator map it shrinks or swells to its
 * true size), falls, squashes on landing and springs back, with an impact ripple ring and a small dust burst. `hit` (the
 * landing word's frame) times the impact; otherwise it lands at k = 0.88. Hide `name` on the WorldMap if it shouldn't
 * also stay at home.
 *
 *   <DropOn name="Greenland" to={[20, 2]} label="GREENLAND" k={m.lerp([m.at("drop"), m.at("fits")], [0, 1])} t={m.t} hit={m.at("fits")} />
 */
export const DropOn: React.FC<{
  name: string; to: LL; k: number; fill?: string; label?: string; labelSize?: number;
  /** how high it lifts, px */
  height?: number; ghost?: boolean; t?: number; hit?: number; detail?: "110m" | "50m";
}> = ({ name, to, k, fill = "#e8453c", label, labelSize = 48, height = 90, ghost = true, t, hit, detail = "50m" }) => {
  const clock = useClock();
  const tt = t ?? clock.t;
  const { proj } = useMap();
  const path = geoPath(proj);
  const c = country(name, detail);
  if (!c || k <= 0) return null;
  const home = geoCentroid(c) as LL;
  const rise = ease(span(k, 0, 0.2));
  const travel = ease(span(k, 0.18, 0.8));
  const fall = span(k, 0.8, 0.88);
  const e = burst(k, 0.88, tt, hit, 20);
  const here = geoInterpolate(home, to)(travel) as LL;
  const feat = { type: "Feature", properties: {}, geometry: mapCoords(c.geometry, plateMove(home, to, travel)) } as Feature<Geometry>;
  const d = path(feat) ?? undefined;
  const [[x0, y0], [x1, y1]] = path.bounds(feat);
  const anchor = (proj(here) as XY | null) ?? [(x0 + x1) / 2, (y0 + y1) / 2];
  // up, a little arc while carried, then down hard
  const h = (height * rise + Math.sin(Math.PI * travel) * height * 0.4) * (1 - fall * fall);
  const landed = e > 0;
  const sq = landed ? 0.16 * wobble(e, 1.6) : 0;
  const hw = Math.max(30, (x1 - x0) / 2), hh = Math.max(20, (y1 - y0) / 2);
  const homeD = ghost ? path(c) ?? undefined : undefined;
  const rnd = seeded(name.length * 7 + 3);
  const dust = Array.from({ length: 12 }, () => ({ a: rnd() * Math.PI * 2, d: 0.6 + rnd() * 0.6, r: 7 + rnd() * 9 }));
  const lift = Math.min(1, h / (height * 1.4));
  return (
    <g>
      {homeD && rise > 0 ? (
        <g data-probe="skip">
          <path d={homeD} fill={INK} opacity={0.2 * rise} />
          <path d={homeD} fill="none" stroke="#ffffff" strokeWidth={STROKE * 0.9} strokeDasharray={`${STROKE * 3} ${STROKE * 2}`} opacity={0.85 * rise} />
        </g>
      ) : null}
      {/* the ground shadow: grows, softens and slips away as the country rises */}
      <path d={d} fill={INK} opacity={0.34 * (1 - 0.5 * lift)} transform={`translate(${8 + h * 0.35} ${10 + h * 0.25})`} />
      {landed && e < 1 ? (
        <g data-probe="skip">
          {[0, 0.22].map((lag, i) => {
            const ee = clamp01((e - lag) / (1 - lag));
            return ee > 0 && ee < 1 ? <ellipse key={i} cx={anchor[0]} cy={anchor[1]} rx={hw * (0.95 + ee * 0.8)} ry={hh * (0.95 + ee * 0.8)} fill="none" stroke="#ffffff" strokeWidth={9 * (1 - ee) + 1} opacity={1 - ee} /> : null;
          })}
        </g>
      ) : null}
      <g transform={`translate(0 ${-h}) ${squashMatrix(anchor, [0, 1], 1 - sq, 1 + sq)}`}>
        <path d={d} fill={fill} stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
        {h > 2 ? <path d={d} fill="none" stroke="#ffffff" strokeWidth={STROKE * 0.5} opacity={0.35 * lift} transform="translate(-3 -3)" data-probe="skip" /> : null}
        {label ? <text x={anchor[0]} y={anchor[1]} fontFamily="Poppins" fontWeight={800} fontSize={labelSize} textAnchor="middle" dominantBaseline="middle"
          fill="#ffffff" stroke={INK} strokeWidth={labelSize * 0.15} paintOrder="stroke">{label}</text> : null}
      </g>
      {landed && e < 1 ? (
        // a small dust burst thrown out from under the edges
        <g data-probe="skip">
          {dust.map((p, i) => {
            const out = 1 - Math.pow(1 - e, 2);
            const rx = hw * (0.85 + 0.45 * out * p.d), ry = hh * (0.85 + 0.45 * out * p.d);
            return <circle key={i} cx={anchor[0] + Math.cos(p.a) * rx} cy={anchor[1] + Math.sin(p.a) * ry - 18 * e} r={p.r * (0.5 + e)} fill="#efe3c4" stroke={INK} strokeWidth={2.5} opacity={(1 - e) * 0.85} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

// ------------------------------------------------------------------ RouteBreak

/**
 * A route that can't go on (spoken: stop, break, broke, gap, end, blocked, halt, dead end, no way, can't cross). The
 * route draws along great circles through `via` (like `MapRoute`) up to `gapAt` in the first 65% of `k`; there the head
 * strains back and forth, a red cracked-road marker (an X with cracks splitting the road round it) pops on `hit` (or at
 * k = 0.7), and the drawn line behind pulses red. `rest` (0..1) shows the way on past the gap, faint and dashed.
 * `gapAt` is 0..1 of the way along, or (a whole number ≥ 1) the index of the stop in `via` where it breaks.
 *
 *   <RouteBreak via={[[103, 1], [80, 6], [43, 12]]} gapAt={0.7} rest={0.5} k={m.lerp([m.at("sails"), m.at("stops")], [0, 1])} t={m.t} hit={m.at("stops")} />
 */
export const RouteBreak: React.FC<{
  via: LL[]; gapAt: number; k: number; hit?: number; t?: number;
  color?: string; width?: number; rest?: number; breakColor?: string;
  mover?: (x: number, y: number, angle: number) => React.ReactNode;
}> = ({ via, gapAt, k, hit, t, color = "#ffffff", width = 10, rest = 0.5, breakColor = "#d9483b", mover }) => {
  const clock = useClock();
  const tt = t ?? clock.t;
  const { proj } = useMap();
  const PER = 40;
  const all = greatCircle(via, PER).map((p) => proj(p) as XY | null).filter((p): p is XY => !!p);
  if (all.length < 2 || k <= 0) return null;
  let gap = clamp01(gapAt);
  if (gapAt >= 1 && Number.isInteger(gapAt) && gapAt < via.length) {
    const L = lengths(all);
    gap = L[Math.min(all.length - 1, gapAt * PER)]! / (L[L.length - 1]! || 1);
  }
  const reach = ease(span(k, 0, 0.65));
  const stopped = k >= 0.65;
  const { p: g0, angle: ga, head: gHead } = along(all, gap);
  const { head, p: tip0, angle } = along(all, gap * reach);
  const strain = stopped ? Math.sin(tt * 2.1) * 6 * (1 - span(k, 0.65, 1) * 0.6) + Math.sin(tt * 5.3) * 2 : 0;
  const tip: XY = [tip0[0] - Math.cos(angle) * Math.abs(strain), tip0[1] - Math.sin(angle) * Math.abs(strain)];
  const shown = stopped ? [...head.slice(0, -1), tip] : head;
  const tail = [g0, ...all.slice(gHead.length - 1)];
  // the marker: on `hit` when given, else at k = 0.7
  const mk = hit !== undefined ? (tt < hit ? 0 : clamp01((tt - hit) / 12)) : span(k, 0.7, 0.82);
  const pop = mk <= 0 ? 0 : 1 + 0.4 * Math.sin(mk * Math.PI) * (1 - mk);
  const cracks = hit !== undefined ? (tt < hit ? 0 : clamp01((tt - hit - 3) / 14)) : span(k, 0.72, 0.92);
  const rnd = seeded(via.length * 13 + Math.round(gap * 100));
  const rays = Array.from({ length: 5 }, (_, i) => {
    const a = ga + Math.PI / 2 + (i / 5) * Math.PI * 2 + (rnd() - 0.5) * 0.7;
    const len = 48 + rnd() * 40;
    return jagged([g0, [g0[0] + Math.cos(a) * len, g0[1] + Math.sin(a) * len]], i + 5, 6, 12);
  });
  const pulse = mk > 0 ? 0.5 + 0.5 * Math.sin(tt / 3.5) : 0;
  const restK = clamp01(rest) * span(k, 0.75, 1);
  const d = dOf(shown);
  return (
    <g>
      {restK > 0 && tail.length >= 2 ? (
        <path d={dOf(tail)} fill="none" stroke={color} strokeWidth={width * 0.6} strokeLinecap="round" opacity={0.45 * restK}
          strokeDasharray={`${width * 0.8} ${width * 1.6}`} />
      ) : null}
      {mk > 0 ? <path d={d} fill="none" stroke={breakColor} strokeWidth={width + 18 + 8 * pulse} strokeLinecap="round" strokeLinejoin="round" opacity={0.12 + 0.25 * pulse} data-probe="skip" /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={mk > 0 ? mixHex(color, breakColor, 0.35 * pulse) : color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={`${width * 2.2} ${width * 1.6}`} strokeDashoffset={stopped ? 0 : -((tt * width * 0.15) % (width * 3.8))} />
      {!stopped ? (
        <g data-probe="skip">
          <circle cx={tip[0]} cy={tip[1]} r={width * 1.7} fill={color} opacity={0.35} />
          <circle cx={tip[0]} cy={tip[1]} r={width * 0.8} fill="#ffffff" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {cracks > 0 ? rays.map((r, i) => (
        <path key={i} d={dOf(r)} fill="none" stroke="#2a1d17" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${cracks} 1`} data-probe="skip" />
      )) : null}
      {mover ? mover(tip[0], tip[1], (angle * 180) / Math.PI) : null}
      {mk > 0 ? (
        <g transform={`translate(${g0[0]} ${g0[1]}) scale(${pop})`} data-probe="skip">
          <Glow x={0} y={0} r={70} color={breakColor} o={0.35 + 0.3 * pulse} />
          <circle r={32} fill={breakColor} stroke={INK} strokeWidth={5} />
          <line x1={-13} y1={-13} x2={13} y2={13} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />
          <line x1={13} y1={-13} x2={-13} y2={13} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};
