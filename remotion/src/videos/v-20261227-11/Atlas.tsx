// The map stage of "What if every country gave back the land it bought?" (v-20261227-11), after our EU Short's stage
// (v-20261226-11): one vintage Mercator map, each beat framed by its params. `cams` ([{at, c: [lon, lat], s}], the
// first from the start, each later one eased in over ~0.9 s from its word; a `match` beat glides in from the last
// beat's final framing), `lon0` (the Bering Strait beats keep Russia and Alaska whole), `only` and `detail` (the
// countries drawn), `serving` (the NOW SERVING counter's seller on each word) and `geo` (the director's simplified
// [lon, lat] rings and lines of each purchase, from the State Department's maps). Every price is in params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { WorldMap, country, useAt, useMap, type Fill } from "../../flat/map";
import { ringFeature } from "../../flat/history";
import { SeaMarks } from "../../flat/bordersize";
import { MapWhip } from "../../flat/whip";
import { Counter, SEA, servingAt, type LL, type Look } from "./props";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Lay = Record<string, any>;
export type M = ReturnType<typeof motion>;
export type Cam = { c: LL; s: number };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };

/** The beat's params, typed loosely (the script's JSON). */
export const params = (p: SceneProps): Lay => (p.beat.params ?? {}) as Lay;
export const figOf = (p: SceneProps): Record<string, string> => (params(p).fig ?? {}) as Record<string, string>;
export const geoOf = (p: SceneProps): Record<string, LL[]> => (params(p).geo ?? {}) as Record<string, LL[]>;

/** The camera now: each key eased in from its word (log-scale zoom), a `match` beat carried in from the last framing. */
export function camOf(p: SceneProps, m: M): Cam {
  const cams = (params(p).cams ?? []) as Lay[];
  if (!cams.length) return { c: [-100, 45], s: 900 };
  let c: LL = cams[0]!.c, s: number = cams[0]!.s;
  const bi = p.tl.beats.findIndex((b) => b.id === p.beat.id);
  const prev = bi > 0 ? (((p.tl.beats[bi - 1]!.params ?? {}) as Lay).cams as Lay[] | undefined) : undefined;
  const last = prev && prev.length ? prev[prev.length - 1]! : null;
  if (last && (p.beat as Lay).transition === "match") {
    const e = ease(m.t / 20);
    c = [last.c[0] + (c[0] - last.c[0]) * e, last.c[1] + (c[1] - last.c[1]) * e];
    s = Math.exp(Math.log(last.s) + (Math.log(s) - Math.log(last.s)) * e);
  }
  for (const k of cams.slice(1)) {
    const f = m.at(k.at, 0) + (k.delay ?? 0);
    const e = ease((m.t - f) / (k.dur ?? 27));
    if (e <= 0) continue;
    const s0 = s;
    s = Math.exp(Math.log(s) + (Math.log(k.s) - Math.log(s)) * e);
    // pan "zoom": the centre follows the zoom (1/scale), so the screen never sweeps across the map while it is close
    const w = k.pan === "zoom" && Math.abs(1 / k.s - 1 / s0) > 1e-12 ? (1 / s - 1 / s0) / (1 / k.s - 1 / s0) : e;
    c = [c[0] + (k.c[0] - c[0]) * w, c[1] + (k.c[1] - c[1]) * w];
  }
  return { c, s };
}

