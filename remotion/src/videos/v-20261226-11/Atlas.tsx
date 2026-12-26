// The map stage of "Which countries were in the EU first?" (v-20261226-11), from our Poland Short's stage (v-20261224-11),
// itself adapted from our long video's stage
// (L-20261211-11) for the vertical frame. Each beat's component draws it with its own light and its own pieces; here: the map of central and eastern Europe. A
// beat's params say what happens on which word: `cams` (the framing, eased between keys on words), `layers` (states at
// a date, rivers and border lines drawing on, pieces lifting off to the neighbour that took them, claims hatched in
// each side's colour, pins, labels, signs, flags, people and things standing on their real spots), `geo` (the
// director's [lon, lat] rings and lines from the script's sources) and `fig` (every year and share, from Python).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Display, Glow, INK, SourceLine, Stage, Tag, View, countText, motion } from "../../flat/kit";
import { Alive, FlowArrow, ImpactRing, Ring, Sign, Stamp } from "../../flat/life";
import { Char } from "../../flat/cast";
import { Graticule, MapLabel, MapPin, WorldMap, useAt, type Fill } from "../../flat/map";
import { Realm, SplitLine } from "../../flat/history";
import { YearSlider } from "../../flat/union";
import { PlantedFlag } from "../../flat/polar";
import {
  COL, MEMBERS, Chest, SeaMarks, Terrain, Coins, LAND, LandClip, NEAR, SEA, Ship, Skyline, Train, col, flagOf, thingOf, useRingPath, type LL,
} from "./props";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;
type Lay = Record<string, Any>;
type M = ReturnType<typeof motion>;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };

/** The frame a layer's word lands (`null` = from the start). */
const when = (m: M, ev: Any, dflt = 0): number => (ev ? m.at(ev, dflt) : 0);
const pk = (m: M, ev: Any, dur = 14): number => (ev ? m.lerp([m.at(ev, 0), m.at(ev, 0) + dur], [0, 1]) : 1);
const outK = (m: M, ev: Any): number => (ev ? 1 - m.lerp([m.at(ev, 1e9), m.at(ev, 1e9) + 10], [0, 1]) : 1);

/** The camera: the first key from the start, each later one eased in over ~0.9 s from its word. */
function camAt(m: M, cams: Lay[], from?: { c: LL; s: number } | null): { c: LL; s: number } {
  if (!cams.length) return { c: [19.4, 52.0], s: 4200 };
  let c: LL = cams[0]!.c, s: number = cams[0]!.s;
  // carried in: the shot opens where the last beat's camera came to rest and glides (eased, ~0.6 s) to this beat's
  // first framing, so a beat change is one continuous move over the same map, never a jump (owner: "smooth move not abrupt")
  if (from && (Math.abs(from.c[0] - c[0]) + Math.abs(from.c[1] - c[1]) > 0.05 || Math.abs(Math.log(from.s / s)) > 0.02)) {
    const e = ease(m.t / 18);
    c = [from.c[0] + (c[0] - from.c[0]) * e, from.c[1] + (c[1] - from.c[1]) * e];
    s = Math.exp(Math.log(from.s) + (Math.log(s) - Math.log(from.s)) * e);
  }
  for (const k of cams.slice(1)) {
    const f = m.at(k.at, 0);
    const e = ease((m.t - f) / (k.dur ?? 27));
    if (e <= 0) continue;
    c = [c[0] + (k.c[0] - c[0]) * e, c[1] + (k.c[1] - c[1]) * e];
    s = Math.exp(Math.log(s) + (Math.log(k.s) - Math.log(s)) * e);
  }
  return { c, s };
}

