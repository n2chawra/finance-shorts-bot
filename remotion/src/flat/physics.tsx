/**
 * Map experiments on the flat kit (geography channel, `map_experiment` format, 2026-12-08): "Can countries roll down
 * a hill?", "Are capitals perfectly balanced?". Python simulates (renderer/physics/sim.py: each country a rigid cut-out
 * of its Natural Earth outline, a fixed-step solver, seeded) and hands the kit a track in the beat's params
 * (`"sim": "@roll.track"`): every country's outline as the sim used it and its pose on every frame, plus `simAt`, the
 * story frame the experiment starts on (renderer/physics/sim.py `clock`). This file only draws it.
 *
 *   simOf(p)                 the track and the experiment's frame now (`f`, fractional), or null
 *   poseAt(body, f)          a rolling country's [x, y, angle] in sim units (y up), between samples
 *   followCam(track, f)      where a camera looking at the leader stands (sim units), eased behind it
 *   <Hill>                   the hill: sky, far hills, the slope and the flat ground in grass, a start gate, tufts
 *   <FinishLine>             a chequered banner on two posts at the bottom of the hill; flashes as a country crosses
 *   <Cutout>                 a country's cut-out at its pose: shadow, fill, ink edge, its flag clipped inside, a name tag
 *   <RollRace>               every body of the track on the hill (the focus ones solid, the others as ghosts)
 *   <Leaderboard>            a scoreboard on a post: rows reorder live by who is ahead; each row's figure (from
 *                            `params.fig`, Python's string) counts up as its country travels
 *   <StopTag>                a tag that stamps onto a country when it stops short of the bottom
 *   <PinPlate>               a country as a plate on a pin at its capital, seen from above at an angle: it tips toward
 *                            its centre of mass to the tilt the sim gives; the pin, the plate's edge, its shadow
 *   <TipArrow>               an arrow on the floor in the direction a plate tips
 *
 * Coordinates: the sim's units (1 = one country cut to the equal size) mapped to frame pixels by a `Lens`
 * (`rollLens`: px per unit and where the camera looks). Nothing here computes a result: distances, ranks, directions
 * and verdicts come from `params.fig` (Python's figures); the kit only interpolates poses and counts a figure up.
 */
import React, { useId } from "react";
import type { SceneProps } from "../scenes/kit";
import { FlagArt, hasFlag } from "./flags";
import { INK, STROKE, Tag, Txt, countText, life, rng, shade, useClock, useFrameSize } from "./kit";
import { ImpactRing } from "./life";

// ------------------------------------------------------------------ the track

export type SimBody = {
  name: string; label: string; slug: string; place: number;
  /** outer rings in sim units round the body's centre of mass (roll) or its pin (balance), y up */
  shape: number[][][];
  /** roll: x, y, angle for every frame, flattened */
  poses?: number[]; bottom?: boolean; stop?: number | null;
  /** balance: the tilt (radians) every frame, the direction it tips (radians, east 0, north π/2), its centre of mass */
  tilt?: number[]; tiltMax?: number; dir?: number; com?: [number, number]; tips?: boolean; settle?: number | null;
};
export type SimTrack = {
  kind: "physics"; experiment: "roll" | "balance"; name: string; fps: number; frames: number;
  unit?: string; ground?: number[][]; bottom?: number; slope?: number; hill?: number;
  pinHeight?: number; cap?: number;
  bodies: SimBody[];
};

/** The beat's simulation (`params.sim`) and the experiment's frame now: `f` < 0 before it starts. */
export function simOf(p: SceneProps): { track: SimTrack; f: number; started: boolean } | null {
  const sim = p.beat.params.sim as SimTrack | undefined;
  if (!sim || sim.kind !== "physics" || !Array.isArray(sim.bodies)) return null;
  const at = typeof p.beat.params.simAt === "number" ? (p.beat.params.simAt as number) : 0;
  const raw = p.frame - at;
  return { track: sim, f: Math.max(0, Math.min(sim.frames - 1, raw)), started: raw >= 0 };
}

export const bodyOf = (track: SimTrack, name: string): SimBody | undefined =>
  track.bodies.find((b) => b.name === name || b.label === name || b.slug === name);

