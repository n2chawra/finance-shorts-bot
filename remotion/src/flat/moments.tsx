/**
 * Map moments: physical pieces for the verbs a map story says (owner, 2026-12-04: the geography channel's key moments
 * were stand-ins: continents that glow instead of joining, a thin line instead of a crack, Africa sliding over Europe
 * instead of a sea squeezed shut, a yellow circle instead of an inland sea). Each piece shows the event itself, with the
 * small secondary details that make it feel physical (seams closing, dust, ridges, foam, squash, ripples).
 *
 *   <Join>        plates move together; their seams close and one outline strokes on round the joined land
 *   <Collide>     two masses pushed together: a mountain ridge rises on the contact line, the land squashes, dust
 *   <Squeeze>     a sea shrinks to a sliver along an axis and vanishes; foam bunches, land closes, the label pops off
 *   <Rift>        land cracks along a line, the sides pull apart, magma in the gap, then (`flood`) water fills it
 *   <Flood>       water pours in at a point and spreads over an area (MapWater + the inflow)
 *   <Enclose>     land closes round a sea: the water shrinks to an inland sea, its mouths shut, its shore glows
 *   <DropOn>      a country lifted from home, carried and dropped at true size on another place (squash, ripple)
 *   <RouteBreak>  a route draws to a gap and stops: the head strains, a break marker cracks open, the line pulses
 *
 * All are children of `WorldMap` (they read its projection) and pure: progress `k` 0..1 (drive it with `m.lerp` on the
 * spoken words), story clock `t` (pass `m.t`; defaults to the composition frame) and, where there is an impact, an
 * optional `hit` frame (the word it lands on) that times the dust, flash and shake instead of `k`. Hide the countries a
 * piece redraws on the `WorldMap` (`hide`) so they don't show twice (Join, Collide, DropOn).
 * `MOMENT_VERBS` maps each piece to the spoken stems it serves (the Python lint mirrors it).
 */
import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { geoPath } from "d3-geo";
import type { Feature, Geometry } from "geojson";
import { INK, STROKE, shade } from "./kit";
import { countries, useMap } from "./map";
import { frontRing, rippleD } from "./waterGeo";
import {
  type LL, type XY, add, along, boxRing, burst, centroidOf, clamp01, dOf, ease, extentAlong, jagged, lengths,
  mapCoords, mixHex, plateMove, screenRings, seamPoints, seeded, sideOf, sideRegion, span, squashMatrix, squashPts, wobble,
} from "./momentsGeo";

export type { LL, XY } from "./momentsGeo";

/** The spoken-word stems each piece serves (lowercase; a beat whose line says one should use the piece). */
export const MOMENT_VERBS: Record<string, string[]> = {
  Join: ["join", "one", "merg", "unit", "fus", "weld", "together", "pangaea", "supercontinent", "combin", "reunit"],
  Collide: ["collid", "collision", "crash", "hit", "press", "ram", "smash", "slam", "crush", "push", "shov", "bump", "plough", "plow"],
  Squeeze: ["squeez", "shut", "clos", "pinch", "narrow", "shrink", "seal", "vanish", "disappear", "dry"],
  Rift: ["crack", "split", "rift", "tear", "tore", "torn", "open", "zipper", "zip", "rip", "separat", "apart", "divid", "break apart"],
  Flood: ["flood", "fill", "pour", "drown", "sink", "submerg", "spill", "overflow", "inundat", "swallow"],
  Enclose: ["enclos", "inland", "trapp", "landlock", "surround", "cut off"],
  DropOn: ["drop", "overlay", "lay ", "laid", "fits", "true size"],
  RouteBreak: ["break", "gap", "stops", "ends", "dead end", "blocked"],
};

type Detail = "110m" | "50m";
const uidOf = (raw: string) => raw.replace(/[^a-zA-Z0-9]/g, "");
const unit = (v: XY): XY => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

/** Countries by name (case-insensitive) at a detail. */
const pick = (names: string[], detail: Detail) => {
  const set = new Set(names.map((n) => n.toLowerCase()));
  return countries(detail).filter((c) => set.has(c.properties.name.toLowerCase()));
};