/** A [lon, lat] line drawn on as `k` goes 0 → 1: ink casing, a coloured core; `rail` adds sleepers. */
const Track: React.FC<{ line: LL[]; k: number; color: string; width?: number; rail?: boolean; glow?: number }> = ({ line, k, color, width = 10, rail, glow = 0 }) => {
  const at = useAt();
  const P = line.map((p) => at(p)).filter(Boolean) as [number, number][];
  if (P.length < 2 || k <= 0) return null;
  const seg = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i]![0], p[1] - P[i]![1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let left = total * clamp01(k);
  const pts: [number, number][] = [P[0]!];
  for (let i = 0; i < seg.length && left > 0; i++) {
    const u = Math.min(1, left / (seg[i]! || 1));
    pts.push([P[i]![0] + (P[i + 1]![0] - P[i]![0]) * u, P[i]![1] + (P[i + 1]![1] - P[i]![1]) * u]);
    left -= seg[i]!;
  }
  const d = "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L");
  const tip = pts[pts.length - 1]!;
  const ties: React.ReactNode[] = [];
  if (rail) {
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1]!, [bx, by] = pts[i]!;
      const L = Math.hypot(bx - ax, by - ay);
      const nx = -(by - ay) / (L || 1), ny = (bx - ax) / (L || 1);
      for (let d0 = (18 - (acc % 18)) % 18; d0 < L; d0 += 18) {
        const x = ax + ((bx - ax) * d0) / L, y = ay + ((by - ay) * d0) / L;
        ties.push(<line key={`${i}-${d0}`} x1={x - nx * 12} y1={y - ny * 12} x2={x + nx * 12} y2={y + ny * 12} stroke="#6b4a2a" strokeWidth={5} />);
      }
      acc += L;
    }
  }
  return (
    <g>
      {glow > 0 ? <path d={d} fill="none" stroke={color} strokeWidth={width * 3.2} strokeLinecap="round" strokeLinejoin="round" opacity={0.35 * glow} /> : null}
      {ties}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      {rail ? <path d={d} fill="none" stroke="#c9b48a" strokeWidth={2} strokeDasharray="10 8" /> : null}
      {k < 1 ? <circle cx={tip[0]} cy={tip[1]} r={width * 0.9} fill="#fff6c8" stroke={INK} strokeWidth={3} /> : null}
    </g>
  );
};

/** Where a point is along a projected line at `k` (0 → 1), and its heading in degrees. */
function along(P: [number, number][], k: number): { x: number; y: number; a: number } | null {
  if (P.length < 2) return null;
  const seg = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i]![0], p[1] - P[i]![1]));
  let left = seg.reduce((a, b) => a + b, 0) * clamp01(k);
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i]! || i === seg.length - 1) {
      const u = clamp01(left / (seg[i]! || 1));
      const [ax, ay] = P[i]!, [bx, by] = P[i + 1]!;
      return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, a: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI };
    }
    left -= seg[i]!;
  }
  return null;
}

/** A disputed strip: both sides' hatches crossing, dashed edge; only on land. */
const Claim: React.FC<{ ring: LL[]; a: string; b: string; k: number; id: string }> = ({ ring, a, b, k, id }) => {
  const rp = useRingPath();
  const d = rp(ring);
  if (k <= 0) return null;
  return (
    <g opacity={clamp01(k)}>
      <defs>
        <pattern id={`ha${id}`} patternUnits="userSpaceOnUse" width={34} height={34} patternTransform="rotate(40)"><rect width={13} height={34} fill={a} /></pattern>
        <pattern id={`hb${id}`} patternUnits="userSpaceOnUse" width={34} height={34} patternTransform="rotate(-40)"><rect width={13} height={34} fill={b} /></pattern>
        <clipPath id={`cr${id}`}><path d={d} /></clipPath>
      </defs>
      <LandClip names={LAND} id={`cl${id}`}>
        <g clipPath={`url(#cr${id})`}>
          <path d={d} fill="#fff7e2" opacity={0.55} />
          <path d={d} fill={`url(#ha${id})`} opacity={0.85} />
          <path d={d} fill={`url(#hb${id})`} opacity={0.85} />
        </g>
        <path d={d} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="18 12" />
      </LandClip>
    </g>
  );
};