/** A rolling body's pose at frame `f` (fractional: eased between the sampled frames). */
export function poseAt(b: SimBody, f: number): [number, number, number] {
  const P = b.poses ?? [];
  const n = P.length / 3;
  if (!n) return [0, 0, 0];
  const i = Math.max(0, Math.min(n - 1, Math.floor(f)));
  const j = Math.min(n - 1, i + 1);
  const k = Math.max(0, Math.min(1, f - i));
  return [P[i * 3]! + (P[j * 3]! - P[i * 3]!) * k, P[i * 3 + 1]! + (P[j * 3 + 1]! - P[i * 3 + 1]!) * k, P[i * 3 + 2]! + (P[j * 3 + 2]! - P[i * 3 + 2]!) * k];
}

/** A plate's tilt at frame `f`. */
export function tiltAt(b: SimBody, f: number): number {
  const T = b.tilt ?? [];
  if (!T.length) return 0;
  const i = Math.max(0, Math.min(T.length - 1, Math.floor(f)));
  const j = Math.min(T.length - 1, i + 1);
  return T[i]! + (T[j]! - T[i]!) * Math.max(0, Math.min(1, f - i));
}

/** The frame a body's centre crosses the bottom of the hill (Infinity if it never does). */
export function crossFrame(track: SimTrack, b: SimBody): number {
  const P = b.poses ?? [], B = track.bottom ?? Infinity;
  for (let i = 0; i < P.length / 3; i++) if (P[i * 3]! > B) return i;
  return Infinity;
}

/** How far along its own run a body is at `f`, 0..1 (for counting its figure up as it goes). */
export function progressAt(b: SimBody, f: number): number {
  const P = b.poses ?? [];
  const n = P.length / 3;
  if (n < 2) return 1;
  const x0 = P[0]!, x1 = P[(n - 1) * 3]!;
  if (Math.abs(x1 - x0) < 1e-6) return f > 0 ? 1 : 0;
  let best = 0;
  const upto = Math.max(0, Math.min(n - 1, Math.floor(f)));
  for (let i = 0; i <= upto; i++) best = Math.max(best, (P[i * 3]! - x0) / (x1 - x0));
  return Math.max(0, Math.min(1, best));
}

// ------------------------------------------------------------------ the lens: sim units to frame pixels

export type Lens = { s: number; X: (x: number) => number; Y: (y: number) => number };

/** Sim units to pixels: `s` px per unit, the point [cx, cy] (sim units) at frame pixel [px, py]. */
export function rollLens(s: number, cx: number, cy: number, px: number, py: number): Lens {
  return { s, X: (x) => px + (x - cx) * s, Y: (y) => py - (y - cy) * s };
}

/** Where a camera following the race looks, [x, y] in sim units: the leader among `names` (all by default),
 * eased over the last `lag` frames so it trails smoothly; never left of `minX` or right of `maxX`. */
export function followCam(track: SimTrack, f: number, o: { names?: string[]; lag?: number; minX?: number; maxX?: number; lift?: number } = {}): [number, number] {
  const bodies = o.names ? track.bodies.filter((b) => o.names!.some((n) => n === b.name || n === b.label || n === b.slug)) : track.bodies;
  const lag = o.lag ?? 14;
  let sx = 0, sy = 0, wsum = 0;
  for (let i = 0; i <= lag; i += 2) {
    const ff = Math.max(0, f - i);
    let lead: [number, number, number] | null = null;
    for (const b of bodies) {
      const q = poseAt(b, ff);
      if (!lead || q[0] > lead[0]) lead = q;
    }
    if (!lead) continue;
    const w = 1 - i / (lag + 1);
    sx += lead[0] * w; sy += groundY(track, lead[0]) * w; wsum += w;
  }
  const x = wsum ? sx / wsum : 0;
  return [Math.max(o.minX ?? -Infinity, Math.min(o.maxX ?? Infinity, x)), (wsum ? sy / wsum : 0) + (o.lift ?? 0.8)];
}

/** The ground's height at x (sim units). */
export function groundY(track: SimTrack, x: number): number {
  const g = track.ground ?? [[-50, 0], [50, 0]];
  for (let i = 0; i < g.length - 1; i++) {
    const [ax, ay] = g[i]!, [bx, by] = g[i + 1]!;
    if (x >= ax! && x <= bx!) return ay! + ((by! - ay!) * (x - ax!)) / (bx! - ax! || 1);
  }
  return x < g[0]![0]! ? g[0]![1]! : g[g.length - 1]![1]!;
}

// ------------------------------------------------------------------ the hill

/** The hill seen side on, filling the frame below the ground line: sky gradient, a sun glow, far hills that move at
 * `depth` of the camera's pan, the slope and the flat in grass with a soil band, tufts along the edge, the start gate. */