/** Dust puffs thrown up round points (an impact, a landing, a seam closing): `e` 0..1 of the burst. */
const Dust: React.FC<{ pts: XY[]; e: number; seed: number; color?: string; r?: number }> = ({ pts, e, seed, color = "#efe3c4", r = 14 }) => {
  if (e <= 0 || e >= 1 || !pts.length) return null;
  const rnd = seeded(seed);
  const out: React.ReactNode[] = [];
  pts.forEach((p, i) => {
    for (let j = 0; j < 2; j++) {
      const a = rnd() * Math.PI * 2, dist = (12 + rnd() * 34) * (1 - Math.pow(1 - e, 2)) * 1.4, rr = r * (0.6 + rnd() * 0.7) * (0.5 + e * 1.1);
      out.push(<circle key={`${i}-${j}`} cx={p[0] + Math.cos(a) * dist} cy={p[1] + Math.sin(a) * dist * 0.6 - 26 * e} r={rr}
        fill={color} stroke={INK} strokeWidth={2.5} opacity={(1 - e) * 0.85} />);
    }
  });
  return <g data-probe="skip">{out}</g>;
};

// ------------------------------------------------------------------ Join

export type Plate = { names: string[]; from: LL; to: LL; fill?: string; fills?: Record<string, string> };

/**
 * Plates come together and become one land (spoken: join, one, merge, unite, fuse, together, Pangaea). Each plate is
 * turned over the globe like `Drift` (from → to) until `meet`; then the seams between them close (the coast lines where
 * they touch fade out, the gaps fill with land), a flash and dust run along the seam, and one new outline strokes on
 * round the whole joined mass; `unify` (0..1) blends every plate to `unifyColor`. Hide the plates' names on the WorldMap.
 *
 *   <Join plates={[{ names: AF, from: [20, 0], to: [20, 0] }, { names: SA, from: [-58, -16], to: [-24, -10], fill: "#b8c46a" }]}
 *     k={m.lerp([m.at("one"), m.at("pangaea") + 10], [0, 1])} unify={m.lerp([m.at("pangaea"), m.end], [0, 1])} t={m.t} hit={m.at("one")} />
 */
export const Join: React.FC<{
  plates: Plate[]; k: number;
  /** blend every plate to one colour at the end, 0..1 */
  unify?: number; unifyColor?: string;
  /** the seam as [lon, lat] points in the joined position (else found where the coasts meet) */
  seam?: LL[];
  /** the colour of the new outline stroking on */
  seamColor?: string;
  /** the progress at which the plates touch (default 0.8) */
  meet?: number;
  t?: number; hit?: number; detail?: Detail;
}> = ({ plates, k, unify = 0, unifyColor = "#e8b04a", seam, seamColor = "#ffd84a", meet = 0.8, t, hit, detail = "110m" }) => {
  const frame = useCurrentFrame();
  const tt = t ?? frame;
  const { proj } = useMap();
  const path = geoPath(proj);
  const move = ease(span(k, 0, meet));
  const close = span(k, meet, meet + (1 - meet) * 0.7);
  const draw = span(k, meet - 0.04, 1);
  const e = burst(k, meet, tt, hit, 22);
  const gap = 12 * close;
  const shapes = plates.map((pl, i) => {
    const f = plateMove(pl.from, pl.to, move);
    return pick(pl.names, detail).map((c) => {
      const g = mapCoords(c.geometry, f);
      const base = pl.fills?.[c.properties.name] ?? pl.fill ?? "#e3b56f";
      return { key: `${i}-${c.properties.name}`, plate: i, g, d: path({ type: "Feature", properties: {}, geometry: g } as Feature<Geometry>) ?? undefined, fill: mixHex(base, unifyColor, unify) };
    });
  }).flat();
  // where the coasts meet: given, or found from the plates' rings once they are close
  let seamXY: XY[] = [];
  if (e > 0) {
    if (seam?.length) seamXY = seam.map((p) => proj(p) as XY | null).filter((p): p is XY => !!p);
    else {
      const rings = plates.map((_, i) => shapes.filter((s) => s.plate === i).flatMap((s) => screenRings(s.g, proj, 140).flat()));
      for (let i = 0; i < rings.length; i++) for (let j = i + 1; j < rings.length; j++) seamXY.push(...seamPoints(rings[i]!, rings[j]!, 24, 14));
    }
  }
  return (
    <g>
      {shapes.map((s) => <path key={`s${s.key}`} d={s.d} fill={INK} opacity={0.28} transform="translate(7,9)" />)}
      {/* the new outline: drawn under the fills, so only the joined mass's outer rim shows */}
      {draw > 0 ? shapes.map((s) => (
        <path key={`g${s.key}`} d={s.d} fill="none" stroke={seamColor} strokeWidth={STROKE * 3.4 + gap} strokeLinejoin="round" strokeLinecap="round"
          opacity={0.9} pathLength={1} strokeDasharray={draw < 1 ? `${draw} 1` : undefined} />
      )) : null}
      {shapes.map((s) => <path key={`r${s.key}`} d={s.d} fill="none" stroke={INK} strokeWidth={STROKE * 1.5 + gap} strokeLinejoin="round" />)}
      {/* the land, fattened by its own colour as the seams close so the gaps between plates fill */}
      {shapes.map((s) => <path key={s.key} d={s.d} fill={s.fill} stroke={gap > 0.3 ? s.fill : "none"} strokeWidth={gap} strokeLinejoin="round" />)}
      {/* every coast and border line on top: fades as the plates become one */}
      {close < 1 ? shapes.map((s) => <path key={`b${s.key}`} d={s.d} fill="none" stroke={INK} strokeWidth={STROKE * 0.6} strokeLinejoin="round" opacity={1 - close * 0.92} />) : null}
      {close >= 1 ? shapes.map((s) => <path key={`b${s.key}`} d={s.d} fill="none" stroke={INK} strokeWidth={STROKE * 0.35} strokeLinejoin="round" opacity={0.08} />) : null}
      {e > 0 && e < 1 && seamXY.length ? (
        <g data-probe="skip">
          {seam?.length ? <path d={dOf(seamXY)} fill="none" stroke="#fffbe6" strokeWidth={22 * (1 - e)} strokeLinecap="round" strokeLinejoin="round" opacity={1 - e} /> : null}
          {seamXY.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={8 + 26 * (1 - e)} fill="#fffbe6" opacity={0.7 * (1 - e)} />)}
          <Dust pts={seamXY.filter((_, i) => i % 2 === 0)} e={e} seed={41} />
        </g>
      ) : null}
    </g>
  );
};