/** A column of markers (no people, no weapons) moving from one place to another, a dotted trail behind. */
const March: React.FC<{ from: LL; to: LL; k: number; color: string; t: number }> = ({ from, to, k, color, t }) => {
  const at = useAt();
  const A = at(from), B = at(to);
  if (!A || !B || k <= 0) return null;
  const e = ease(k);
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const head: [number, number] = [A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e];
  return (
    <g>
      <line x1={A[0]} y1={A[1]} x2={head[0]} y2={head[1]} stroke={INK} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => {
        const x = head[0] - Math.cos(ang) * i * 40, y = head[1] - Math.sin(ang) * i * 40;
        return (
          <g key={i} transform={`translate(${x} ${y + Math.sin(t / 4 + i) * 2}) rotate(${(ang * 180) / Math.PI})`} opacity={clamp01(k * 4 - i * 0.5)}>
            <path d="M-16,-16 L16,0 L-16,16 L-6,0 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

const Shield: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * k})`} opacity={clamp01(k * 2)}>
    <path d="M0,-70 L56,-50 Q56,20 0,64 Q-56,20 -56,-50 Z" fill="#3a6fb0" stroke={INK} strokeWidth={6} />
    <path d="M0,-50 L36,-36 Q36,14 0,44 Q-36,14 -36,-36 Z" fill="#f4ecd8" />
    <path d="M-16,-2 L-4,12 L20,-18" stroke="#2f8a55" strokeWidth={10} fill="none" strokeLinecap="round" />
  </g>
);

const Clock: React.FC<{ x: number; y: number; k: number; spin: number }> = ({ x, y, k, spin }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r={70} fill="#fbf3dc" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-56} x2={0} y2={-46} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-34} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${spin * 360})`} />
    <line x1={0} y1={0} x2={0} y2={-52} stroke="#c0392b" strokeWidth={5} strokeLinecap="round" transform={`rotate(${spin * 360 * 9})`} />
    <circle r={7} fill={INK} />
  </g>
);

/** A coloured pill pinned to the map. */
const Pill: React.FC<{ x: number; y: number; text: string; color: string; k: number }> = ({ x, y, text, color, k }) => {
  if (k <= 0) return null;
  const w = text.length * 32 + 70;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={clamp01(k * 2)}>
      <rect x={-w / 2 + 5} y={-36} width={w} height={78} rx={39} fill={INK} opacity={0.3} />
      <rect x={-w / 2} y={-42} width={w} height={78} rx={39} fill={color} stroke={INK} strokeWidth={5} />
      <text x={0} y={-3} fontFamily="Poppins" fontWeight={800} fontSize={52} textAnchor="middle" dominantBaseline="central" fill="#ffffff" stroke={INK} strokeWidth={6} paintOrder="stroke">{text}</text>
    </g>
  );
};