export const Hill: React.FC<{ track: SimTrack; lens: Lens; sky?: [string, string]; grass?: string; soil?: string; t?: number; gate?: boolean }> = ({
  track, lens, sky = ["#7cc4ef", "#d7f0ff"], grass = "#6cc24a", soil = "#8a5a35", t = 0, gate = true,
}) => {
  const { w, h } = useFrameSize();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = track.ground ?? [];
  const pts = g.map(([x, y]) => [lens.X(x!), lens.Y(y!)] as [number, number]);
  // the ground's top edge clipped to a little past the frame, then down to the bottom
  const left = -w, right = 2 * w;
  const edge: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i]!, [bx, by] = pts[i + 1]!;
    const x0 = Math.max(ax, left), x1 = Math.min(bx, right);
    if (x1 <= x0) continue;
    const at = (x: number) => ay + ((by - ay) * (x - ax)) / (bx - ax || 1);
    if (!edge.length) edge.push([x0, at(x0)]);
    edge.push([x1, at(x1)]);
  }
  const top = edge.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const land = edge.length ? `M${edge[0]![0]},${h + 40} L${top.replace(/ /g, " L")} L${edge[edge.length - 1]![0]},${h + 40} Z` : "";
  const soilD = edge.length ? `M${edge[0]![0]},${h + 40} L${edge.map(([x, y]) => `${x.toFixed(1)},${(y + 38).toFixed(1)}`).join(" L")} L${edge[edge.length - 1]![0]},${h + 40} Z` : "";
  // far hills: a parallax layer at a third of the camera's pan
  const par = lens.X(0) * 0.3;
  const far = Array.from({ length: 7 }, (_, i) => {
    const cx = ((i * 420 + par) % (w + 600)) - 300;
    return <ellipse key={i} cx={cx} cy={h * 0.5 + (i % 2) * 40} rx={360 + (i % 3) * 80} ry={150 + (i % 2) * 50} fill={shade(grass, 0.35)} opacity={0.55} />;
  });
  // tufts along the ground edge, fixed to the ground (seeded)
  const r = rng(`hill-${track.name}`);
  const tufts: React.ReactNode[] = [];
  for (let x = -3; x < (track.bottom ?? 6) + 14; x += 0.45 + r() * 0.5) {
    const X = lens.X(x), Y = lens.Y(groundY(track, x));
    if (X < -40 || X > w + 40) continue;
    const s = 10 + r() * 10, sway = Math.sin(t / 18 + x * 3) * 3;
    tufts.push(<path key={x} d={`M${X - s},${Y + 2} Q${X - s * 0.4 + sway},${Y - s * 1.6} ${X},${Y + 2} Q${X + s * 0.5 + sway},${Y - s * 1.9} ${X + s},${Y + 2}`} fill={shade(grass, -0.18)} />);
  }
  const top0 = g[1] ?? [0, 0];
  const GX = lens.X(top0[0]!), GY = lens.Y(top0[1]!);
  return (
    <g>
      <defs>
        <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient>
        <radialGradient id={`sun${uid}`}><stop offset="0" stopColor="#fff6c8" stopOpacity={0.95} /><stop offset="1" stopColor="#fff6c8" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-w} y={-h} width={3 * w} height={3 * h} fill={`url(#sky${uid})`} />
      <circle cx={w * 0.78} cy={h * 0.16} r={260} fill={`url(#sun${uid})`} />
      {far}
      <path d={land} fill={grass} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <path d={soilD} fill={soil} />
      <path d={soilD} fill="none" stroke={shade(soil, -0.3)} strokeWidth={3} strokeDasharray="4 22" />
      {tufts}
      {gate ? (
        <g>
          <rect x={GX - 14} y={GY - 210} width={20} height={210} fill="#e8e1d0" stroke={INK} strokeWidth={STROKE * 0.7} />
          <rect x={GX - 24} y={GY - 228} width={40} height={24} rx={6} fill="#d9483b" stroke={INK} strokeWidth={STROKE * 0.7} />
        </g>
      ) : null}
    </g>
  );
};

/** A chequered finish banner on two posts at the bottom of the hill (`x` in sim units, the track's bottom by default);
 * `label` written on it (a word, never a figure); `flash` (0..1) rings it as a country crosses. */
