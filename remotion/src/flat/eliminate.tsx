/**
 * Elimination rounds (2026-12-08, for the geography channel's `elimination_round` LONG videos only: "every country
 * goes through rule rounds on sourced data; the losers are removed from the world map; one survives"). Inside a
 * `WorldMap`, framed close on the region a round is about (owner: the camera close on the place, big labels and flags;
 * a whole-world frame only briefly, to open or for the payoff):
 *
 *   <Eliminate field={params.field} rounds={params.rounds} />     the countries in play, each round's losers cracking
 *                                                                  and dropping off the map on their frames
 *   <RoundSign x={60} y={60} round={params.roundName} rule={params.rule} k={…} hit={m.at("only")} />
 *                                                                  the round's rule on a hanging sign, marked on its word
 *   <SurvivorBoard x={1500} y={40} label="LEFT" steps={[{ at, value: fig.left_1 }, …]} />
 *                                                                  the survivors counter, rolling to each round's figure
 *   fitView(params.survivors, w, h) / lerpView(a, b, k)            the camera's move onto the last survivors
 *
 * Who is in, who goes out in which round and how many are left are code's results from the script's sourced table
 * (a beat's params: `field`, `rounds[].out`, the counter's `steps[].value` from `params.fig`); nothing here decides,
 * counts or types a figure. Pure functions of their props and the story clock.
 */
import React, { useId, useMemo } from "react";
import { geoArea, geoCentroid, geoMercator, geoNaturalEarth1 } from "d3-geo";
import type { Feature, Geometry } from "geojson";
import { INK, STROKE, shade, useFrameSize } from "./kit";
import { ImpactRing, Ticker, life, useClock } from "./life";
import { FlagArt, hasFlag } from "./flags";
import { country, useAt, useMap } from "./map";
import { textWidth } from "../design/fit";
import { labelZone } from "./zone";
import { ShapeFace, faceSpot, type Mood } from "./faces";

type Country = Feature<Geometry, { name: string }>;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeIn = (v: number) => { const x = clamp01(v); return x * x * x; };
const smooth = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
const hash01 = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return (h % 10007) / 10007;
};

/** One round: on frame `at` its losers (`out`, Natural Earth names) start to go, one after another over `dur` frames
 * (default 1 s) in `order` ("west" first by default, so the loss ripples across the map). */
export type ElimRound = { at: number; out: string[]; dur?: number; order?: "west" | "east" | "north" | "south" };

/** When each loser starts to go: its round's frame plus its place in the round's ripple. */
export function outFrames(rounds: ElimRound[], fps = 30): Map<string, number> {
  const when = new Map<string, number>();
  for (const r of rounds) {
    const dur = r.dur ?? fps;
    const pos = r.out.map((n) => {
      const c = country(n, "110m");
      const [lon, lat] = c ? geoCentroid(c) : [0, 0];
      const o = r.order ?? "west";
      return o === "west" ? lon : o === "east" ? -lon : o === "north" ? -lat : lat;
    });
    const lo = Math.min(...pos), hi = Math.max(...pos);
    r.out.forEach((n, i) => { if (!when.has(n)) when.set(n, r.at + (hi > lo ? ((pos[i]! - lo) / (hi - lo)) * dur : 0)); });
  }
  return when;
}

/**
 * The game board on the map: every country of `field` (the countries in play at the start) painted in `fill` (or its
 * own colour in `fills`), so the ones still in read at a glance. Each round's losers go on their frames: `style`
 * "crack" (default: cracks run out from its middle with a flash, then it drops away, tipping and shrinking), "drop"
 * (it falls without cracking) or "fade". Where a loser was, the map shows `sea` (the map's sea colour: it is gone from
 * the map) with a faint dashed `ghost` of its old outline. `hi` (names) glows the last survivors with a breathing
 * edge; `hit` flashes every survivor's border once on a word. Countries outside `field` are left as the map draws them.
 */