/** A layer at [lon, lat]: draws `draw(x, y)` where the place sits on the current map. */
export const On: React.FC<{ ll: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ ll, draw }) => {
  const xy = useAt()(ll);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** Projected points of a line, for a mover. */
const Mover: React.FC<{ line: LL[]; k: number; draw: (x: number, y: number, a: number) => React.ReactNode }> = ({ line, k, draw }) => {
  const at = useAt();
  const P = line.map((p) => at(p)).filter(Boolean) as [number, number][];
  const q = along(P, k);
  return q && k > 0 ? <>{draw(q.x, q.y, q.a)}</> : null;
};

function realmLayer(l: Lay, i: number, m: M, geo: Record<string, LL[]>): React.ReactNode {
  // a drain (`out`) runs over ~0.6 s, `outDelay` frames after its word, so members can leave one after another
  const drain = l.out ? 1 - ease(m.lerp([m.at(l.out, 1e9) + (l.outDelay ?? 0), m.at(l.out, 1e9) + (l.outDelay ?? 0) + 18], [0, 1])) : 1;
  const k = pk(m, l.at, l.dur ?? 18) * drain;
  const lt = l.lift ? ease(m.lerp([m.at(l.lift.at, 1e9), m.at(l.lift.at, 1e9) + (l.lift.dur ?? 14)], [0, 1])) - (l.lift.down ? m.lerp([m.at(l.lift.down, 1e9), m.at(l.lift.down, 1e9) + 14], [0, 1]) : 0) : 0;
  const shift: [number, number] = l.lift ? [(l.lift.dx ?? 0) * lt, (l.lift.dy ?? 0) * lt] : [0, 0];
  const add = (l.add ?? []).map((r: string) => geo[r]).filter(Boolean) as LL[][];
  const cut = [...(l.cut ?? []), ...(l.outside ?? [])].map((r: string) => geo[r]).filter(Boolean) as LL[][];
  // a face on the realm (flat/faces.tsx), its mood switching on words: `moods: [{at, mood}]` (the last one reached wins)
  let mood: Any = l.face;
  for (const md of (l.moods ?? []) as Lay[]) if (!md.at || m.t >= m.at(md.at, 1e9)) mood = md.mood;
  const moodHit = ((l.moods ?? []) as Lay[]).filter((md) => md.at && m.t >= m.at(md.at, 1e9)).map((md) => m.at(md.at, 0)).pop();
  const body = (fill: string, kk: number, opacity: number, withLabel: boolean) => (
    <Realm names={l.names ?? []} add={add} cut={cut} fill={fill} k={kk} from={l.from} shift={shift} lift={lt} pattern={l.pattern} detail="110m"
      face={withLabel ? mood : undefined} faceAt={l.faceAt} faceSize={l.faceSize}
      label={withLabel ? l.label : undefined} labelAt={l.labelAt} labelSize={l.labelSize ?? 56} opacity={opacity}
      hit={moodHit ?? (l.hit ? m.at(l.hit, 0) : l.at ? m.at(l.at, 0) : undefined)} />
  );
  const rc = l.recolor ? m.lerp([m.at(l.recolor.at, 1e9), m.at(l.recolor.at, 1e9) + 12], [0, 1]) : 0;
  // a realm that joins on a word lands with a flash: it paints in gold, then cools to its own colour (~0.8 s), and a
  // country that drains goes grey before it is gone, so both read with the sound off
  const f0 = l.at ? m.at(l.at, 1e9) + (l.dur ?? 18) * 0.6 : 1e9;
  const flash = l.at && !l.noFlash ? clamp01(m.lerp([f0 - 8, f0], [0, 1])) * (1 - ease(m.lerp([f0 + 4, f0 + 28], [0, 1]))) : 0;
  const grey = l.out ? clamp01(1 - drain) * drain * 4 : 0;
  const inner = (
    <g>
      {body(col(l.fill), k, (l.opacity ?? 0.72) * (1 - rc), !rc)}
      {rc > 0 ? body(col(l.recolor.fill), 1, (l.opacity ?? 0.72) * rc, true) : null}
      {flash > 0.01 ? body("#ffd84a", 1, 0.85 * flash, false) : null}
      {grey > 0.01 ? body("#8d8a84", 1, 0.8 * Math.min(1, grey), false) : null}
    </g>
  );
  return <g key={i}>{inner}</g>;
}

/** The land every historical region is clipped to: one clip for all of them, so a frame draws it once. */
const CLIP = MEMBERS;

/** Western Russia as a plain inland box (every historical ring that reaches into Russia stays inland, east of the
 * Baltic): far cheaper to clip with than the whole 50m outline of Russia, which made frames time out. */
const RUSSIA_WEST: LL[] = [[-80, 58], [-10, 58], [-10, 84], [-80, 84]]; // Greenland's box (its 110m outline is cheap but kept whole)

export type Look = { sea: string; tint: string; tintO: number };

/** Britain's empty home spot once the island has drifted off: a dark, water-filled hole in the map with a slow ripple,
 * so "torn off" reads with the sound off (the hook's frame 0, and the exit and loop beats that land on it). */
export const Hole: React.FC<{ k: number; t: number }> = ({ k, t }) => (k > 0 ? (
  <g opacity={k}>
    <Realm names={["United Kingdom"]} fill="#2f5566" k={1} opacity={0.62} detail="110m" />
    <Realm names={["United Kingdom"]} fill="#4f93a8" k={1} opacity={0.18 + 0.1 * Math.sin(t / 10)} detail="110m" pattern="hatch" />
  </g>
) : null);

/** One beat on the map in a chapter's own look (its sea and the light over the paper). */
export const EraScene: React.FC<{ p: SceneProps; look?: Look; bar?: React.ReactNode; extra?: React.ReactNode; below?: React.ReactNode }> = ({ p, look, bar, extra, below }) => {
  const m = motion(p);
  const P = p.beat.params as Lay;
  const fig = (P.fig ?? {}) as Record<string, string>;
  const geo = (P.geo ?? {}) as Record<string, LL[]>;
  const layers = (P.layers ?? []) as Lay[];
  const W = p.tl.width, H = p.tl.height;
  // the previous beat's last framing (its final camera key), when it is on this stage too
  const bi = p.tl.beats.findIndex((b) => b.id === p.beat.id);
  const prevCams = bi > 0 ? (((p.tl.beats[bi - 1]!.params ?? {}) as Lay).cams as Lay[] | undefined) : undefined;
  const last = prevCams && prevCams.length ? prevCams[prevCams.length - 1]! : null;
  const cam = camAt(m, (P.cams ?? []) as Lay[], last ? { c: last.c as LL, s: last.s as number } : null);

  // whole countries recoloured with their flags (WorldMap colours); everything else draws over the map
  const colors: Record<string, Fill> = {};
  for (const l of layers) {
    if (l.t === "realm" && l.flag && !(l.add ?? []).length) {
      for (const n of l.names ?? []) colors[n] = { fill: col(l.fill), flag: flagOf(n), k: pk(m, l.at, 16) * (l.opacity ?? 1),
        ...(l.trace !== undefined ? { trace: l.trace ? m.lerp([m.at(l.trace, 0), m.at(l.trace, 0) + 20], [0, 1]) : 1, traceColor: col(l.traceColor ?? "gold") } : {}) };
    }
  }
  const screen: React.ReactNode[] = [];
  const onMap: React.ReactNode[] = [];
  const under: React.ReactNode[] = [];
  layers.forEach((l, i) => {
    const k = pk(m, l.at, l.dur ?? 16);
    const o = outK(m, l.out);
    const hitF = l.at ? m.at(l.at, 0) : undefined;
    switch (l.t) {
      case "realm":
        if (!(l.flag && !(l.add ?? []).length)) under.push(realmLayer(l, i, m, geo));
        break;
      case "pulse": {
        const f = m.at(l.at, 1e9);
        const a = 0.55 * Math.max(0, Math.sin(Math.PI * clamp01((m.t - f) / 24))) + 0.3 * m.lerp([f, f + 24], [0, 1]);
        under.push(<g key={i}>
          <Realm add={[geo[l.ring]!]} cut={(l.cut ?? []).map((r: string) => geo[r]).filter(Boolean)} fill={col(l.color)} k={a > 0 ? 1 : 0} opacity={a} />
        </g>);
        break;
      }
      case "line": case "river":
        if (geo[l.line]) onMap.push(<g key={i} opacity={o}><Track line={geo[l.line]!} k={l.at ? m.lerp([m.at(l.at, 0), m.at(l.at, 0) + (l.dur ?? 30)], [0, 1]) : 1}
          color={col(l.color, "#4fb3e8")} width={l.width ?? 10} rail={!!l.rail} /></g>);
        break;
      case "glowline":
        if (geo[l.line]) onMap.push(<g key={i} opacity={k * o}><Track line={geo[l.line]!} k={1} color={col(l.color)} width={14} glow={0.6 + 0.4 * Math.sin(m.t / 6)} /></g>);
        break;
      case "crack":
        if (geo[l.line]) onMap.push(<SplitLine key={i} via={geo[l.line]!} k={m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 20], [0, 1])} hit={hitF} />);
        break;
      case "claim":
        under.push(<g key={i} opacity={o}><Claim ring={geo[l.ring]!} a={col(l.a)} b={col(l.b)} k={k} id={`${i}`} /></g>);
        break;
      case "label":
        if (l.text) onMap.push(<MapLabel key={i} at={l.ll} text={l.text} size={l.size ?? 50} fill={col(l.fill, "#ffffff")} k={l.at ? m.pop(m.at(l.at, 0)) * o : o} hit={hitF} dy={l.dy ?? 0} />);
        break;
      case "pin":
        onMap.push(<MapPin key={i} at={l.ll} k={l.at ? m.pop(m.at(l.at, 0)) * o : o} color={col(l.color, "#e8453c")} hit={hitF} />);
        break;
      case "statelabel":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => {
          const fs = l.size ?? (l.small ? 38 : 46);
          const w = l.text.length * fs * 0.68 + 40;
          return <Tag x={x - w / 2} y={y - fs * 0.8} w={w} h={fs * 1.6} text={l.text} size={fs} bg={l.color ? col(l.color) : "#ffc43d"} fg={l.color ? "#ffffff" : INK}
            k={l.at ? m.pop(m.at(l.at, 0)) : 1} hit={hitF} rot={-3} />;
        }} />);
        break;
      case "sign": {
        const text = l.fig ? fig[l.fig] ?? "" : l.text ?? "";
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => <Sign x={x} y={y} text={text} w={l.w ?? Math.max(220, text.length * 34 + 60)} size={l.fig ? 64 : 40} pole={150}
          k={l.at ? m.pop(m.at(l.at, 0)) : 1} hit={hitF} out={l.out ? m.at(l.out, 0) : undefined} seed={`sg${i}`} />} />);
        break;
      }
      case "thing": {
        const T = thingOf(l.kind);
        if (T) onMap.push(<On key={i} ll={l.ll} draw={(x, y) => (
          <Alive x={x} y={y} k={l.at ? m.pop(m.at(l.at, 0)) : 1} hit={hitF} seed={`th${i}`} idle={0.6}>
            <T x={x} y={y} s={l.s ?? 1} t={m.t} />
          </Alive>
        )} />);
        break;
      }
      case "char":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => (
          <Alive x={x} y={y} k={l.at ? m.pop(m.at(l.at, 0)) : 1} hit={hitF} seed={`ch${i}`}>
            <Char x={x} y={y + m.wave(70, 2, i)} s={l.s ?? 90} who={l.who} photo={l.photo} face={l.face ?? "neutral"} outfit={l.outfit} top={l.top ? col(l.top) : undefined}
              armR={l.armR ? [l.armR[0] * m.lerp([hitF ?? 0, (hitF ?? 0) + 12], [0.3, 1]), l.armR[1]] : undefined} />
          </Alive>
        )} />);
        break;
      case "arrow":
        onMap.push(<On key={i} ll={l.from} draw={(x0, y0) => <On ll={l.to} draw={(x1, y1) => (
          <FlowArrow from={[x0, y0]} to={[x1, y1]} k={m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 18], [0, 1]) * o} width={l.width ?? 40} color={col(l.color, "#ffd84a")} hit={hitF} seed={`ar${i}`} />
        )} />} />);
        break;
      case "stamp":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => <Stamp x={x} y={y} text={l.text} size={l.size ?? 52} color={col(l.color, "#d8323c")} k={m.t >= m.at(l.at, 0) ? 1 : 0} enter={m.at(l.at, 0)} />} />);
        break;
      case "glow":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => <Glow x={x} y={y} r={l.r ?? 200} color="#ffd84a" o={0.55 * k * (0.8 + 0.2 * Math.sin(m.t / 8))} />} />);
        break;
      case "ring":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => <Ring x={x} y={y} r={l.r ?? 90} k={m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 16], [0, 1])} hit={hitF} seed={`rg${i}`} />} />);
        break;
      case "flagpole": {
        const kk = (l.at ? m.pop(m.at(l.at, 0)) : 1) * (l.out ? 1 - m.lerp([m.at(l.out, 1e9), m.at(l.out, 1e9) + 10], [0, 1]) : 1);
        onMap.push(<PlantedFlag key={i} at={l.ll} name={l.name} k={kk} s={1.25} t={m.t} />);
        break;
      }
      case "qmark":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => (
          <Alive x={x} y={y} k={(l.at ? m.pop(m.at(l.at, 0)) : 1) * o} hit={l.hit ? m.at(l.hit, 0) : hitF} seed={`q${i}`}>
            <text x={x} y={y + m.wave(30, 8)} fontFamily="Poppins" fontWeight={900} fontSize={l.size ?? 150} textAnchor="middle" fill="#ffd84a" stroke={INK} strokeWidth={14} paintOrder="stroke">?</text>
          </Alive>
        )} />);
        break;
      case "clock":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => <Clock x={x} y={y} k={m.pop(m.at(l.at, 0)) * o} spin={(l.back ? -1 : 1) * m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 60], [0, 1])} />} />);
        break;
      case "shield":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => <Shield x={x} y={y} k={m.pop(m.at(l.at, 0))} />} />);
        break;
      case "coins":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => (l.at === "money"
          ? <Chest x={x} y={y} s={1} open={m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 12], [0, 1])} />
          : <Coins x={x} y={y} s={1} k={m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 24], [0, 1])} />)} />);
        break;
      case "skyline":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => <Skyline x={x} y={y} s={1} k={m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 24], [0, 1])} />} />);
        break;
      case "train":
        if (geo[l.line]) onMap.push(<Mover key={i} line={geo[l.line]!} k={m.lerp([m.at(l.at, 0), m.at(l.at, 0) + (l.dur ?? 50)], [0, 1])}
          draw={(x, y, a) => <Train x={x} y={y - 6} a={a > 90 || a < -90 ? a + 180 : a} s={0.8} t={m.t} />} />);
        break;
      case "route":
        if (geo[l.line]) {
          const rk = m.lerp([m.at(l.at, 0), m.at(l.at, 0) + (l.dur ?? 40)], [0, 1]);
          onMap.push(<g key={i}><Track line={geo[l.line]!} k={rk} color={col(l.color, "#fff3c4")} width={8} />
            <Mover line={geo[l.line]!} k={rk} draw={(x, y) => {
              const T = thingOf(l.mover === "rider" ? "wagon" : l.mover);
              return l.mover === "rider"
                ? <Char x={x} y={y} s={60} face="neutral" outfit="shirt" armR={[40, 20]} />
                : T ? <T x={x} y={y} s={0.7} t={m.t} /> : null;
            }} /></g>);
        }
        break;
      case "march":
        onMap.push(<March key={i} from={l.from} to={l.to} k={m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 40], [0, 1])} color={col(l.color)} t={m.t} />);
        break;
      case "ship":
        onMap.push(<On key={i} ll={l.from} draw={(x0, y0) => <On ll={l.to} draw={(x1, y1) => {
          const e = ease(m.lerp([m.at(l.at, 0), m.at(l.at, 0) + 45], [0, 1]));
          return m.t >= m.at(l.at, 0) ? <Ship x={x0 + (x1 - x0) * e} y={y0 + (y1 - y0) * e} s={0.9} t={m.t} /> : null;
        }} />} />);
        break;
      case "clash":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => {
          const f = m.at(l.at, 1e9);
          const q = (m.t - f) / 24;
          return <g>
            <ImpactRing x={x} y={y} r={90} p={clamp01(q)} color="#ff5a4a" width={10} />
            <ImpactRing x={x} y={y} r={60} p={clamp01(q - 0.3)} color="#ffd84a" width={8} />
            {m.t >= f ? <Ring x={x} y={y} r={70} k={1} color="#ff5a4a" hit={f} seed={`cl${i}`} /> : null}
          </g>;
        }} />);
        break;
      case "slider":
        screen.push(<YearSlider key={i} x={l.x ?? 1260} y={l.y ?? 330} w={l.w ?? 520} k={1}
          stops={(l.stops as Lay[]).map((s) => ({ at: s.at ? m.at(s.at, 0) : 0, year: fig[s.fig] ?? "" }))} />);
        break;
      case "board": {
        const f = m.at(l.at, 0);
        screen.push(<Display key={i} x={l.xy[0] - 220} y={l.xy[1] - 110} w={440} h={220} label={l.label} value={countText(fig[l.fig] ?? "", m.lerp([f, f + 24], [0, 1]))}
          color="#ffd84a" k={m.pop(f)} hit={f + 24} />);
        break;
      }
      case "plaque":
        screen.push(<Sign key={i} x={l.xy[0]} y={l.xy[1] + 150} text={l.text} w={l.text.length * 30 + 80} size={46} pole={150} color={col(l.color)} fg="#ffffff"
          k={m.pop(m.at(l.at, 0))} hit={m.at(l.at, 0)} seed={`pq${i}`} />);
        break;
      case "note": {
        // a tag fixed to the frame (not the map), under the year slider: it stays put while the camera moves
        // `shake` (a word): the sign rattles, still blank; `drop` (a word): a big gold ? falls onto its end and bounces
        const fs = 44, w = l.text.length * fs * 0.66 + 44, ny = l.y ?? 560;
        const sh = l.shake ? m.at(l.shake, 1e9) : 1e9;
        const wob = m.t >= sh ? Math.sin((m.t - sh) / 1.8) * 7 * Math.exp(-(m.t - sh) / 12) : 0;
        const dq = l.drop ? m.at(l.drop, 1e9) - 5 : 1e9;
        const qk = m.t >= dq ? m.pop(dq, 9, 160) : 0;
        const qx = (W + w) / 2 + 30, qy = ny + fs * 1.5 + 6 - (1 - qk) * 320;
        screen.push(<g key={i} transform={`rotate(${wob} ${W / 2} ${ny + fs * 0.75})`} opacity={o}>
          <Tag x={(W - w) / 2} y={ny} w={w} h={fs * 1.5} text={l.text} size={fs} bg={col(l.color, "#3a5a7a")} fg="#ffffff" k={l.at ? m.pop(m.at(l.at, 0)) : 1} rot={-2} />
          {qk > 0 ? <text x={qx} y={qy} fontFamily="Poppins" fontWeight={900} fontSize={150} textAnchor="middle" fill="#ffd84a" stroke={INK} strokeWidth={12} paintOrder="stroke"
            transform={`rotate(${12 * (1 - qk) + Math.sin(m.t / 9) * 4} ${qx} ${qy - 50})`} opacity={Math.min(1, qk * 3)}>?</text> : null}
        </g>);
        break;
      }
      case "pill":
        onMap.push(<On key={i} ll={l.ll} draw={(x, y) => <Pill x={x} y={y} text={l.text} color={col(l.color)} k={m.pop(m.at(l.at, 0))} />} />);
        break;
      default:
        break;
    }
  });

  return (
    <Stage p={p} bg={look?.sea ?? SEA} vignette={0.3}>
      <View zoom={1.01 + m.wave(140, 0.006)}>
        <WorldMap w={W} h={H} kind="flat" center={cam.c} scale={cam.s} look="vintage" political={0.3} sea={look?.sea ?? SEA} only={NEAR} detail="110m" colors={colors}>
          <SeaMarks t={m.t} />
          <Graticule step={5} k={1} color="#f4e9cf" width={2} />
          <LandClip names={CLIP} rings={[RUSSIA_WEST]} id="landclip">{under}</LandClip>
          {below}
          <Terrain scale={cam.s} />
          {onMap}
          {extra}
        </WorldMap>
      </View>

      {look ? <rect x={0} y={0} width={W} height={H} fill={look.tint} opacity={look.tintO} style={{ mixBlendMode: "multiply" }} data-probe="skip" /> : null}
      {screen}
      {bar}
      <SourceLine p={p} />
    </Stage>
  );
};
const Era: React.FC<SceneProps> = (p) => <EraScene p={p} />;
export default Era;
void COL;