export const FinishLine: React.FC<{ track: SimTrack; lens: Lens; x?: number; label?: string; k?: number; flash?: number }> = ({ track, lens, x, label = "FINISH", k = 1, flash = 0 }) => {
  const { t, fps } = useClock();
  if (k <= 0) return null;
  const bx = x ?? track.bottom ?? 0;
  const X = lens.X(bx), Y = lens.Y(groundY(track, bx));
  const H = 330, W = 300;
  const L = life(t, fps, { k, idle: 0.3, seed: "finish" });
  const sq = 22, cols = Math.floor(W / sq);
  const cells: React.ReactNode[] = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < 2; j++) {
    const wave = Math.sin(t / 9 + i * 0.6) * 4;
    cells.push(<rect key={`${i}-${j}`} x={X - W / 2 + i * sq} y={Y - H + j * sq + wave} width={sq + 0.5} height={sq + 0.5} fill={(i + j) % 2 ? INK : "#ffffff"} />);
  }
  return (
    <g transform={`translate(${X} ${Y}) scale(${L.pop}) translate(${-X} ${-Y})`}>
      <rect x={X - W / 2 - 12} y={Y - H - 10} width={16} height={H + 10} fill="#efe6d4" stroke={INK} strokeWidth={STROKE * 0.7} />
      <rect x={X + W / 2 - 4} y={Y - H - 10} width={16} height={H + 10} fill="#efe6d4" stroke={INK} strokeWidth={STROKE * 0.7} />
      <rect x={X - W / 2} y={Y - H - 4} width={cols * sq} height={2 * sq + 8} fill="none" stroke={INK} strokeWidth={STROKE * 0.6} />
      {cells}
      <Txt x={X} y={Y - H + 2 * sq + 44} size={48} fill="#ffffff" stroke={INK}>{label}</Txt>
      {flash > 0 ? <ImpactRing x={X} y={Y - H / 2} r={260} p={1 - flash} color="#ffd84a" /> : null}
      <line x1={X} y1={Y - H + 2 * sq + 80} x2={X} y2={Y} stroke="#ffffff" strokeWidth={5} strokeDasharray="14 12" opacity={0.85} />
    </g>
  );
};

// ------------------------------------------------------------------ a country cut-out

const ringPath = (rings: number[][][], s: number): string =>
  rings.map((r) => "M" + r.map(([x, y]) => `${(x! * s).toFixed(1)},${(-y! * s).toFixed(1)}`).join("L") + "Z").join("");

function boxOf(rings: number[][][], s: number): { x: number; y: number; w: number; h: number } {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of rings) for (const [x, y] of r) {
    x0 = Math.min(x0, x! * s); x1 = Math.max(x1, x! * s); y0 = Math.min(y0, -y! * s); y1 = Math.max(y1, -y! * s);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** A country's cut-out at pixel (x, y) turned `angle` (radians, counter-clockwise as in the sim), `s` px per unit:
 * a painted shadow, its fill, an ink edge, its whole flag clipped inside (`flag`, a name the flag table has), and a
 * name tag above it that stays upright (`tag`). `k` pops it in; `ghost` (0..1) fades it to a dashed outline. */
export const Cutout: React.FC<{
  body: SimBody; x: number; y: number; angle: number; s: number; fill?: string; flag?: string | boolean; tag?: string | false;
  k?: number; ghost?: number; tagSize?: number;
  /** where the tag's top-left goes, when a caller lays several out so they never overlap (RollRace does) */
  tagAt?: [number, number];
}> = ({ body, x, y, angle, s, fill = "#f2b544", flag = true, tag, k = 1, ghost = 0, tagSize = 46, tagAt }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t, fps } = useClock();
  const { w: fw } = useFrameSize();
  if (k <= 0) return null;
  const L = life(t, fps, { k, idle: 0, seed: body.slug });
  const d = ringPath(body.shape, s);
  const box = boxOf(body.shape, s);
  const flagName = flag === true ? body.name : flag || null;
  const showFlag = flagName && hasFlag(flagName) && ghost < 0.3;
  const deg = (-angle * 180) / Math.PI;
  const solid = 1 - ghost;
  const reach = Math.max(box.w, box.h) / 2;
  return (
    <g>
      <g transform={`translate(${x} ${y}) rotate(${deg}) scale(${L.pop})`}>
        <clipPath id={`cut${uid}`}><path d={d} /></clipPath>
        <path d={d} transform="translate(9 11)" fill={shade(fill, -0.45)} opacity={0.45 * solid} />
        <path d={d} fill={fill} opacity={solid} />
        {showFlag ? <g clipPath={`url(#cut${uid})`} opacity={solid}><FlagArt name={flagName!} x={box.x} y={box.y} w={box.w} h={box.h} cover /></g> : null}
        <path d={d} fill={ghost > 0 ? fill : "none"} fillOpacity={ghost * 0.18} stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round"
          strokeDasharray={ghost > 0.5 ? "14 10" : undefined} opacity={0.4 + 0.6 * Math.max(solid, 0.5)} />
        {ghost < 0.3 ? <circle cx={0} cy={0} r={7} fill="#ffffff" stroke={INK} strokeWidth={3} /> : null}
      </g>
      {tag !== false && ghost <= 0 && x > -reach && x < fw + reach ? (
        // one upright tag per solid country, kept inside the frame (a country off the side keeps no tag)
        <Tag x={tagAt?.[0] ?? Math.max(24, Math.min(fw - 324, x - 150))} y={tagAt?.[1] ?? Math.max(24, y - Math.min(reach, 260) - 110)} w={300} h={tagSize + 26} size={tagSize} text={tag ?? body.label.toUpperCase()} k={k} bg="#fff6e6" />
      ) : null}
    </g>
  );
};