// ------------------------------------------------------------------ Collide

export type Mass = { names: string[]; from: LL; to: LL; fill?: string; fills?: Record<string, string> };

/** The camera shake of a collision at story frame `t` (impact at `hit`, or at progress `at` of `k`): add it to the View's cx/cy. */
export function collideShake(k: number, t: number, at = 0.6, hit?: number, amp = 12): XY {
  const e = burst(k, at, t, hit, 24);
  const a = e > 0 && e < 1 ? amp * (1 - e) : 0;
  const rumble = k > at && k < 1 ? 1.5 : 0;
  return [Math.sin(t * 1.9) * (a + rumble), Math.cos(t * 2.3) * (a + rumble) * 0.7];
}

/**
 * Two land masses pushed together (spoken: collide, crash, hit, press, ram, smash, slam, crush, push). `a` (and `b`)
 * move like `Drift`, speeding up into the contact at progress `at`, then keep pressing; at contact a ridge of peaks
 * rises along `contact` ([lon, lat] points where they meet, in their final places), both masses squash along the push
 * and spring back, and dust bursts along the line. For the camera: `collideShake(k, m.t, at, hit)` (or the `children`
 * render-prop gets the shake). Hide the masses' names on the WorldMap.
 *
 *   <Collide a={{ names: AF, from: [20, 0], to: [20, 6], fill: "#e3a35a" }} contact={[[-6, 36], [5, 37], [15, 38], [26, 36]]}
 *     k={m.lerp([m.at("crashes"), m.at("shut")], [0, 1])} t={m.t} hit={m.at("crashes") + 8} />
 */