export const Eliminate: React.FC<{
  field: string[]; rounds: ElimRound[]; fill?: string; fills?: Record<string, string>; style?: "crack" | "drop" | "fade";
  sea?: string; ghost?: number; hi?: string[]; hit?: number; detail?: "110m" | "50m"; k?: number;
  /** faces on the countries in play (all, or these names): calm, then sweating in the second before their round
   * takes them, shocked as they crack, crying as they fall; the survivors in `hi` proud (faces.tsx) */
  faces?: boolean | string[]; faceMax?: number;
}> = ({ field, rounds, fill = "#f2b544", fills = {}, style = "crack", sea = "#8ec5e0", ghost = 0.45, hi = [], hit, detail = "110m", k = 1, faces = false, faceMax = 150 }) => {
  const { path } = useMap();
  const { t, fps } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const when = useMemo(() => outFrames(rounds, fps), [JSON.stringify(rounds), fps]);   // eslint-disable-line react-hooks/exhaustive-deps
  const shapes = useMemo(() => field.map((n) => ({ name: n, c: country(n, detail) })).filter((x): x is { name: string; c: Country } => !!x.c), [field.join("|"), detail]);   // eslint-disable-line react-hooks/exhaustive-deps
  const LEN = style === "fade" ? fps * 0.5 : fps * 0.9;   // a loser's whole exit
  const CRACK = style === "crack" ? 0.38 : 0;              // the share of it spent cracking before it drops
  const flash = hit !== undefined && t >= hit ? Math.max(0, 1 - (t - hit) / (fps * 0.5)) : 0;
  const hiSet = new Set(hi);
  const breathe = 0.5 + 0.5 * Math.sin((Math.PI * 2 * t) / (fps * 1.4));
  const kk = clamp01(k);
  if (kk <= 0) return null;
  const items = shapes.map(({ name, c }) => {
    const at = when.get(name);
    const p = at === undefined ? -1 : (t - at) / LEN;   // < 0 still in, 0..1 going, > 1 gone
    return { name, c, d: path(c) ?? "", p };
  });
  // the holes first (gone and going countries leave sea behind), then the survivors, then the ones falling over them
  const faceSet = faces === true ? null : new Set(faces || []);
  const hasFace = (n: string) => faces !== false && (faceSet === null || faceSet.has(n));
  const moodOf = (name: string, p: number): Mood => {
    if (p >= CRACK) return "cry";
    if (p >= 0) return "shock";
    if (hiSet.has(name)) return "proud";
    const at = when.get(name);
    return at !== undefined && t >= at - fps * 1.2 ? "worried" : "neutral";
  };
  const holes = items.filter((it) => it.p >= CRACK);
  const standing = items.filter((it) => it.p < CRACK);
  const falling = items.filter((it) => it.p >= CRACK && it.p < 1);
  return (
    <g opacity={kk}>
      {holes.map((it) => {
        const o = style === "fade" ? clamp01(it.p * 2) : clamp01((it.p - CRACK) / 0.2);
        return (
          <g key={`h${it.name}`}>
            <path d={it.d} fill={sea} stroke={sea} strokeWidth={STROKE * 0.9} strokeLinejoin="round" opacity={o} />
            {ghost > 0 ? <path d={it.d} fill="none" stroke={shade(sea, -0.35)} strokeWidth={3} strokeDasharray="10 9" opacity={ghost * o} data-probe="skip" /> : null}
          </g>
        );
      })}
      {standing.map((it) => {
        const col = fills[it.name] ?? fill;
        const going = it.p >= 0;   // cracking now
        const cp = going && CRACK > 0 ? clamp01(it.p / CRACK) : 0;
        const glow = hiSet.has(it.name);
        return (
          <g key={`s${it.name}`}>
            {/* a survivor's glow under its fill, so only the halo outside its coast shows */}
            {glow ? <path d={it.d} fill="none" stroke="#fff6c8" strokeWidth={STROKE * (2.4 + 1.6 * breathe)} opacity={0.6 + 0.3 * breathe} strokeLinejoin="round" data-probe="skip" /> : null}
            <path d={it.d} fill={going ? shade(col, -0.25 * cp) : col} stroke={INK} strokeWidth={STROKE * (glow ? 0.7 : 0.5)} strokeLinejoin="round" />
            {flash > 0 && !going ? <path d={it.d} fill="none" stroke="#fff6c8" strokeWidth={STROKE * 1.4} opacity={flash * 0.9} strokeLinejoin="round" data-probe="skip" /> : null}
            {going && style === "crack" ? <Cracks name={it.name} c={it.c} d={it.d} p={cp} uid={uid} /> : null}
          </g>
        );
      })}
      {falling.map((it) => {
        const col = fills[it.name] ?? fill;
        const u = (it.p - CRACK) / (1 - CRACK);   // 0 → 1 over the fall
        const [[x0, y0], [x1, y1]] = path.bounds(it.c);
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        const hs = hash01(it.name);
        if (style === "fade") {
          return <path key={`f${it.name}`} d={it.d} fill={col} stroke={INK} strokeWidth={STROKE * 0.5} opacity={1 - smooth(u)} />;
        }
        const e = easeIn(u);
        const dy = e * (y1 - y0 + 220);
        const rot = (hs - 0.5) * 30 * e;
        const s = 1 - 0.35 * e;
        return (
          <g key={`f${it.name}`} opacity={1 - smooth((u - 0.55) / 0.45)}>
            {/* its shadow stays on the map, shrinking as it falls away from it */}
            <path d={it.d} fill={INK} opacity={0.25 * (1 - u)} transform={`translate(${cx} ${cy}) scale(${1 - 0.5 * u}) translate(${-cx} ${-cy})`} />
            <g transform={`translate(${cx} ${cy + dy}) rotate(${rot}) scale(${s}) translate(${-cx} ${-cy})`}>
              <path d={it.d} fill={shade(col, -0.25)} stroke={INK} strokeWidth={STROKE * 0.6} strokeLinejoin="round" />
              {style === "crack" ? <Cracks name={it.name} c={it.c} d={it.d} p={1} uid={uid} /> : null}
              {hasFace(it.name) ? (() => { const f = faceSpot(path as never, it.c, { max: faceMax }); return f ? <ShapeFace x={f.x} y={f.y} s={f.s} mood="cry" seed={`el-${it.name}`} /> : null; })() : null}
            </g>
          </g>
        );
      })}
      {/* the faces of the countries still standing (cracking ones included), over every fill */}
      {faces !== false ? standing.filter((it) => hasFace(it.name)).map((it) => {
        const f = faceSpot(path as never, it.c, { max: faceMax });
        return f ? <ShapeFace key={`fc${it.name}`} x={f.x} y={f.y} s={f.s} mood={moodOf(it.name, it.p)} hit={hit} seed={`el-${it.name}`} /> : null;
      }) : null}
      {/* a ring where each loser was, as it drops */}
      {falling.map((it) => {
        const [[x0, y0], [x1, y1]] = path.bounds(it.c);
        const u = (it.p - CRACK) / (1 - CRACK);
        const r = Math.max(30, Math.min(220, Math.hypot(x1 - x0, y1 - y0) / 2));
        return u < 0.6 ? <ImpactRing key={`r${it.name}`} x={(x0 + x1) / 2} y={(y0 + y1) / 2} r={r} p={u / 0.6} color="#ffffff" /> : null;
      })}
    </g>
  );
};