/** Every body of a roll track on the hill at frame `f`: the `focus` countries solid with their tags, the others
 * as dashed ghosts (they rolled on the same hill, each alone). The leader is drawn last, on top. */
export const RollRace: React.FC<{
  track: SimTrack; f: number; lens: Lens; focus?: string[]; fills?: Record<string, string>; k?: number; tags?: boolean | Record<string, string>; flags?: boolean;
}> = ({ track, f, lens, focus, fills = {}, k = 1, tags = true, flags = true }) => {
  const palette = ["#f2b544", "#e8453c", "#4aa3df", "#8fd14f", "#b57be0", "#ff8f3d", "#3fc7b4", "#f27ab1"];
  const on = (b: SimBody) => !focus || focus.some((n) => n === b.name || n === b.label || n === b.slug);
  const { w } = useFrameSize();
  const rows = track.bodies.map((b, i) => ({ b, i, q: poseAt(b, f) })).sort((a, c) => Number(on(a.b)) - Number(on(c.b)) || a.q[0] - c.q[0]);
  // one tag per solid country, laid out so no two overlap: each wanted spot (above its country, inside the frame),
  // then pushed up past any tag already placed that it would cover
  const TW = 300, TH = 72, GAP = 12;
  const placed: [number, number][] = [];
  const tagAt: Record<string, [number, number]> = {};
  for (const { b, q } of [...rows].filter((r) => on(r.b)).sort((a, c) => c.q[0] - a.q[0])) {
    let reach = 0;
    for (const r of b.shape) for (const [px, py] of r) reach = Math.max(reach, Math.hypot(px!, py!) * lens.s);
    const X = lens.X(q[0]), Y = lens.Y(q[1]);
    let tx = Math.max(24, Math.min(w - TW - 24, X - TW / 2)), ty = Math.max(24, Y - Math.min(reach, 260) - 110);
    for (let moved = true; moved;) {
      moved = false;
      for (const [px, py] of placed) if (Math.abs(px - tx) < TW + GAP && Math.abs(py - ty) < TH + GAP) { ty = py - TH - GAP; moved = true; }
    }
    placed.push([tx, ty]);
    tagAt[b.slug] = [tx, ty];
  }
  return (
    <g>
      {rows.map(({ b, i, q }) => (
        <Cutout key={b.slug} body={b} x={lens.X(q[0])} y={lens.Y(q[1])} angle={q[2]} s={lens.s} k={k}
          fill={fills[b.name] ?? fills[b.slug] ?? palette[i % palette.length]} ghost={on(b) ? 0 : 0.7} flag={flags} tagAt={tagAt[b.slug]}
          tag={!on(b) || tags === false ? false : typeof tags === "object" ? tags[b.slug] ?? tags[b.name] ?? b.label.toUpperCase() : undefined} />
      ))}
    </g>
  );
};

/** A tag that stamps onto a country when it stops short of the bottom (`text`: a word or a figure from params.fig). */
export const StopTag: React.FC<{ body: SimBody; f: number; lens: Lens; text: string; bg?: string; w?: number }> = ({ body, f, lens, text, bg = "#d9483b", w = 260 }) => {
  if (body.bottom || body.stop == null || f < body.stop) return null;
  const q = poseAt(body, f);
  const k = Math.min(1, (f - body.stop) / 8);
  const X = lens.X(q[0]), Y = lens.Y(q[1]);
  return <Tag x={X - w / 2} y={Y - 40} w={w} h={74} size={48} text={text} bg={bg} fg="#ffffff" rot={-8} k={k} />;
};