export const Collide: React.FC<{
  a: Mass; b?: Mass; contact: LL[]; k: number;
  /** progress at which they touch (default 0.6) */
  at?: number;
  /** the tallest peak, px */
  ridge?: number; rock?: string;
  t?: number; hit?: number; detail?: Detail;
  children?: (shake: XY) => React.ReactNode;
}> = ({ a, b, contact, k, at = 0.6, ridge = 46, rock = "#a07850", t, hit, detail = "110m", children }) => {
  const frame = useCurrentFrame();
  const tt = t ?? frame;
  const { proj } = useMap();
  const path = geoPath(proj);
  const move = k < at ? 0.9 * Math.pow(k / at, 1.6) : 0.9 + 0.1 * ease(span(k, at, 1));
  const e = burst(k, at, tt, hit, 24);
  const line = contact.map((p) => proj(p) as XY | null).filter((p): p is XY => !!p);
  const c = centroidOf(line);
  const pa0 = proj(a.from) as XY | null, pa1 = proj(a.to) as XY | null;
  let u: XY = pa0 && pa1 ? unit([pa1[0] - pa0[0], pa1[1] - pa0[1]]) : [0, -1];
  if (b) {
    const pb0 = proj(b.from) as XY | null, pb1 = proj(b.to) as XY | null;
    if (pa0 && pa1 && pb0 && pb1) u = unit([(pa1[0] - pa0[0]) - (pb1[0] - pb0[0]), (pa1[1] - pa0[1]) - (pb1[1] - pb0[1])]);
  }
  const sq = 0.07 * Math.max(0, wobble(e, 1.2)) + 0.03 * span(k, at, 1);
  const mat = squashMatrix(c, u, 1 - sq, 1 + sq * 0.4);
  const mass = (m: Mass, key: string) => {
    const f = plateMove(m.from, m.to, move);
    const list = pick(m.names, detail).map((cc) => ({
      name: cc.properties.name,
      d: path({ type: "Feature", properties: {}, geometry: mapCoords(cc.geometry, f) } as Feature<Geometry>) ?? undefined,
    }));
    return (
      <g key={key} transform={mat}>
        {list.map((s) => <path key={`s${s.name}`} d={s.d} fill={INK} opacity={0.28} transform="translate(7,9)" />)}
        {list.map((s) => <path key={s.name} d={s.d} fill={m.fills?.[s.name] ?? m.fill ?? "#e3b56f"} stroke={INK} strokeWidth={STROKE * 0.6} strokeLinejoin="round" />)}
      </g>
    );
  };
  // the ridge: peaks along the contact line, rising from the middle outward
  const grow = ease(span(k, at, 1));
  const peaks: { x: number; y: number; h: number; w: number; lean: number }[] = [];
  if (grow > 0 && line.length >= 2) {
    const total = lengths(line)[line.length - 1]!;
    const n = Math.max(3, Math.round(total / 30));
    const rnd = seeded(contact.length * 7 + 3);
    for (let i = 0; i <= n; i++) {
      const { p, angle } = along(line, i / n);
      const off = (rnd() * 2 - 1) * 8;
      const phase = Math.abs(i / n - 0.5) * 0.7;
      const h = ridge * (0.5 + rnd() * 0.65) * clamp01(grow * 1.5 - phase);
      const w = 30 * (0.8 + rnd() * 0.5);
      const lean = (rnd() * 2 - 1) * 5;
      if (h > 1) peaks.push({ x: p[0] - Math.sin(angle) * off, y: p[1] + Math.cos(angle) * off, h, w, lean });
    }
    peaks.sort((p, q) => p.y - q.y);
  }
  const shake = collideShake(k, tt, at, hit);
  return (
    <g>
      {b ? mass(b, "b") : null}
      {mass(a, "a")}
      {e > 0 && e < 1 && line.length >= 2 ? (
        <path d={dOf(line)} fill="none" stroke="#fffbe6" strokeWidth={30 * (1 - e)} strokeLinecap="round" strokeLinejoin="round" opacity={0.85 * (1 - e)} data-probe="skip" />
      ) : null}
      <g data-probe="skip">
        {peaks.map((p, i) => {
          const L: XY = [p.x - p.w / 2, p.y], R: XY = [p.x + p.w / 2, p.y], A: XY = [p.x + p.lean, p.y - p.h];
          const snow = p.h > ridge * 0.6;
          return (
            <g key={i}>
              <polygon points={`${L.join(",")} ${A.join(",")} ${R.join(",")}`} fill={rock} />
              <polygon points={`${A.join(",")} ${R.join(",")} ${p.x + p.lean * 0.3},${p.y}`} fill={shade(rock, -0.28)} />
              {snow ? <polygon points={`${A[0]},${A[1]} ${A[0] + p.w * 0.17},${A[1] + p.h * 0.3} ${A[0]},${A[1] + p.h * 0.22} ${A[0] - p.w * 0.17},${A[1] + p.h * 0.3}`} fill="#f7f4ec" /> : null}
              <polygon points={`${L.join(",")} ${A.join(",")} ${R.join(",")}`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
            </g>
          );
        })}
      </g>
      <Dust pts={line.filter((_, i) => i % Math.max(1, Math.floor(line.length / 6)) === 0)} e={e} seed={contact.length + 11} r={16} />
      {children ? children(shake) : null}
    </g>
  );
};

// ------------------------------------------------------------------ Squeeze

/**
 * A sea squeezed shut (spoken: squeeze, shut, close, pinch, narrow, shrink, seal, vanish). The sea (`sea`, a ring of
 * [lon, lat], or `box`) narrows along `axis` ("ns": north–south, "ew", or degrees on screen) to a sliver and vanishes;
 * land-coloured closers come in from both sides with fold lines bunching, foam lines crowd at the shrinking shores, a
 * suture with small peaks marks where it closed, and the `label` written on it compresses and pops off. Draw it after
 * any moving plates (it sits on top so the sea visibly narrows). `bias` (-1..1) moves the closing line toward one shore.
 *
 *   <Squeeze sea={MED_RING} axis="ns" bias={0.3} label="MEDITERRANEAN" k={m.lerp([m.at("squeezed"), m.at("shut") + 6], [0, 1])}
 *     land="#e8d4a2" water="#3f7f95" t={m.t} />
 */
export const Squeeze: React.FC<{
  sea?: LL[]; box?: { lon: [number, number]; lat: [number, number] };
  axis?: "ns" | "ew" | number; bias?: number; k: number;
  label?: string; labelSize?: number;
  land?: string; water?: string; foam?: string;
  t?: number; seed?: number;
}> = ({ sea, box, axis = "ns", bias = 0, k, label, labelSize = 48, land = "#e9dcc1", water = "#8ec5e0", foam = "#f4fbfb", t, seed = 3 }) => {
  const frame = useCurrentFrame();
  const tt = t ?? frame;
  const { proj } = useMap();
  const uid = uidOf(useId());
  const ring = sea ?? (box ? boxRing(box.lon, box.lat) : []);
  const pts = ring.map((p) => proj(p) as XY | null).filter((p): p is XY => !!p);
  if (pts.length < 3) return null;
  const u: XY = axis === "ns" ? [0, 1] : axis === "ew" ? [1, 0] : [Math.cos((axis * Math.PI) / 180), Math.sin((axis * Math.PI) / 180)];
  const v: XY = [-u[1], u[0]];
  const c0 = centroidOf(pts);
  const [lo0, hi0] = extentAlong(pts, c0, u);
  const c = add(c0, [u[0] * (bias >= 0 ? hi0 : -lo0) * bias, u[1] * (bias >= 0 ? hi0 : -lo0) * bias]);
  const [lo, hi] = extentAlong(pts, c, u);
  const [vlo, vhi] = extentAlong(pts, c, v);
  const q = ease(span(k, 0, 0.9));
  const s = 1 - q;
  const gone = span(k, 0.88, 0.97);
  const now = squashPts(pts, c, u, s);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys);
  // fold lines in the closing land: across the squeeze, crowding toward the shrinking shore
  const across = (a: number, wob: number): XY[] => {
    const out: XY[] = [];
    for (let b2 = vlo - 30; b2 <= vhi + 30; b2 += 26) {
      const a2 = a + Math.sin(b2 / 23 + wob) * 6;
      out.push([c[0] + u[0] * a2 + v[0] * b2, c[1] + u[1] * a2 + v[1] * b2]);
    }
    return out;
  };
  const folds: XY[][] = [];
  if (q > 0.02) for (const E of [lo, hi]) for (const f of [0.22, 0.45, 0.7]) folds.push(across(s * E + (E - s * E) * f * (1 - q * 0.5), f * 9 + E));
  const rows: number[] = [];
  for (let y = by0 - 20; y <= by1 + 20; y += Math.max(18, 56 * Math.max(0.35, s))) rows.push(y);
  const suture = gone > 0 ? jagged([[c[0] + v[0] * vlo, c[1] + v[1] * vlo], [c[0] + v[0] * vhi, c[1] + v[1] * vhi]], seed, 7, 18) : [];
  const pop = span(k, 0.86, 1);
  return (
    <g>
      <defs>
        <clipPath id={`so${uid}`}><path d={dOf(pts, true)} /></clipPath>
        <clipPath id={`sn${uid}`}><path d={dOf(now, true)} /></clipPath>
      </defs>
      {q > 0 ? (
        <g clipPath={`url(#so${uid})`}>
          <path d={dOf(pts, true)} fill={land} />
          {folds.map((f, i) => <path key={i} d={dOf(f)} fill="none" stroke={shade(land, -0.18)} strokeWidth={4} strokeLinecap="round" opacity={0.75 * Math.min(1, q * 3)} />)}
          {gone < 1 ? (
            <g opacity={1 - gone}>
              <path d={dOf(now, true)} fill={water} />
              <g clipPath={`url(#sn${uid})`} opacity={0.45}>
                {rows.map((y, i) => <path key={i} d={rippleD(bx0 - 40, bx1 + 40, y, tt, i)} fill="none" stroke={foam} strokeWidth={4} strokeLinecap="round" strokeDasharray="60 50" />)}
              </g>
              {[0.82, 0.62].map((f, i) => (
                <path key={f} d={dOf(squashPts(pts, c, u, s * f), true)} fill="none" stroke={foam} strokeWidth={4 - i} opacity={Math.min(1, q * 2) * (0.8 - i * 0.25)}
                  strokeDasharray="22 16" strokeDashoffset={tt * (i ? -2 : 2)} clipPath={`url(#sn${uid})`} />
              ))}
              <path d={dOf(now, true)} fill="none" stroke={foam} strokeWidth={10} strokeLinejoin="round" strokeDasharray="30 14" strokeDashoffset={-tt * 3} opacity={0.9} />
              <path d={dOf(now, true)} fill="none" stroke={INK} strokeWidth={STROKE * 0.5} strokeLinejoin="round" />
            </g>
          ) : null}
        </g>
      ) : null}
      {suture.length ? (
        <g data-probe="skip">
          <path d={dOf(suture)} fill="none" stroke={shade(land, -0.4)} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={`${gone} 1`} />
          {suture.filter((_, i) => i % 2 === 1).map((p, i) => {
            const h = 16 * gone * (0.7 + ((i * 37) % 10) / 20);
            return <polygon key={i} points={`${p[0] - 9},${p[1]} ${p[0]},${p[1] - h} ${p[0] + 9},${p[1]}`} fill={shade(land, -0.25)} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />;
          })}
          <Dust pts={suture.filter((_, i) => i % 4 === 0)} e={gone > 0 && gone < 1 ? gone : 0} seed={seed + 5} r={12} />
        </g>
      ) : null}
      {label && pop < 1 ? (
        <g data-probe={q > 0.05 ? "skip" : undefined} opacity={1 - pop}
          transform={`translate(${c0[0]} ${c0[1] - 110 * pop}) rotate(${-14 * pop}) scale(${1 + 0.5 * pop}) translate(${-c0[0]} ${-c0[1]})`}>
          <g transform={squashMatrix(c0, u, Math.max(0.22, s), 1 + 0.12 * q)}>
            <text x={c0[0]} y={c0[1]} fontFamily="Poppins" fontWeight={800} fontSize={labelSize} textAnchor="middle" dominantBaseline="middle"
              fill="#ffffff" stroke={INK} strokeWidth={labelSize * 0.16} paintOrder="stroke">{label}</text>
          </g>
        </g>
      ) : null}
    </g>
  );
};