/** A layer at [lon, lat]: draws `draw(x, y)` where the place sits on the current map. */
export const On: React.FC<{ ll: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ ll, draw }) => {
  const xy = useAt()(ll);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** Several places at once: `draw` gets each point's screen position (null when off the projection). */
export const OnMany: React.FC<{ lls: LL[]; draw: (xy: ([number, number] | null)[]) => React.ReactNode }> = ({ lls, draw }) => {
  const at = useAt();
  return <>{draw(lls.map((q) => at(q)))}</>;
};

/** A [lon, lat] line drawn on as `k` goes 0 → 1: ink casing, a coloured core and a glowing head while it runs. */
export const Track: React.FC<{ line: LL[]; k: number; color: string; width?: number; dash?: boolean; glow?: number }> = ({ line, k, color, width = 10, dash, glow = 0 }) => {
  const at = useAt();
  const P = line.map((q) => at(q)).filter(Boolean) as [number, number][];
  if (P.length < 2 || k <= 0) return null;
  const seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i]![0], q[1] - P[i]![1]));
  let left = seg.reduce((a, b) => a + b, 0) * clamp01(k);
  const pts: [number, number][] = [P[0]!];
  for (let i = 0; i < seg.length && left > 0; i++) {
    const u = Math.min(1, left / (seg[i]! || 1));
    pts.push([P[i]![0] + (P[i + 1]![0] - P[i]![0]) * u, P[i]![1] + (P[i + 1]![1] - P[i]![1]) * u]);
    left -= seg[i]!;
  }
  const d = "M" + pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" L");
  const tip = pts[pts.length - 1]!;
  return (
    <g>
      {glow > 0 ? <path d={d} fill="none" stroke={color} strokeWidth={width * 3.4} strokeLinecap="round" strokeLinejoin="round" opacity={0.35 * glow} /> : null}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? `${width * 2} ${width * 1.4}` : undefined} />
      {k < 1 ? <circle cx={tip[0]} cy={tip[1]} r={width * 1.1} fill="#fff6c8" stroke={INK} strokeWidth={3} /> : null}
    </g>
  );
};

/** Children drawn only on the land of a ring (a purchase painted on land, never on the sea). */
export const RingClip: React.FC<{ ring: LL[]; id: string; children: React.ReactNode }> = ({ ring, id, children }) => {
  const { path } = useMap();
  const d = path(ringFeature(ring, id)) ?? "";
  return (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  );
};

/** Children drawn only on the land of the countries in `names`. */
export const LandClip: React.FC<{ names: string[]; id: string; children: React.ReactNode }> = ({ names, id, children }) => {
  const { path } = useMap();
  const ds = names.map((n) => country(n, "50m")).filter(Boolean).map((c) => path(c!) ?? "");
  return (
    <g>
      <defs><clipPath id={id}>{ds.map((d, i) => <path key={i} d={d} />)}</clipPath></defs>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  );
};

/** One beat on the map: the frame, the camera, the map with its colours, the pieces on it, then the screen layer. */
export const MapStage: React.FC<{
  p: SceneProps; look?: Look; cam?: Cam; colors?: Record<string, Fill>; hide?: string[]; children?: React.ReactNode; screen?: React.ReactNode;
  political?: number;
  /** arrive on a whip (study rule map-whip-transition): around frame `at` the map pans in from `lon` degrees away,
   * blurred, zooming out and back */
  whip?: { at: number; lon: number; dir?: 1 | -1 };
}> = ({ p, look, cam: camIn, colors = {}, hide, children, screen, political = 0.3, whip }) => {
  const m = motion(p);
  const P = params(p);
  const W = p.tl.width, H = p.tl.height;
  const cam = camIn ?? camOf(p, m);
  const serving = ((P.serving ?? []) as Lay[]).map((s) => ({ at: s.at ? m.at(s.at, 0) : -20, text: String(s.text ?? "") }));
  const now = servingAt(m.t, serving);
  const map = (c: LL, sc: number) => (
    <WorldMap w={W} h={H} kind="flat" center={c} scale={sc} lon0={P.lon0 ?? 0} look="vintage" political={political} sea={look?.sea ?? SEA}
      only={P.only} detail={P.detail ?? "50m"} colors={colors} hide={hide}>
      <SeaMarks gap={170} />
      {children}
    </WorldMap>
  );
  return (
    <Stage p={p} bg={look?.sea ?? SEA} vignette={0.3}>
      <View zoom={1.01 + m.wave(140, 0.006)}>
        {whip ? (
          <MapWhip at={whip.at} dur={16} dir={whip.dir ?? 1} zoomOn="map">
            {(k: number, z: number) => map([cam.c[0] - whip.lon * (1 - k), cam.c[1]], cam.s * z)}
          </MapWhip>
        ) : map(cam.c, cam.s)}
      </View>
      {look ? <rect x={0} y={0} width={W} height={H} fill={look.tint} opacity={look.tintO} style={{ mixBlendMode: "multiply" }} data-probe="skip" /> : null}
      {screen}
      {now.text ? <Counter W={W} text={now.text} flip={now.flip} /> : null}
      <SourceLine p={p} />
    </Stage>
  );
};

const Atlas: React.FC<SceneProps> = (p) => <MapStage p={p} />;
export default Atlas;