/** A scoreboard on a post: one row per country, its flag, its name and its figure (`figs`: slug or name → the string
 * Python made, e.g. "{roll_distance_chile}" filled), counting up as the country travels; rows slide into the live
 * order (who is ahead now). (x, y) is the board's top-left in frame pixels. */
export const Leaderboard: React.FC<{
  track: SimTrack; f: number; x: number; y: number; w?: number; figs?: Record<string, string>; title?: string; k?: number; rowH?: number; only?: string[];
}> = ({ track, f, x, y, w = 760, figs = {}, title, k = 1, rowH = 72, only }) => {
  const { t, fps } = useClock();
  if (k <= 0) return null;
  const L = life(t, fps, { k, idle: 0.2, seed: "board" });
  const bodies = only ? track.bodies.filter((b) => only.some((n) => n === b.name || n === b.label || n === b.slug)) : track.bodies;
  // the figure each row shows at a frame: its own string (Python's) counted up as far as the country has got
  const figOf = (b: SimBody) => figs[b.slug] ?? figs[b.name] ?? figs[b.label];
  const shownAt = (b: SimBody, ff: number) => {
    const fig = figOf(b);
    return fig ? countText(fig, progressAt(b, ff)) : null;
  };
  const valueOf = (b: SimBody, ff: number) => {
    const txt = shownAt(b, ff);
    const v = txt ? parseFloat((txt.match(/\d[\d,]*(?:\.\d+)?/)?.[0] ?? "").replace(/,/g, "")) : NaN;
    return Number.isFinite(v) ? v : poseAt(b, ff)[0];
  };
  // the live order: by the figure shown at that frame (ties: the final place), smoothed so swaps slide
  const rankAt = (ff: number) => {
    const xs = bodies.map((b) => ({ s: b.slug, v: valueOf(b, ff), p: b.place })).sort((a, c) => c.v - a.v || a.p - c.p);
    return Object.fromEntries(xs.map((v, i) => [v.s, i]));
  };
  const N = 6;
  const ranks = Array.from({ length: N }, (_, i) => rankAt(Math.max(0, f - i * 2)));
  const head = title ? 84 : 20;
  const H = head + bodies.length * rowH + 24;
  return (
    <g transform={`translate(${x + w / 2} ${y}) scale(${L.pop}) translate(${-(x + w / 2)} ${-y})`}>
      <line x1={x + 60} y1={y - 400} x2={x + 60} y2={y + 10} stroke={INK} strokeWidth={6} strokeDasharray="10 6" />
      <line x1={x + w - 60} y1={y - 400} x2={x + w - 60} y2={y + 10} stroke={INK} strokeWidth={6} strokeDasharray="10 6" />
      <rect x={x + 10} y={y + 12} width={w} height={H} rx={22} fill={shade("#2b2f4a", -0.4)} />
      <rect x={x} y={y} width={w} height={H} rx={22} fill="#2b2f4a" stroke={INK} strokeWidth={STROKE} />
      {title ? <Txt x={x + w / 2} y={y + 50} size={48} fill="#ffd84a">{title}</Txt> : null}
      {bodies.map((b) => {
        const r = ranks.reduce((a, m) => a + (m[b.slug] ?? 0), 0) / N;
        const ry = y + head + r * rowH;
        const lead = (ranks[0]![b.slug] ?? 0) === 0;
        const shown = shownAt(b, f);
        return (
          <g key={b.slug}>
            <rect x={x + 18} y={ry + 5} width={w - 36} height={rowH - 10} rx={14} fill={lead ? "#ffd84a" : "#3b4166"} />
            {hasFlag(b.name) ? <g><FlagArt name={b.name} x={x + 34} y={ry + rowH / 2 - 22} w={66} h={44} /><rect x={x + 34} y={ry + rowH / 2 - 22} width={66} height={44} fill="none" stroke={INK} strokeWidth={3} /></g> : null}
            <Txt x={x + 120} y={ry + rowH / 2} size={44} anchor="start" fill={lead ? INK : "#ffffff"}>{b.label.toUpperCase()}</Txt>
            {shown ? <Txt x={x + w - 40} y={ry + rowH / 2} size={44} anchor="end" fill={lead ? INK : "#ffd84a"}>{shown}</Txt> : null}
          </g>
        );
      })}
    </g>
  );
};

// ------------------------------------------------------------------ balance: a plate on a pin