/** Cracks running out from a country's middle as `p` goes 0 → 1 (ink lines with a light edge), clipped to it, with a
 * flash at the start. Seeded by the country's name, so the same country always cracks the same way. */
const Cracks: React.FC<{ name: string; c: Country; d: string; p: number; uid: string }> = ({ name, c, d, p, uid }) => {
  const { path } = useMap();
  if (p <= 0) return null;
  const [[x0, y0], [x1, y1]] = path.bounds(c);
  const [mx, my] = path.centroid(c);
  const cx = isFinite(mx) ? mx : (x0 + x1) / 2, cy = isFinite(my) ? my : (y0 + y1) / 2;
  const R = Math.hypot(x1 - x0, y1 - y0) * 0.6;
  const id = `ck${uid}${name.replace(/[^a-zA-Z0-9]/g, "")}`;
  const n = 6;
  const rays = Array.from({ length: n }, (_, i) => {
    const a0 = (i / n) * Math.PI * 2 + hash01(`${name}${i}`) * 0.8;
    let x = cx, y = cy, a = a0;
    const pts: string[] = [`M${x.toFixed(1)},${y.toFixed(1)}`];
    for (let j = 0; j < 7; j++) {
      a += (hash01(`${name}${i}-${j}`) - 0.5) * 0.9;
      const step = (R / 7) * (0.7 + 0.6 * hash01(`${name}${j}-${i}`));
      x += Math.cos(a) * step; y += Math.sin(a) * step;
      pts.push(`L${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  });
  const w = Math.max(3, Math.min(9, R / 40));
  return (
    <g data-probe="skip">
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        {p < 0.4 ? <path d={d} fill="#fff6c8" opacity={0.6 * Math.sin((Math.PI * p) / 0.4)} /> : null}
        {rays.map((r, i) => (
          <g key={i}>
            <path d={r} fill="none" stroke="#fff6c8" strokeWidth={w * 2.2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 2`} opacity={0.7} />
            <path d={r} fill="none" stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 2`} />
          </g>
        ))}
      </g>
    </g>
  );
};

/**
 * The round's rule on a sign hanging in the scene (top left by default): a coloured tab with the round's name
 * ("ROUND 3", from the script) over a cream board with the rule ("Coastline only", a figure in it only from
 * params.fig). It swings down on `k` and rocks to a stop on its two chains; on `hit` (the rule's key word) a
 * highlighter stroke sweeps under the rule and the board jolts; `out` sends it up and away. Text at least 44 px; the
 * board grows to fit the rule up to `maxW`, then the rule shrinks to fit (never under 44 px).
 */
export const RoundSign: React.FC<{
  x: number; y: number; round: string; rule: string; k?: number; hit?: number; out?: number; color?: string;
  size?: number; maxW?: number; mark?: string;
}> = ({ x, y, round, rule, k = 1, hit, out, color = "#d8323c", size = 56, maxW = 900, mark = "#ffd84a" }) => {
  const { t, fps } = useClock();
  const L = life(t, fps, { k, hit, out, idle: 0.3, seed: `round${round}`, punch: 0.06 });
  if (k <= 0 || L.o <= 0.001) return null;
  const pad = size * 0.6;
  const ruleSize = Math.max(44, Math.min(size, ((maxW - pad * 2) / Math.max(1, textWidth(rule, size))) * size));
  const bw = Math.min(maxW, Math.max(textWidth(rule, ruleSize) + pad * 2, textWidth(round, size * 0.7, true) + pad * 3));
  const tabH = size * 1.05, bh = ruleSize * 1.9;
  const tabW = textWidth(round, size * 0.7, true) + pad * 1.6;
  const kk = clamp01(k);
  // the swing down from above, a damped rock after it lands, and a jolt on the word
  const drop = -(1 - smooth(kk)) * (y + bh + tabH + 80);
  const since = L.landed >= 0 && L.landed !== Infinity ? L.landed : -1;
  const rock = since >= 0 ? 5 * Math.exp(-since / (fps * 0.5)) * Math.sin((Math.PI * 2 * since) / (fps * 0.7)) : Math.max(-6, Math.min(6, (k - 1) * 40));
  const jolt = hit !== undefined && t >= hit ? 3 * Math.exp(-(t - hit) / (fps * 0.25)) * Math.sin(((t - hit) * Math.PI * 2) / (fps * 0.3)) : 0;
  const sweep = hit !== undefined ? smooth((t - hit) / (fps * 0.45)) : 0;
  const top = y + tabH;   // the board's top edge
  const px = x + bw / 2;  // it hangs from its middle
  return (
    <g opacity={L.o} transform={`translate(0 ${drop + L.dy}) rotate(${rock + jolt + L.rot * 0.5} ${px} ${y - 40}) translate(${px} ${top + bh / 2}) scale(${L.pop}) translate(${-px} ${-(top + bh / 2)})`}>
      {/* two chains up out of the frame */}
      {[x + bw * 0.18, x + bw * 0.82].map((cx, i) => (
        <g key={i}>
          <line x1={cx} y1={-200} x2={cx} y2={top + 10} stroke={INK} strokeWidth={9} />
          <line x1={cx} y1={-200} x2={cx} y2={top + 10} stroke="#b9b3a3" strokeWidth={4} strokeDasharray="12 8" />
        </g>
      ))}
      <rect x={x + 8} y={top + 10} width={bw} height={bh} rx={16} fill={INK} opacity={0.3} />
      <rect x={x} y={top} width={bw} height={bh} rx={16} fill="#fbf4e2" stroke={INK} strokeWidth={STROKE} />
      <rect x={x} y={top + bh - bh * 0.16} width={bw} height={bh * 0.16} rx={8} fill={shade("#fbf4e2", -0.1)} />
      <rect x={x} y={top} width={bw} height={bh} rx={16} fill="none" stroke={INK} strokeWidth={STROKE} />
      {/* the highlighter under the rule, sweeping left to right on the word */}
      {sweep > 0 ? (
        <rect x={x + pad * 0.6} y={top + bh / 2 - ruleSize * 0.42} width={(bw - pad * 1.2) * sweep} height={ruleSize * 0.84} rx={ruleSize * 0.2} fill={mark} opacity={0.75} data-probe="skip" />
      ) : null}
      <text x={x + bw / 2} y={top + bh / 2 + 2} fontFamily="Poppins" fontWeight={800} fontSize={ruleSize} textAnchor="middle" dominantBaseline="central" fill={INK}>{rule}</text>
      {/* the round's tab on top */}
      <rect x={x + pad * 0.5 + 6} y={y + 8} width={tabW} height={tabH + 10} rx={12} fill={INK} opacity={0.3} />
      <rect x={x + pad * 0.5} y={y} width={tabW} height={tabH + 10} rx={12} fill={color} stroke={INK} strokeWidth={STROKE} />
      <text x={x + pad * 0.5 + tabW / 2} y={y + tabH / 2 + 4} fontFamily="Poppins" fontWeight={900} fontSize={size * 0.7} letterSpacing={size * 0.05} textAnchor="middle" dominantBaseline="central"
        fill="#ffffff" stroke={INK} strokeWidth={size * 0.1} paintOrder="stroke">{round.toUpperCase()}</text>
    </g>
  );
};

/**
 * The survivors counter: a scoreboard hanging on two chains (x, y its top left, w × h), `label` over a big rolling
 * figure. `steps` ({ at, value }, each value a string from params.fig: the count after each round) roll like an
 * odometer on their frames, and the board jolts on its chains with each change; `k` swings it in, `hit` punches it,
 * `out` sends it off.
 */
export const SurvivorBoard: React.FC<{
  x: number; y: number; w?: number; h?: number; label?: string; steps: { at: number; value: string }[]; k?: number; hit?: number; out?: number;
  color?: string; bg?: string;
}> = ({ x, y, w = 360, h = 200, label, steps, k = 1, hit, out, color = "#ffd84a", bg = "#14182a" }) => {
  const { t, fps } = useClock();
  const L = life(t, fps, { k, hit, out, idle: 0.3, seed: `surv${x}`, punch: 0.08 });
  if (k <= 0 || L.o <= 0.001 || !steps.length) return null;
  // the last change before now: the board jolts on its chains
  let last = -Infinity;
  for (const s of steps) if (s.at <= t && s.at > last) last = s.at;
  const since = t - last;
  const jolt = isFinite(since) && since < fps * 1.2 ? 4 * Math.exp(-since / (fps * 0.35)) * Math.sin((since * Math.PI * 2) / (fps * 0.45)) : 0;
  const kk = clamp01(k);
  const drop = -(1 - smooth(kk)) * (y + h + 120);
  const px = x + w / 2;
  const first = [...steps].sort((a, b) => a.at - b.at)[0]!;
  const shown = t < first.at ? [{ at: first.at, value: first.value }] : steps;
  return (
    <g opacity={L.o} transform={`translate(0 ${drop + L.dy}) rotate(${jolt + L.rot * 0.5} ${px} ${y - 60})`}>
      {[x + w * 0.2, x + w * 0.8].map((cx, i) => (
        <g key={i}>
          <line x1={cx} y1={-200} x2={cx} y2={y + 10} stroke={INK} strokeWidth={9} />
          <line x1={cx} y1={-200} x2={cx} y2={y + 10} stroke="#b9b3a3" strokeWidth={4} strokeDasharray="12 8" />
        </g>
      ))}
      <rect x={x - 10 + 8} y={y - 10 + 10} width={w + 20} height={h + 20} rx={20} fill={INK} opacity={0.3} />
      <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} rx={20} fill="#6b4a2a" stroke={INK} strokeWidth={STROKE} />
      <Ticker x={x} y={y} w={w} h={h} label={label} value={shown[shown.length - 1]!.value} steps={shown} color={color} bg={bg} k={1} hit={hit} />
    </g>
  );
};

/** A country's largest piece alone. */
export function mainPiece(c: Country): Country {
  const g = c.geometry;
  if (g.type !== "MultiPolygon") return c;
  let best = g.coordinates[0]!, area = -1;
  for (const p of g.coordinates) { const a = geoArea({ type: "Polygon", coordinates: p }); if (a > area) { area = a; best = p; } }
  return { ...c, geometry: { type: "Polygon", coordinates: best } };
}
/** The middle of a country's largest piece. */
export const mainCentroid = (c: Country): [number, number] => geoCentroid(mainPiece(c)) as [number, number];

/** A framing that holds `names` (Natural Earth names) in a w × h frame with `pad` px round them, as a `WorldMap`'s
 * `center` + `scale` (for `kind` "world" or "flat"): the camera's last move onto the survivors. */
export function fitView(names: string[], w: number, h: number, opts: { pad?: number; kind?: "world" | "flat"; padBottom?: number; main?: boolean } = {}): { center: [number, number]; scale: number } {
  const pad = opts.pad ?? 140;
  // by default each country's main piece only (Norway without Svalbard), so the shot stays close; `main: false` all
  const feats = names.map((n) => country(n, "110m")).filter((c): c is Country => !!c).map((c) => (opts.main === false ? c : mainPiece(c)));
  const p = opts.kind === "flat" ? geoMercator() : geoNaturalEarth1();
  if (!feats.length) return { center: [0, 20], scale: w / 6.2 };
  // the bottom keeps clear of the captions
  const bottom = opts.padBottom ?? (h > w ? 360 : h * 0.18);
  p.fitExtent([[pad, pad], [w - pad, h - Math.max(pad, bottom)]], { type: "FeatureCollection", features: feats });
  const c = p.invert?.([w / 2, h / 2]) as [number, number] | null | undefined;
  return { center: c ?? (geoCentroid({ type: "FeatureCollection", features: feats }) as [number, number]), scale: p.scale() };
}

/** Between two framings as `k` goes 0 → 1 (eased; the scale moves on a log curve, so a zoom feels even). */
export function lerpView(a: { center: [number, number]; scale: number }, b: { center: [number, number]; scale: number }, k: number): { center: [number, number]; scale: number } {
  const e = smooth(k);
  const dl = ((b.center[0] - a.center[0] + 540) % 360) - 180;
  return {
    center: [a.center[0] + dl * e, a.center[1] + (b.center[1] - a.center[1]) * e],
    scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * e),
  };
}

/** A survivor's name plate pinned to it (its name, `text` under it from params, its flag), kept inside the frame and
 * above the captions; pops in on `k`, punches on `hit`. Inside a `WorldMap`. */
export const SurvivorPlate: React.FC<{ name: string; label?: string; text?: string; flag?: boolean; k?: number; hit?: number; out?: number; dy?: number; size?: number }> = ({
  name, label, text, flag: flag0 = true, k = 1, hit, out, dy = -150, size = 52,
}) => {
  const flag = flag0 && hasFlag(name);
  const toXY = useAt();
  const { t, fps } = useClock();
  const fs = useFrameSize();
  const c = country(name, "110m");
  const L = life(t, fps, { k, hit, out, idle: 0.5, seed: `plate${name}`, punch: 0.12 });
  if (!c || k <= 0 || L.o <= 0.001) return null;
  // pinned to its main piece (Norway's mainland, not the sea between it and Svalbard)
  const at = toXY(mainCentroid(c));
  if (!at) return null;
  const [mx, my] = at;
  const z = labelZone(fs.w, fs.h);
  const nm = (label ?? name).toUpperCase();
  const fw = flag ? size * 1.3 : 0, gap = flag ? size * 0.3 : 0;
  const bw = Math.max(textWidth(nm, size, true) + fw + gap, text ? textWidth(text, size * 0.9) : 0) + size * 1.1;
  const bh = text ? size * 2.9 : size * 1.6;
  const bx = Math.min(Math.max(mx, z.minX + bw / 2), z.maxX - bw / 2);
  const by = Math.min(Math.max(my + dy, z.minY + bh / 2), z.maxY - bh / 2);
  return (
    <g opacity={L.o}>
      <line x1={mx} y1={my} x2={bx} y2={by + (by < my ? bh / 2 : -bh / 2)} stroke={INK} strokeWidth={10} strokeLinecap="round" opacity={clamp01(k * 2)} />
      <line x1={mx} y1={my} x2={bx} y2={by + (by < my ? bh / 2 : -bh / 2)} stroke="#ffd84a" strokeWidth={4} strokeLinecap="round" opacity={clamp01(k * 2)} />
      <circle cx={mx} cy={my} r={11} fill="#ffd84a" stroke={INK} strokeWidth={4} />
      <g transform={`translate(${bx + L.shake} ${by + L.dy}) scale(${L.s * L.sx} ${L.s * L.sy}) rotate(${L.rot})`}>
        <rect x={-bw / 2 + 7} y={-bh / 2 + 9} width={bw} height={bh} rx={18} fill={INK} opacity={0.3} />
        <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={18} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
        {flag ? <PlateFlag name={name} x={-(textWidth(nm, size, true) + fw + gap) / 2} y={(text ? -size * 0.55 : 0) - fw / 3} w={fw} /> : null}
        <text x={flag ? (fw + gap) / 2 : 0} y={text ? -size * 0.55 : size * 0.04} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={INK}>{nm}</text>
        {text ? <text x={0} y={size * 0.75} fontFamily="Poppins" fontWeight={800} fontSize={size * 0.9} textAnchor="middle" dominantBaseline="central" fill={shade(INK, 0.25)}>{text}</text> : null}
      </g>
    </g>
  );
};

const PlateFlag: React.FC<{ name: string; x: number; y: number; w: number }> = ({ name, x, y, w }) => {
  const h = (w * 2) / 3;
  return <g><FlagArt name={name} x={x} y={y} w={w} h={h} wave={false} /><rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={3} /></g>;
};