// ------------------------------------------------------------------ Rift

/**
 * Land tears open (spoken: crack, split, rift, tear, open, zipper, rip, apart). A jagged dark crack runs along `line`
 * ([lon, lat] points) from its first point, with small branch cracks and a hot glow under it; then the land on the side
 * `shift` points to is cut along the crack and pulled away by `shift` (degrees of lon, lat), the other side by `back`
 * times the opposite, the land it left becomes sea, and magma glows in the gap. `flood` (0..1) then pours water into the
 * gap from `floodFrom` with a wavy front, ripples and foam on both new shores. The first `crackAt` of `k` is the crack,
 * the rest the opening. `fills` colours the cut countries (else `land`; pass the map's land colour). Start and end the
 * line at a coast (or off the frame): nothing beyond its two ends is cut.
 *
 *   <Rift line={[[-22, 62], [-28, 40], [-30, 10], [-22, -10], [-20, -38]]} shift={[-12, 0]} back={0.25}
 *     k={m.lerp([m.at("cracked"), m.at("zipper") + 10], [0, 1])} flood={m.lerp([m.at("atlantic"), m.end], [0, 1])} land="#e8d4a2" water="#3f7f95" t={m.t} />
 */
export const Rift: React.FC<{
  line: LL[]; shift: LL; back?: number; k: number; crackAt?: number;
  flood?: number; floodFrom?: "start" | "end";
  /** the countries that may be cut and moved (default: every country within `reach` px of the line) */
  names?: string[]; reach?: number;
  land?: string; fills?: Record<string, string>; water?: string; magma?: string; foam?: string;
  t?: number; seed?: number; detail?: Detail;
}> = ({ line, shift, back = 0, k, crackAt = 0.45, flood = 0, floodFrom = "start", names, reach: reach0 = 260, land = "#e9dcc1", fills = {}, water = "#8ec5e0", magma = "#3b1a12", foam = "#f4fbfb", t, seed = 7, detail = "110m" }) => {
  const frame = useCurrentFrame();
  const tt = t ?? frame;
  const { proj } = useMap();
  const path = geoPath(proj);
  const uid = uidOf(useId());
  const xy = line.map((p) => proj(p) as XY | null).filter((p): p is XY => !!p);
  if (xy.length < 2) return null;
  const jag = jagged(xy, seed, 12, 20);
  const mid = line[Math.floor(line.length / 2)]!;
  const pm = proj(mid) as XY | null, ps = proj([mid[0] + shift[0], mid[1] + shift[1]]) as XY | null;
  const off: XY = pm && ps ? [ps[0] - pm[0], ps[1] - pm[1]] : [0, 0];
  const crack = span(k, 0, crackAt);
  const open = ease(span(k, crackAt, 1));
  const offA: XY = [off[0] * open, off[1] * open];
  const offB: XY = [-off[0] * back * open, -off[1] * back * open];
  const side = sideOf(jag, off);
  // the cut follows the crack, carried on along its end directions (never a straight cut across the land)
  const regA = sideRegion(jag, side, 4000, 4000), regB = sideRegion(jag, -side, 4000, 4000);
  // the land that moves: named, or every country whose box comes within `reach` px of the line
  const xs = xy.map((p) => p[0]), ys = xy.map((p) => p[1]);
  const reach = reach0 + Math.hypot(off[0], off[1]);
  const box = [Math.min(...xs) - reach, Math.min(...ys) - reach, Math.max(...xs) + reach, Math.max(...ys) + reach] as const;
  const cand = names ? pick(names, detail) : countries(detail).filter((c) => {
    const [[x0, y0], [x1, y1]] = path.bounds(c);
    if (!isFinite(x0) || x1 < box[0] || x0 > box[2] || y1 < box[1] || y0 > box[3]) return false;
    // near the line itself, not just its box
    return jag.some(([px, py]) => Math.max(x0 - px, 0, px - x1) ** 2 + Math.max(y0 - py, 0, py - y1) ** 2 <= reach * reach);
  });
  // a country the crack runs through is cut along it; any other moves whole with the side its middle is on
  const a0 = jag[0]!;
  const lands = cand.map((c) => {
    const [[x0, y0], [x1, y1]] = path.bounds(c);
    const cut = jag.some(([px, py]) => px >= x0 && px <= x1 && py >= y0 && py <= y1);
    const [cx, cy] = path.centroid(c);
    return { name: c.properties.name, d: path(c) ?? undefined, cut, a: sideOf(jag, [cx - a0[0], cy - a0[1]]) === side };
  });
  const cutLands = lands.filter((l) => l.cut);
  const landPaths = cutLands.map((l) => <path key={l.name} d={l.d} />);
  const whole = (onA: boolean) => lands.filter((l) => !l.cut && l.a === onA);
  // branch cracks: short forks that appear as the tip passes them
  const rnd = seeded(seed + 13);
  const branches = Array.from({ length: 5 }, (_, i) => {
    const f = 0.12 + i * 0.18 + rnd() * 0.06;
    const { p, angle } = along(jag, f);
    const a = angle + (rnd() > 0.5 ? 1 : -1) * (0.6 + rnd() * 0.5);
    const len = 40 + rnd() * 50;
    const tip: XY = [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len];
    return { f, pts: jagged([p, tip], seed + i * 5, 6, 14) };
  });
  const strip = [...jag.map((p) => add(p, offB)), ...jag.map((p) => add(p, offA)).reverse()];
  const midLine = jag.map((p) => add(p, [(offA[0] + offB[0]) / 2, (offA[1] + offB[1]) / 2]));
  const gapW = Math.hypot(offA[0] - offB[0], offA[1] - offB[1]);
  const entry = floodFrom === "end" ? midLine[midLine.length - 1]! : midLine[0]!;
  const total = lengths(midLine)[midLine.length - 1]!;
  const fl = clamp01(flood);
  const front = fl > 0 ? frontRing(entry[0], entry[1], (total * 1.1 + gapW) * (1 - Math.pow(1 - fl, 2)), tt, seed) : [];
  const copy = (o: XY, key: string, onA: boolean) => (
    <g key={key} transform={`translate(${o[0].toFixed(1)} ${o[1].toFixed(1)})`}>
      {whole(onA).map((l) => <path key={`s${l.name}`} d={l.d} fill={INK} opacity={0.22} transform="translate(6,8)" />)}
      {whole(onA).map((l) => <path key={l.name} d={l.d} fill={fills[l.name] ?? land} stroke={INK} strokeWidth={STROKE * 0.45} strokeLinejoin="round" />)}
      <g clipPath={`url(#${key}${uid})`}>
        {cutLands.map((l) => <path key={l.name} d={l.d} fill={fills[l.name] ?? land} stroke={INK} strokeWidth={STROKE * 0.45} strokeLinejoin="round" />)}
        {/* the cliff of the new edge, then its ink line */}
        <g clipPath={`url(#rl${uid})`}>
          <path d={dOf(jag)} fill="none" stroke={shade(land, -0.38)} strokeWidth={18} strokeLinejoin="round" />
          <path d={dOf(jag)} fill="none" stroke={INK} strokeWidth={STROKE * 1.2} strokeLinejoin="round" />
        </g>
      </g>
    </g>
  );
  return (
    <g>
      <defs>
        <clipPath id={`rl${uid}`}>{landPaths}</clipPath>
        <clipPath id={`rs${uid}`}><path d={dOf(strip, true)} /></clipPath>
        {front.length ? <clipPath id={`rf${uid}`}><path d={dOf(front, true)} /></clipPath> : null}
      </defs>
      {open > 0 ? whole(true).concat(back > 0 ? whole(false) : []).map((l) => <path key={`w${l.name}`} d={l.d} fill={water} />) : null}
      {open > 0 ? (
        <g clipPath={`url(#rl${uid})`}>
          {/* the land that moved away leaves sea behind */}
          <path d={dOf(regA, true)} fill={water} />
          {back > 0 ? <path d={dOf(regB, true)} fill={water} /> : null}
          <path d={dOf(strip, true)} fill={magma} />
          <path d={dOf(midLine)} fill="none" stroke="#ff6a2a" strokeWidth={Math.max(4, gapW * 0.45)} strokeLinejoin="round" opacity={(0.55 + 0.2 * Math.sin(tt / 3)) * (1 - fl)} />
          <path d={dOf(midLine)} fill="none" stroke="#ffd27a" strokeWidth={Math.max(2, gapW * 0.12)} strokeLinejoin="round" opacity={(0.8 + 0.2 * Math.sin(tt / 2)) * (1 - fl)} />
        </g>
      ) : null}
      {open > 0 && front.length ? (
        <g clipPath={`url(#rs${uid})`}>
          <g clipPath={`url(#rf${uid})`}>
            <path d={dOf(strip, true)} fill={water} />
            {Array.from({ length: Math.ceil((box[3] - box[1]) / 50) }, (_, i) => box[1] + i * 50).map((y, i) => (
              <path key={i} d={rippleD(box[0], box[2], y, tt, i)} fill="none" stroke={foam} strokeWidth={4} strokeLinecap="round" strokeDasharray="60 50" opacity={0.45} />
            ))}
            <path d={dOf(jag.map((p) => add(p, offA)))} fill="none" stroke={foam} strokeWidth={7} strokeDasharray="24 14" strokeDashoffset={-tt * 2} />
            <path d={dOf(jag.map((p) => add(p, offB)))} fill="none" stroke={foam} strokeWidth={7} strokeDasharray="24 14" strokeDashoffset={tt * 2} />
          </g>
          {fl < 1 ? <path d={dOf(front, true)} fill="none" stroke={foam} strokeWidth={12} strokeDasharray="30 14" strokeDashoffset={-tt * 3} /> : null}
        </g>
      ) : null}
      {open > 0 ? (
        <>
          <defs>
            <clipPath id={`ca${uid}`}><path d={dOf(regA, true)} /></clipPath>
            <clipPath id={`cb${uid}`}><path d={dOf(regB, true)} /></clipPath>
          </defs>
          {back > 0 ? copy(offB, "cb", false) : null}
          {copy(offA, "ca", true)}
        </>
      ) : null}
      {crack > 0 && open < 1 ? (
        <g clipPath={`url(#rl${uid})`} opacity={1 - open} data-probe="skip">
          <path d={dOf(jag)} fill="none" stroke="#ff7a2f" strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" opacity={0.35 * span(crack, 0.5, 1)}
            pathLength={1} strokeDasharray={`${crack} 1`} />
          <path d={dOf(jag)} fill="none" stroke="#2a1d17" strokeWidth={6 + 4 * crack} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${crack} 1`} />
          {branches.map((b, i) => {
            const g = span(crack, b.f, b.f + 0.25);
            return g > 0 ? <path key={i} d={dOf(b.pts)} fill="none" stroke="#2a1d17" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${g} 1`} /> : null;
          })}
          {crack < 1 ? (() => { const tip = along(jag, crack).p; return <circle cx={tip[0]} cy={tip[1]} r={10 + 3 * Math.sin(tt)} fill="#ffd27a" opacity={0.9} />; })() : null}
        </g>
      ) : null}
    </g>
  );
};

// ------------------------------------------------------------------ Flood, Enclose, DropOn, RouteBreak

export { Flood, Enclose, DropOn, RouteBreak } from "./momentsMore";