/** Project a point on a tilted plate: (a along the tip direction, b across it), tilted `th` down toward +a, the pin
 * `pinH` high; seen from above at `elev` degrees. Returns frame pixels round the pin's foot (cx, cy). */
function plateProject(px: number, py: number, dir: number, th: number, pinH: number, s: number, cx: number, cy: number, elev: number, az = 0): [number, number] {
  const ux = Math.cos(dir), uy = Math.sin(dir);
  const a = px * ux + py * uy, b = -px * uy + py * ux;
  const a2 = a * Math.cos(th), z = pinH - a * Math.sin(th);
  const X0 = a2 * ux - b * uy, Y0 = a2 * uy + b * ux;
  // the camera walked round the plate by `az` (radians): the tip direction can be turned across the frame
  const X = X0 * Math.cos(az) - Y0 * Math.sin(az), Y = X0 * Math.sin(az) + Y0 * Math.cos(az);
  const e = (elev * Math.PI) / 180;
  return [cx + X * s, cy - (Y * Math.sin(e) + z * Math.cos(e)) * s];
}

/** Frame a plate close: the pin's foot (cx, cy) and the scale `s` that fill `fill` of the frame's width with the
 * country, its middle at the frame's middle (x) and at `y` (a share of the height), seen at `elev`, turned `az`°. */
export function plateFrame(body: SimBody, w: number, h: number, o: { fill?: number; y?: number; elev?: number; az?: number; maxH?: number } = {}): { cx: number; cy: number; s: number } {
  const az = ((o.az ?? 0) * Math.PI) / 180, e = ((o.elev ?? 58) * Math.PI) / 180;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const r of body.shape) for (const [px, py] of r) {
    const X = px! * Math.cos(az) - py! * Math.sin(az), Y = (px! * Math.sin(az) + py! * Math.cos(az)) * Math.sin(e);
    x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
  }
  const s = Math.min((w * (o.fill ?? 0.82)) / (x1 - x0 || 1), (h * (o.maxH ?? 0.42)) / (y1 - y0 || 1));
  return { cx: w / 2 - ((x0 + x1) / 2) * s, cy: h * (o.y ?? 0.58) + ((y0 + y1) / 2) * s, s };
}

/** A country as a plate on a pin at its capital (balance track), seen from above at `elev` degrees, at frame `f`:
 * a floor shadow, the pin, the plate's edge and top with its flag, a star on the capital; `com` (0..1) shows its
 * centre of mass (a ring and a dashed line from the pin). (cx, cy) is the pin's foot on the floor, `s` px per unit
 * (1 = the country's equal-size diameter). */
export const PinPlate: React.FC<{
  body: SimBody; f: number; cx: number; cy: number; s: number; pinH: number; elev?: number; fill?: string; flag?: string | boolean;
  k?: number; com?: number; star?: string; thick?: number; az?: number;
}> = ({ body, f, cx, cy, s, pinH, elev = 58, fill = "#f2b544", flag = true, k = 1, com = 0, star = "#d9483b", thick = 16, az = 0 }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t, fps } = useClock();
  if (k <= 0) return null;
  const L = life(t, fps, { k, idle: 0, seed: body.slug });
  const th = tiltAt(body, f) * Math.min(1, k);
  const dir = body.dir ?? 0;
  const proj = (x: number, y: number, h = pinH, tilt = th): [number, number] => plateProject(x, y, dir, tilt, h, s, cx, cy, elev, (az * Math.PI) / 180);
  const path = (P: (x: number, y: number) => [number, number]) =>
    body.shape.map((r) => "M" + r.map(([x, y]) => P(x!, y!).map((v) => v.toFixed(1)).join(",")).join("L") + "Z").join("");
  const top = path((x, y) => proj(x, y));
  const shadow = path((x, y) => { const [X, Y] = plateProject(x, y, dir, th, 0, s, cx, cy, elev, (az * Math.PI) / 180); return [X, Y]; });
  // the flag: drawn on the untilted plate's box, then mapped by the same tilt (an affine map of the plane)
  const flagName = flag === true ? body.name : flag || null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of body.shape) for (const [x, y] of r) { x0 = Math.min(x0, x!); x1 = Math.max(x1, x!); y0 = Math.min(y0, y!); y1 = Math.max(y1, y!); }
  // plane basis per flag pixel: +x east, +y south (the flag is drawn in pixels, 1 unit = s px, then tilted with the plate)
  const o = proj(0, 0), ex = proj(1, 0), ey = proj(0, -1);
  const M = `matrix(${(ex[0] - o[0]) / s} ${(ex[1] - o[1]) / s} ${(ey[0] - o[0]) / s} ${(ey[1] - o[1]) / s} ${o[0]} ${o[1]})`;
  const [pinTopX, pinTopY] = proj(0, 0);
  const [footX, footY] = [cx, cy - 0];
  const comP = body.com ? proj(body.com[0], body.com[1]) : null;
  const pop = L.pop;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${pop}) translate(${-cx} ${-cy})`}>
      <clipPath id={`plate${uid}`}><path d={top} /></clipPath>
      <path d={shadow} fill={INK} opacity={0.22} />
      <rect x={footX - 14} y={pinTopY} width={28} height={Math.max(0, footY - pinTopY)} fill="#c9ccd6" stroke={INK} strokeWidth={STROKE * 0.7} />
      <ellipse cx={footX} cy={footY} rx={46} ry={14} fill="#8d93a8" stroke={INK} strokeWidth={STROKE * 0.6} />
      <path d={top} transform={`translate(0 ${thick})`} fill={shade(fill, -0.4)} stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
      <path d={top} fill={fill} />
      {flagName && hasFlag(flagName) ? (
        <g clipPath={`url(#plate${uid})`}><g transform={M}><FlagArt name={flagName} x={x0 * s} y={-y1 * s} w={(x1 - x0) * s} h={(y1 - y0) * s} cover /></g></g>
      ) : null}
      <path d={top} fill="none" stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
      {com > 0 && comP ? (
        <g opacity={Math.min(1, com)}>
          <line x1={pinTopX} y1={pinTopY} x2={comP[0]} y2={comP[1]} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <line x1={pinTopX} y1={pinTopY} x2={comP[0]} y2={comP[1]} stroke="#ffd84a" strokeWidth={6} strokeDasharray="14 10" />
          <circle cx={comP[0]} cy={comP[1]} r={22 + 6 * Math.sin(t / 6)} fill="none" stroke={INK} strokeWidth={13} />
          <circle cx={comP[0]} cy={comP[1]} r={22 + 6 * Math.sin(t / 6)} fill="none" stroke="#ffd84a" strokeWidth={7} />
          <circle cx={comP[0]} cy={comP[1]} r={10} fill={INK} />
        </g>
      ) : null}
      <path d={starPath(pinTopX, pinTopY, 26)} fill={star} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

const starPath = (x: number, y: number, r: number): string =>
  "M" + Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join("L") + "Z";

/** An arrow drawn over the plate from the capital in the direction it tips (`k` grows it), `len` units long; pass
 * the same (cx, cy, s, pinH, elev, az) as the PinPlate; `label` (a word or Python's figure, e.g. "{bal_dir_france}")
 * rides its head. Draw it after the plate. */
export const TipArrow: React.FC<{ body: SimBody; cx: number; cy: number; s: number; pinH?: number; elev?: number; az?: number; len?: number; k?: number; label?: string; color?: string }> = ({
  body, cx, cy, s, pinH = 0.3, elev = 58, az = 0, len = 0.55, k = 1, label, color = "#ffd84a",
}) => {
  const { w: fw } = useFrameSize();
  if (k <= 0 || !body.tips) return null;
  const dir = body.dir ?? 0;
  const L = len * Math.min(1, k);
  const r = (az * Math.PI) / 180;
  const [sx, sy] = plateProject(0, 0, dir, 0, pinH, s, cx, cy, elev, r);
  const [hx, hy] = plateProject(Math.cos(dir) * L, Math.sin(dir) * L, dir, 0, pinH, s, cx, cy, elev, r);
  cx = sx; cy = sy;
  const ang = Math.atan2(hy - cy, hx - cx);
  const wing = (sgn: number) => `${(hx - Math.cos(ang + sgn * 0.5) * 40).toFixed(1)},${(hy - Math.sin(ang + sgn * 0.5) * 40).toFixed(1)}`;
  return (
    <g>
      <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={color} strokeWidth={12} strokeLinecap="round" />
      <path d={`M${hx},${hy} L${wing(1)} L${wing(-1)} Z`} fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {label && k >= 1 ? <Tag x={Math.max(24, Math.min(fw - 344, hx - 160 + (Math.abs(Math.cos(ang)) > 0.6 ? 0 : Math.cos(ang) * 200)))} y={hy - 37 + (Math.abs(Math.cos(ang)) > 0.6 ? -110 : Math.sin(ang) * 90)} w={320} h={74} size={46} text={label} k={Math.min(1, k)} /> : null}
    </g>
  );
};
