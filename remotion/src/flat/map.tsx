/**
 * Maps on the flat kit (multi-channel plan: the geography channel, 2026-11-17). Country outlines are
 * Natural Earth's (public domain) via world-atlas; they are drawn in the house style: an ink outline,
 * flat fills, one painted shadow, labels in Poppins. Borders are shown as Natural Earth draws them (as
 * controlled); a video about a disputed border follows that country's official map or leaves the
 * region out (channels/geography-maps-geopolitical-mysteries/profile.md).
 *
 *   <WorldMap>   the map: a projection framed on countries or a point, every country drawn, some coloured
 *   <MapLabel>   a place name pinned to a longitude/latitude: rises in, an underline sweeps under it; `hit`, `out`
 *   <MapPin>     a pin that falls, lands with a squash, a bounce and a ripple, then bobs; `hit` hops it, `out`
 *   <MapRoute>   a dashed route drawn along great circles as `k` goes 0 → 1, a glowing head on its tip, dashes marching
 *   <Lift>       one country's own shape laid over another place at the same scale (Chile over India)
 *
 * A country a line is about is highlighted with `colors[name].trace` (owner, 2026-11-19: "the borders
 * should be highlighted in an animated way, like lines rounding and completing over the corners"): a
 * bright line with a glowing head runs round its border and closes. `colors[name].flag` sets the whole flag,
 * true to its 3:2 shape, inside the country as big as fits, over its colour (owner, same day: first "cover
 * the map of country with flag", then, on the stills: "better to color and fit the flag inside so that the
 * flag appears correct").
 *
 * Everything is a pure function of its props: pass times from `motion(p)` (the kit), never Date or random.
 */
import React, { createContext, useContext, useId, useMemo } from "react";
import { geoArea, geoAzimuthalEqualArea, geoCentroid, geoDistance, geoGraticule, geoInterpolate, geoMercator, geoNaturalEarth1, geoOrthographic, geoPath, geoRotation, type GeoProjection } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import world110 from "world-atlas/countries-110m.json";
import world50 from "world-atlas/countries-50m.json";

import { INK, STROKE, shade, useKeepIn } from "./kit";
import { textWidth } from "../design/fit";
import { FlagArt, RATIO, hasFlag } from "./flags";
import { ImpactRing, life, sinceOf, useClock } from "./life";


type Country = Feature<Geometry, { name: string }>;

const cache = new Map<string, Country[]>();

/** Every country's outline: 110m for the whole world, 50m when zoomed in on a region. */
export function countries(detail: "110m" | "50m" = "110m"): Country[] {
  const hit = cache.get(detail);
  if (hit) return hit;
  const topo = (detail === "50m" ? world50 : world110) as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
  const fc = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>;
  cache.set(detail, fc.features);
  return fc.features;
}

/** A country by its Natural Earth name ("Chile", "India", "Gambia", "Bosnia and Herz."), or a region of one
 * (`REGIONS`: "Alaska"). */
export function country(name: string, detail: "110m" | "50m" = "50m"): Country | undefined {
  const n = name.toLowerCase();
  return countries(detail).find((c) => c.properties.name.toLowerCase() === n) ?? region(name, detail);
}

/**
 * Regions Natural Earth keeps inside a country, cut out of it by where each of its polygons lies (2026-12-06,
 * v-20261206-11: Alaska sold by Russia needs Alaska on its own). A region works wherever a country name does:
 * `colors` (fill, trace, flag, lift…), `only`, `Lift`, `Slide`; it is drawn over its country, which stays whole.
 */
export const REGIONS: Record<string, { of: string; keep: (lon: number, lat: number) => boolean }> = {
  // the mainland, the panhandle and the islands, the Aleutians past the date line included; not Washington's islands
  alaska: { of: "United States of America", keep: (lon, lat) => lat > 51 && (lon < -129 || lon > 170) },
  // France's piece of South America, beside Brazil (v-20261212-11): its own flag and trace on a close shot
  "french guiana": { of: "France", keep: (lon, lat) => lon > -56 && lon < -50 && lat > 1 && lat < 7 },
  // Russia's piece on the Baltic between Poland and Lithuania (v-20261228-11): its own trace and lift on a close shot
  kaliningrad: { of: "Russia", keep: (lon, lat) => lon > 19 && lon < 23 && lat > 54 && lat < 55.6 },
  // Canada's pieces that joined on their own (v-20261222-11): the islands north of the mainland (Britain's 1880
  // transfer; the mainland's own polygon averages about 60°N, every Arctic island above 61.5°N), and the island of
  // Prince Edward Island (Cape Breton's polygon lies east of -61.9)
  "canadian arctic islands": { of: "Canada", keep: (_lon, lat) => lat > 61.5 },
  "prince edward island": { of: "Canada", keep: (lon, lat) => lon > -64.6 && lon < -61.9 && lat > 45.9 && lat < 47.2 },
  // the island of Newfoundland (Labrador is on the mainland's polygon: cut it with a ring)
  "newfoundland island": { of: "Canada", keep: (lon, lat) => lon > -59.6 && lon < -52 && lat > 46.5 && lat < 51.8 },
  // Indonesia's half of the island of New Guinea (v-20261223-12): with "Papua New Guinea" it makes the whole island
  "western new guinea": { of: "Indonesia", keep: (lon, lat) => lon > 130.5 && lat < -0.2 && lat > -9.5 },
};
const regionCache = new Map<string, Country | null>();
export function region(name: string, detail: "110m" | "50m" = "50m"): Country | undefined {
  const key = `${name.toLowerCase()}|${detail}`;
  if (regionCache.has(key)) return regionCache.get(key) ?? undefined;
  const r = REGIONS[name.toLowerCase()];
  const of = r ? countries(detail).find((c) => c.properties.name.toLowerCase() === r.of.toLowerCase()) : undefined;
  let out: Country | null = null;
  if (r && of && (of.geometry.type === "MultiPolygon" || of.geometry.type === "Polygon")) {
    const polys = of.geometry.type === "Polygon" ? [of.geometry.coordinates] : of.geometry.coordinates;
    const kept = polys.filter((poly) => {
      const ring = poly[0] ?? [];
      if (!ring.length) return false;
      const lon = ring.reduce((a, p) => a + p[0]!, 0) / ring.length, lat = ring.reduce((a, p) => a + p[1]!, 0) / ring.length;
      return r.keep(lon, lat);
    });
    const nice = name.replace(/(^|\s)\S/g, (c) => c.toUpperCase());   // "French Guiana", as the colors key is written
    if (kept.length) out = { type: "Feature", id: `region-${name.toLowerCase()}`, properties: { name: nice }, geometry: { type: "MultiPolygon", coordinates: kept } };
  }
  regionCache.set(key, out);
  return out ?? undefined;
}

type Ctx = { proj: GeoProjection; path: ReturnType<typeof geoPath>; /** a globe's facing point: a place over its horizon is hidden */ front?: [number, number] };
/** Shared with india.tsx, so MapLabel, MapPin and MapRoute work on the India map too. */
export const MapCtx = createContext<Ctx | null>(null);
/** The map's projection, for drawing anything else at a longitude/latitude (characters, signs). */
export const useMap = (): Ctx => {
  const c = useContext(MapCtx);
  if (!c) throw new Error("useMap() outside <WorldMap>");
  return c;
};
/** [lon, lat] → [x, y] on the current map (or null when it falls behind the projection). */
export const useAt = () => {
  const { proj, front } = useMap();
  // on a globe a pin or label on the far side would show through the ball: it is over the horizon, so null
  return (lonlat: [number, number]) => (front && geoDistance(lonlat, front) > Math.PI / 2 - 0.02 ? null : (proj(lonlat) as [number, number] | null));
};

export type Fill = {
  fill: string; k?: number; outline?: string;
  /** made on screen (2026-11-18, owner: "maps are already there, not made on the spot"): the outline draws
   * itself 0 -> 1, the fill following over the last part */
  draw?: number;
  /** the colour paints in from `from` ([lon, lat], else the country's middle) as a growing brush, 0 -> 1 */
  paint?: number; from?: [number, number];
  /** the country rises off the map with a shadow under it, 0 -> 1 */
  lift?: number;
  /** a bright line runs round the border and closes as `trace` goes 0 -> 1, a glowing head on
   * its tip; at 1 the border stays lit. `traceColor` (default warm yellow) sets its colour */
  trace?: number; traceColor?: string;
  /** the country's flag (a name the flag table has, usually its own): the whole flag at 3:2, fitted inside the
   * country as big as it goes (at least 90 px wide), over `fill`; grows in with the country. A flag the table
   * lacks: just `fill` */
  flag?: string;
};

/**
 * The map, drawn inside the kit's <Stage>/<View>. `fit` frames those countries (or `center` + `scale`
 * frames a point); `colors` paints countries (k 0 -> 1 fades the colour in from the land colour, so a
 * recolour lands on a word; `draw`, `paint` and `lift` make it on screen); everything else is plain land.
 * `look="vintage"` (the geography channel, from its references): parchment land with relief and paper
 * grain anchored to the map (they move and scale with it), coast rings in the sea, brown ink borders.
 */
export const WorldMap: React.FC<{
  w: number; h: number;
  /** frame these countries with `pad` pixels around them */
  fit?: string[]; pad?: number;
  /** or frame a point at a scale (pixels per radian) */
  center?: [number, number]; scale?: number;
  /** the map's central meridian (default 0): a map centred across the date line (the Bering Strait, the Pacific)
   * keeps Russia and Alaska whole; `center` stays in real [lon, lat] (v-20261127-12) */
  lon0?: number;
  /** "world" (Natural Earth projection), "flat" (Mercator, for a region) or "polar" (azimuthal equal-area
   * looking straight down on the South Pole, the sea filling the frame; `lon0` is the meridian pointing up;
   * Antarctica's claim slices, v-20261128-11); "arctic" the same looking down on the North Pole, `lon0` pointing
   * down (Canada and Europe on one equal-area map, v-20261207-12); or "globe" (the Earth as a ball hanging in space, lit from the
   * top left with a dark rim and a thin blue atmosphere: the face toward the camera is [`center`[0] + `lon0`,
   * `center`[1]] (default [0, 20]), `scale` its radius in px (default 42% of the width); **turn it by moving `lon0`
   * with `m.t`** — the way to show the Earth spinning, slowing or stopping, never a flat map panned sideways
   * (owner, 2026-12-06, v-20261206-12: "showing earth spinner in the flat map is very bad")) */
  kind?: "world" | "flat" | "polar" | "arctic" | "globe";
  look?: "flat" | "vintage";
  /** a political map (the references, 2026-11-18: "include border lines, country colour wherever
   * required"): every country its own muted tone at this strength (0 plain land .. 1 full), dark ink
   * borders, and its name written at its middle when `names` is on */
  political?: number;
  names?: boolean | string[];
  land?: string; sea?: string; border?: string;
  colors?: Record<string, Fill>;
  /** names to leave out (a disputed region in a video that can't show it) */
  hide?: string[];
  /** draw only these countries (a regional map at 50m detail: drawing all ~240 every frame timed renders out) */
  only?: string[];
  detail?: "110m" | "50m";
  /** "polar"/"arctic" only: how far from the pole the map reaches, in degrees (default 75, i.e. down to 15°N on
   * "arctic"); 86 keeps India's southern tip on an arctic map (v-20261212-61) */
  clip?: number;
  /** "world" only: false fills past the map's rim with sea and draws no rim line, so a camera close on the far north
   * (Russia, Canada) can frame the place in the middle of a tall frame: past the pole reads as more Arctic sea
   * (2026-12-24, v-20261224-12) */
  rim?: boolean;
  children?: React.ReactNode;
}> = ({ w, h, fit, pad = 80, center, scale, lon0 = 0, clip = 75, kind = "world", look = "flat", political = 0, names = false, land: land0, sea: sea0, border, colors = {}, hide = [], only, detail, rim = true, children }) => {
  const vintage = look === "vintage";
  const land = land0 ?? (vintage ? "#e8d4a2" : "#e9dcc1");
  const sea = sea0 ?? (vintage ? "#5f9fae" : "#8ec5e0");
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const det = detail ?? (fit && fit.length <= 6 ? "50m" : "110m");
  const keep = only ? new Set(only.map((n) => n.toLowerCase())) : null;
  const base = keep ? countries(det).filter((c) => keep.has(c.properties.name.toLowerCase())) : countries(det);
  // a region (REGIONS) is drawn only when the video names it in `only` or `colors`, over its whole country
  const regionNames = Object.keys(REGIONS).filter((r) => keep?.has(r) || Object.keys(colors).some((k) => k.toLowerCase() === r));
  const all = regionNames.length ? [...base, ...regionNames.map((r) => region(r, det)).filter((c): c is Country => !!c)] : base;
  const proj = useMemo(() => {
    if (kind === "polar" || kind === "arctic") {
      // the South Pole in the middle, meridian `lon0` pointing up (arctic: the North Pole, `lon0` pointing down);
      // `center` is framed by moving the map under it
      const q = geoAzimuthalEqualArea().rotate([-lon0, kind === "arctic" ? -90 : 90, 0]).clipAngle(clip).scale(scale ?? w * 1.2).translate([w / 2, h / 2]);
      const framed = fit?.map((n) => all.find((c) => c.properties.name.toLowerCase() === n.toLowerCase())).filter((c): c is Country => !!c);
      if (framed?.length) q.fitExtent([[pad, pad], [w - pad, h - pad]], { type: "FeatureCollection", features: framed });
      else if (center) {
        const c = q(center);
        if (c) q.translate([w - c[0], h - c[1]]);
      }
      return q;
    }
    if (kind === "globe") {
      const face: [number, number] = [(center?.[0] ?? 0) + lon0, center?.[1] ?? 20];
      return geoOrthographic().rotate([-face[0], -face[1], 0]).clipAngle(90).scale(scale ?? w * 0.42).translate([w / 2, h / 2]);
    }
    const p = kind === "flat" ? geoMercator() : geoNaturalEarth1();
    if (lon0) p.rotate([-lon0, 0]);
    const framed = fit?.map((n) => all.find((c) => c.properties.name.toLowerCase() === n.toLowerCase())).filter((c): c is Country => !!c);
    if (framed?.length) p.fitExtent([[pad, pad], [w - pad, h - pad]], { type: "FeatureCollection", features: framed });
    else if (center) p.center(lon0 ? [((center[0] - lon0 + 540) % 360) - 180, center[1]] : center).scale(scale ?? w / 6.2).translate([w / 2, h / 2]);
    else p.fitExtent([[pad, pad], [w - pad, h - pad]], { type: "Sphere" });
    return p;
  }, [kind, fit?.join("|"), pad, center?.join(","), scale, lon0, clip, w, h, det]);   // eslint-disable-line react-hooks/exhaustive-deps
  const path = useMemo(() => geoPath(proj), [proj]);
  const hidden = new Set(hide.map((n) => n.toLowerCase()));
  const ink = border ?? (vintage ? "#4a3218" : INK);
  // a political map: each country its own tone (a stable pick by name), neighbours told apart by colour
  const TONES = ["#e3b56f", "#c9c27a", "#a8c48a", "#e29c78", "#c3a7cf", "#8fbfb0", "#e8cf86", "#d49aa6", "#b9b08c"];
  const toneOf = (name: string) => {
    let hsh = 0;
    for (const ch of name) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
    return TONES[hsh % TONES.length]!;
  };
  const baseOf = (name: string) => (political > 0 ? mix(land, toneOf(name), Math.min(1, political)) : land);
  const shown = all.filter((c) => !hidden.has(c.properties.name.toLowerCase()));
  const d = (c: Country) => path(c) ?? undefined;
  const fillOf = (c: Fill) => {
    const k = Math.max(0, Math.min(1, c.k ?? 1));
    return k >= 1 ? c.fill : mix(land, c.fill, k);
  };
  const sphere = path({ type: "Sphere" }) ?? undefined;
  // the textures are drawn in the map's own coordinates: anchored at [0, 0] and scaled with the map
  const anchor = proj([0, 0]) ?? [w / 2, h / 2];
  const ks = proj.scale() / 9000;
  const local = { x: -anchor[0] / ks, y: -anchor[1] / ks, w: w / ks, h: h / ks };
  const fxOf = (c: Country) => colors[c.properties.name] ?? colors[c.properties.name.toLowerCase()];
  const special = shown.filter((c) => fxOf(c));
  return (
    <MapCtx.Provider value={{ proj, path, front: kind === "globe" ? [(center?.[0] ?? 0) + lon0, center?.[1] ?? 20] : undefined }}>
      {vintage ? (
        <defs>
          <filter id={`grain${uid}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={7} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.16  0 0 0 0.55 0" />
          </filter>
          <filter id={`relief${uid}`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves={6} seed={3} result="n" />
            <feDiffuseLighting in="n" surfaceScale={11} diffuseConstant={1.15} lightingColor="#ffffff" result="lit">
              <feDistantLight azimuth={225} elevation={42} />
            </feDiffuseLighting>
            {/* shadows only, as a see-through brown layer: the headless renderer ignores blend modes, so an
                opaque lit layer would grey out every colour under it (2026-11-18) */}
            <feColorMatrix in="lit" type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.16  0 0 0 0 0.06  -0.42 -0.42 -0.42 0 1.12" />
          </filter>
          <clipPath id={`land${uid}`}>{shown.map((c) => <path key={`c${c.id ?? c.properties.name}`} d={d(c)} />)}</clipPath>
        </defs>
      ) : null}
      {kind === "globe" ? (() => {
        const [gx, gy] = proj.translate(), gr = proj.scale();
        return (
          <g>
            <defs>
              <radialGradient id={`atmo${uid}`} cx="50%" cy="50%" r="50%">
                <stop offset="88%" stopColor="#8fd3ff" stopOpacity={0.55} /><stop offset="100%" stopColor="#8fd3ff" stopOpacity={0} />
              </radialGradient>
              <clipPath id={`sph${uid}`}><path d={sphere} /></clipPath>
            </defs>
            <circle cx={gx} cy={gy} r={gr * 1.08} fill={`url(#atmo${uid})`} />
            <path d={sphere} fill={sea} stroke={INK} strokeWidth={STROKE} />
          </g>
        );
      })() : kind === "world" && rim ? <path d={sphere} fill={sea} stroke={INK} strokeWidth={STROKE} /> : <rect x={-w} y={-h} width={w * 3} height={h * 3} fill={sea} />}
      {vintage ? (
        <g clipPath={kind === "globe" ? `url(#sph${uid})` : undefined}>
          {/* rings of shallow water along every coast, like an old chart */}
          {[34, 18].map((sw, i) => (
            <g key={sw} opacity={i ? 0.3 : 0.18}>{shown.map((c) => <path key={`r${sw}${c.id ?? c.properties.name}`} d={d(c)} fill="none" stroke="#d8efe9" strokeWidth={sw * Math.min(2, Math.max(0.6, ks))} strokeLinejoin="round" />)}</g>
          ))}
        </g>
      ) : null}
      {/* the painted shadow under all land: one darker tone, offset down-right */}
      <g transform="translate(6,8)" opacity={vintage ? 0.22 : 0.35}>
        {shown.map((c) => <path key={`s${c.id ?? c.properties.name}`} d={d(c)} fill={shade(sea, -0.45)} />)}
      </g>
      {/* plain land first; a country with its own colour is drawn over it, made on screen */}
      {shown.map((c) => <path key={c.id ?? c.properties.name} d={d(c)} fill={baseOf(c.properties.name)} stroke={ink} strokeWidth={STROKE * (political > 0 ? 0.7 : vintage ? 0.35 : 0.45)} strokeLinejoin="round" />)}
      {special.map((c) => {
        const f = fxOf(c)!;
        const name = c.properties.name;
        const draw = f.draw === undefined ? 1 : Math.max(0, Math.min(1, f.draw));
        const paint = f.paint === undefined ? 1 : Math.max(0, Math.min(1, f.paint));
        const lift = Math.max(0, Math.min(1, f.lift ?? 0));
        const traceK = f.trace === undefined ? 0 : Math.max(0, Math.min(1, f.trace));
        const unseen = draw <= 0 || paint <= 0;   // the fill isn't made yet; a trace may already run round it
        if (unseen && traceK <= 0) return null;
        const outline = f.outline ?? ink;
        const fillK = f.draw === undefined ? 1 : Math.max(0, (draw - 0.55) / 0.45);
        const [[x0, y0], [x1, y1]] = path.bounds(c);
        const from = f.from ? proj(f.from) : null;
        const [px, py] = from ?? [(x0 + x1) / 2, (y0 + y1) / 2];
        const R = Math.max(Math.hypot(px - x0, py - y0), Math.hypot(px - x1, py - y1), Math.hypot(px - x0, py - y1), Math.hypot(px - x1, py - y0));
        const cid = `p${uid}${String(c.id ?? name).replace(/[^a-zA-Z0-9]/g, "")}`;
        const up = lift * 18;
        const flagName = f.flag && hasFlag(f.flag) ? f.flag : null;
        const trace = traceK;
        const tc = f.traceColor ?? "#ffd84a";
        const tw = STROKE * 2.2;
        return (
          <g key={`f${c.id ?? name}`}>
            {paint < 1 ? <defs><clipPath id={cid}><circle cx={px} cy={py} r={R * paint} /></clipPath></defs> : null}
            {lift > 0 ? <path d={d(c)} fill="#1d1a2b" opacity={0.3 * lift} transform={`translate(${8 * lift} ${10 + up * 0.4})`} /> : null}
            <g transform={`translate(0 ${-up})`}>
              {unseen ? null : <path d={d(c)} fill={fillOf(f)} opacity={fillK} clipPath={paint < 1 ? `url(#${cid})` : undefined} />}
              {unseen ? null : <path d={d(c)} fill="none" stroke={outline} strokeWidth={STROKE * 0.8} strokeLinejoin="round"
                pathLength={1} strokeDasharray={draw < 1 ? `${draw} 1` : undefined} />}
              {trace > 0 ? (
                <g data-probe="skip">
                  {/* the glow under the line, then the line, then its brighter head just behind the tip */}
                  <path d={d(c)} fill="none" stroke={tc} strokeOpacity={0.35} strokeWidth={tw * 2.6} strokeLinejoin="round" strokeLinecap="round"
                    pathLength={1} strokeDasharray={trace < 1 ? `${trace} 1` : undefined} />
                  <path d={d(c)} fill="none" stroke={tc} strokeWidth={tw} strokeLinejoin="round" strokeLinecap="round"
                    pathLength={1} strokeDasharray={trace < 1 ? `${trace} 1` : undefined} />
                  {trace < 1 ? (
                    <path d={d(c)} fill="none" stroke="#fffbe6" strokeWidth={tw * 1.7} strokeLinecap="round"
                      pathLength={1} strokeDasharray={`0.012 1`} strokeDashoffset={-Math.max(0, trace - 0.012)} />
                  ) : null}
                </g>
              ) : null}
            </g>
          </g>
        );
      })}
      {/* the relief over the land and over every painted country, so the colours sit on the old map */}
      {vintage ? (
        <g clipPath={`url(#land${uid})`}>
          <g transform={`translate(${anchor[0]} ${anchor[1]}) scale(${ks})`} opacity={0.9}>
            <rect x={local.x} y={local.y} width={local.w} height={local.h} filter={`url(#relief${uid})`} />
          </g>
        </g>
      ) : null}
      {vintage ? (
        <g clipPath={kind === "globe" ? `url(#sph${uid})` : undefined}>
          <g transform={`translate(${anchor[0]} ${anchor[1]}) scale(${ks})`} opacity={0.45}>
            <rect x={local.x} y={local.y} width={local.w} height={local.h} filter={`url(#grain${uid})`} />
          </g>
        </g>
      ) : null}
      {/* flags: the whole flag, true to its shape, as big as fits inside the country, over the colour and the map's
          texture so it stays crisp (owner, 2026-11-19: "color and fit the flag inside so that flag appears correct") */}
      {special.map((c) => {
        const f = fxOf(c)!;
        if (!f.flag || !hasFlag(f.flag)) return null;
        const draw = f.draw === undefined ? 1 : Math.max(0, Math.min(1, f.draw));
        const paint = f.paint === undefined ? 1 : Math.max(0, Math.min(1, f.paint));
        const k = Math.min(Math.max(0, Math.min(1, f.k ?? 1)), f.draw === undefined ? 1 : Math.max(0, (draw - 0.55) / 0.45), f.paint === undefined ? 1 : paint);
        if (k <= 0) return null;
        const box = flagBox(c, proj);
        if (!box) return null;
        const s = 0.6 + 0.4 * Math.min(1, k * 1.4);   // grows in as the country is made
        const fw = box.w * s, fh = fw / RATIO, up = Math.max(0, Math.min(1, f.lift ?? 0)) * 18;
        // kept whole inside the frame when the camera is close in on a big country (Greenland at a push-in)
        const clampX = (v: number) => Math.min(Math.max(v, 24), w - fw - 24), clampY = (v: number) => Math.min(Math.max(v, 24), h - fh - 24);
        const onScreen = box.x >= 0 && box.x <= w && box.y >= 0 && box.y <= h;   // a country off the frame keeps its flag off it too
        const x = onScreen && fw < w - 48 ? clampX(box.x - fw / 2) : box.x - fw / 2, y = onScreen && fh < h - 48 ? clampY(box.y - fh / 2 - up) : box.y - fh / 2 - up;
        return (
          <g key={`flag${c.id ?? c.properties.name}`} opacity={Math.min(1, k * 1.6)}>
            <rect x={x + fw * 0.04} y={y + fh * 0.06} width={fw} height={fh} fill="#1d1a2b" opacity={0.3} />
            <FlagArt name={f.flag} x={x} y={y} w={fw} h={fh} wave={false} />
            <rect x={x} y={y} width={fw} height={fh} fill="none" stroke={INK} strokeWidth={Math.max(3, Math.min(STROKE * 0.7, fw * 0.025))} />
          </g>
        );
      })}
      {kind === "globe" ? (() => {
        const [gx, gy] = proj.translate(), gr = proj.scale();
        return (
          <g data-probe="skip">
            <defs>
              <radialGradient id={`lit${uid}`} cx="36%" cy="30%" r="75%">
                <stop offset="0%" stopColor="#fffbe8" stopOpacity={0.28} /><stop offset="45%" stopColor="#ffffff" stopOpacity={0} />
                <stop offset="82%" stopColor="#0b1230" stopOpacity={0.3} /><stop offset="100%" stopColor="#0b1230" stopOpacity={0.62} />
              </radialGradient>
            </defs>
            <circle cx={gx} cy={gy} r={gr} fill={`url(#lit${uid})`} />
          </g>
        );
      })() : null}
      {names ? shown.filter((c) => !fxOf(c) && (names === true || names.includes(c.properties.name))).map((c) => {
        const [x, y] = path.centroid(c);
        const [[x0, y0], [x1, y1]] = path.bounds(c);
        // a Short keeps names out of the top bar, the right-edge buttons and the captions; a long frame only out of its captions
        const nz = h > w ? { x0: 60, x1: w - 160, y0: 200, y1: h - 600 } : { x0: 60, x1: w - 60, y0: 60, y1: h * 0.84 - 40 };
        if (!isFinite(x) || x < nz.x0 || x > nz.x1 || y < nz.y0 || y > nz.y1 || x1 - x0 < 160 || y1 - y0 < 60) return null;
        return <text key={`n${c.id ?? c.properties.name}`} x={x} y={y} fontFamily="Poppins" fontWeight={700} fontSize={36} letterSpacing={4} textAnchor="middle"
          dominantBaseline="middle" fill={shade(ink, 0.15)} opacity={0.7} data-probe="skip">{c.properties.name.toUpperCase()}</text>;
      }) : null}
      {children}
    </MapCtx.Provider>
  );
};

/** A place name at [lon, lat], Poppins with an ink halo so it reads over any land. As `k` goes 0 → 1 it rises a few
 * px into place with a slight overshoot and fades in, and an underline sweeps under it and fades (when `k` is a
 * `m.pop`, or `enter` is given); `type` writes it letter by letter instead. `hit` (a word's frame) punches it and
 * flashes a glow, `out` shrinks it away; it bobs a pixel or two while it waits (`idle={false}` holds it still). At rest
 * it is exactly `size`. */
export const MapLabel: React.FC<{ at: [number, number]; text: string; size?: number; fill?: string; k?: number; dy?: number; type?: number; hit?: number; out?: number; idle?: boolean; enter?: number; underline?: boolean }> = ({
  at, text, size = 42, fill = "#ffffff", k = 1, dy = 0, type, hit, out, idle = true, enter, underline = true,
}) => {
  const xy0 = useAt()(at);
  const { t, fps } = useClock();
  const keepIn = useKeepIn();
  if (!xy0 || k <= 0) return null;
  // a name cut by the frame's edge slides in just far enough to be read whole (from KEEP_IN_SINCE)
  const [kx, ky] = keepIn(xy0[0], xy0[1] + dy, textWidth(text, size, false) / 2 + size * 0.1, size * 0.6);
  const xy: [number, number] = [xy0[0] + kx, xy0[1] + ky];
  // `type` writes the name on letter by letter (0 -> 1); the rest of the word holds its place, unseen
  const n = type === undefined ? text.length : Math.round(text.length * Math.max(0, Math.min(1, type)));
  if (n <= 0) return null;
  const L = life(t, fps, { k, enter, hit, out, idle: idle ? 0.5 : 0, seed: text, punch: 0.12 });
  if (L.o <= 0.001) return null;
  const x = xy[0], y = xy[1] + dy;
  const rise = (1 - Math.min(1.15, k)) * size * 0.35;           // up from below, past its place by a hair, back
  const grow = type === undefined ? 0.8 + 0.2 * Math.min(1, k) : 1;
  const sc = grow * L.pop;                                       // no breath: the resting size stays exactly `size`
  // the underline: swept on just after it arrives, then gone; swept again on `hit`
  const since = enter !== undefined ? t - enter : sinceOf(k);
  let line = 0, lineO = 0;
  if (underline && since !== undefined) {
    line = Math.max(0, Math.min(1, (since - fps * 0.08) / (fps * 0.3)));
    lineO = 1 - Math.max(0, Math.min(1, (since - fps * 0.6) / (fps * 0.25)));
  }
  if (underline && hit !== undefined && t >= hit && t < hit + fps * 0.9) {
    const h = t - hit;
    line = Math.min(1, h / (fps * 0.2));
    lineO = 1 - Math.max(0, Math.min(1, (h - fps * 0.5) / (fps * 0.4)));
  }
  const tw = textWidth(text, size, false);
  const ly = y + size * 0.58;
  return (
    <g transform={`translate(${x} ${y + rise + L.dy}) scale(${sc}) rotate(${L.rot * 0.5}) translate(${-x} ${-y})`} opacity={Math.min(1, k * 2) * L.o}>
      {line > 0 && lineO > 0 ? (
        <g data-probe="skip" opacity={lineO}>
          <line x1={x - tw / 2} y1={ly} x2={x - tw / 2 + tw * EASE_OUT(line)} y2={ly} stroke={INK} strokeWidth={size * 0.08 + 5} strokeLinecap="round" />
          <line x1={x - tw / 2} y1={ly} x2={x - tw / 2 + tw * EASE_OUT(line)} y2={ly} stroke={fill} strokeWidth={size * 0.08} strokeLinecap="round" />
        </g>
      ) : null}
      <text x={x} y={y} fontFamily="Poppins" fontWeight={800} fontSize={size} textAnchor="middle" dominantBaseline="middle"
        fill={fill} stroke={INK} strokeWidth={size * 0.16} paintOrder="stroke"
        style={L.bump > 0.01 ? { filter: `drop-shadow(0 0 ${size * 0.35 * L.bump}px ${fill})` } : undefined}>
        {text.slice(0, n)}<tspan opacity={0}>{text.slice(n)}</tspan>
      </text>
    </g>
  );
};

const EASE_OUT = (v: number) => 1 - Math.pow(1 - v, 3);

/** A pin that falls onto [lon, lat] as `k` goes 0 → 1: it accelerates down over a growing contact shadow, lands with
 * a squash and two small bounces and sends a ripple across the map, then bobs a pixel or two. `hit` (a word's frame)
 * hops it with another ripple; `out` shrinks it away; `idle={false}` holds it still. */
export const MapPin: React.FC<{ at: [number, number]; k?: number; color?: string; r?: number; hit?: number; out?: number; idle?: boolean; enter?: number }> = ({
  at, k = 1, color = "#e8453c", r = 22, hit, out, idle = true, enter,
}) => {
  const xy = useAt()(at);
  const { t, fps } = useClock();
  if (!xy || k <= 0) return null;
  const L = life(t, fps, { k, enter, out, idle: 0 });
  if (L.o <= 0.001) return null;
  const since = L.since;
  const H = 140 + r * 2;                  // the height it falls from
  const F = Math.max(3, fps * 0.22);      // frames to fall
  // fall: 0 up high .. 1 on the map; u: frames since it touched down (-1 while falling)
  let fall: number, u: number;
  if (since !== undefined) { fall = Math.min(1, Math.max(0, since / F)) ** 2; u = since >= F ? since - F : -1; }
  else { fall = Math.min(1, k) ** 2.2; u = k >= 0.999 ? 1e6 : -1; }
  const s = r / 22;
  let hop = 0, sx = 1, sy = 1;
  if (u < 0) { sy = 1 + 0.16 * fall; sx = 1 - 0.07 * fall; }   // stretched by speed
  else {
    const B1 = fps * 0.2, B2 = fps * 0.13, C = fps * 0.1;
    if (u < B1) hop = 16 * s * Math.sin((Math.PI * u) / B1);
    else if (u < B1 + B2) hop = 5 * s * Math.sin((Math.PI * (u - B1)) / B2);
    const sq = u < C ? 0.28 * (1 - u / C) : u >= B1 && u < B1 + C * 0.8 ? 0.1 * (1 - (u - B1) / (C * 0.8)) : 0;
    sx = 1 + sq; sy = 1 - sq;
  }
  // a hop on its word
  let hitRing = 0;
  if (hit !== undefined && t >= hit) {
    const h = t - hit, HP = fps * 0.3, A = fps * 0.07;
    if (h < A) { sx *= 1 + 0.15 * (1 - h / A); sy *= 1 - 0.15 * (1 - h / A); }
    else if (h < A + HP) { hop += 26 * s * Math.sin((Math.PI * (h - A)) / HP); sy *= 1 + 0.08 * Math.sin((Math.PI * (h - A)) / HP); }
    else if (h < A + HP + fps * 0.08) { const q = 1 - (h - A - HP) / (fps * 0.08); sx *= 1 + 0.15 * q; sy *= 1 - 0.15 * q; }
    if (h >= A + HP && h < A + HP + fps * 0.5) hitRing = (h - A - HP) / (fps * 0.5);
  }
  // waiting: a tiny bob (it only ever lifts, the tip stays on its place)
  if (idle && u > fps * 0.5) {
    const ph = ((xy[0] * 7 + xy[1] * 3) % 100) / 100 * Math.PI * 2;
    hop += 2.5 * s * Math.min(1, (u - fps * 0.5) / (fps * 0.4)) * (0.5 + 0.5 * Math.sin((Math.PI * 2 * t) / (fps * 2.3) + ph));
  }
  const landRing = u >= 0 && u < fps * 0.5 ? u / (fps * 0.5) : 0;
  const lift = (1 - fall) * H + hop;
  const op = (since !== undefined ? Math.min(1, since / Math.max(1, fps * 0.08)) : Math.min(1, k * 3)) * L.o;
  const shadow = (0.35 + 0.65 * fall) * (1 - Math.min(0.5, hop / (r * 3)));
  return (
    <g opacity={op}>
      <ellipse cx={xy[0]} cy={xy[1] + 2} rx={r * 0.75 * shadow} ry={r * 0.24 * shadow} fill={INK} opacity={0.3 * shadow} />
      {landRing > 0 ? <ImpactRing x={xy[0]} y={xy[1]} r={r * 1.1} p={landRing} color="#ffffff" flat={0.38} width={5} /> : null}
      {hitRing > 0 ? <ImpactRing x={xy[0]} y={xy[1]} r={r * 1.1} p={hitRing} color={color} flat={0.38} width={5} /> : null}
      <g transform={`translate(${xy[0]},${xy[1] - lift}) scale(${sx * L.pop} ${sy * L.pop})`}>
        <path d={`M0,0 C${-r},${-r * 1.4} ${-r},${-r * 2.6} 0,${-r * 2.6} C${r},${-r * 2.6} ${r},${-r * 1.4} 0,0 Z`} fill={color} stroke={INK} strokeWidth={STROKE * 0.7} />
        <circle cx={0} cy={-r * 1.75} r={r * 0.38} fill="#ffffff" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

/** A route along great circles through `via` ([lon, lat] stops), drawn up to `k` (0 → 1); `mover` rides its tip.
 * While it draws, a glowing head leads it with a soft glow trailing behind; its dashes march slowly along it. */
export const MapRoute: React.FC<{ via: [number, number][]; k?: number; color?: string; width?: number; dash?: boolean; mover?: (x: number, y: number, angle: number) => React.ReactNode }> = ({
  via, k = 1, color = "#ffffff", width = 10, dash = true, mover,
}) => {
  const at = useAt();
  const { t } = useClock();
  const pts = useMemo(() => {
    const out: [number, number][] = [];
    for (let i = 0; i < via.length - 1; i++) {
      const f = geoInterpolate(via[i]!, via[i + 1]!);
      for (let s = 0; s <= 40; s++) out.push(f(s / 40) as [number, number]);
    }
    return out;
  }, [via.map((v) => v.join(",")).join(";")]);   // eslint-disable-line react-hooks/exhaustive-deps
  const xy = pts.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  const n = Math.max(2, Math.round(xy.length * Math.max(0, Math.min(1, k))));
  const shown = xy.slice(0, n);
  if (shown.length < 2) return null;
  const d = shown.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const [a, b] = [shown[shown.length - 2]!, shown[shown.length - 1]!];
  const drawing = k > 0 && k < 1;
  // the glow trailing the head: the last stretch of the line, brighter towards the tip
  const tail = (frac: number) => {
    const m = Math.max(2, Math.round(xy.length * frac));
    return shown.slice(-m).map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  };
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? `${width * 2.2} ${width * 1.6}` : undefined}
        strokeDashoffset={dash ? -((t * width * 0.15) % (width * 3.8)) : undefined} />
      {drawing ? (
        <g data-probe="skip">
          <path d={tail(0.1)} fill="none" stroke={color} strokeOpacity={0.3} strokeWidth={width * 2.4} strokeLinecap="round" strokeLinejoin="round" />
          <path d={tail(0.04)} fill="none" stroke={color} strokeOpacity={0.4} strokeWidth={width * 2.4} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={b[0]} cy={b[1]} r={width * 1.7} fill={color} opacity={0.35} />
          <circle cx={b[0]} cy={b[1]} r={width * 0.8} fill="#ffffff" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {mover ? mover(b[0], b[1], (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI) : null}
    </g>
  );
};

/**
 * One country's own shape laid over another place at the true scale of the map (an equal-area
 * projection centred on the country, drawn at the map's scale): the Chile-over-India comparison.
 * `k` slides it from its home (0) to `to` (1).
 * Shape overlay comparison: when comparing an area's size to a familiar country or city, slide the secondary
 * vector polygon over the base one with a transparent overlay (`fill` with alpha, or `flag` + `flagK`), so
 * both outlines read at once (study rule geographic-comparison-overlay).
 */
export const Lift: React.FC<{ name: string; to: [number, number]; k?: number; fill?: string; rot?: number; label?: string; flag?: string; flagK?: number; sx?: number }> = ({ name, to, k = 1, fill = "#e8453c", rot = 0, label, flag, flagK = 1, sx = 1 }) => {
  const { proj } = useMap();
  const c = country(name);
  if (!c) return null;
  const home = geoCentroid(c);
  const t = Math.max(0, Math.min(1, k));
  const here = [home[0] + (to[0] - home[0]) * t, home[1] + (to[1] - home[1]) * t] as [number, number];
  const xy = proj(here);
  if (!xy) return null;
  const own = geoAzimuthalEqualArea().rotate([-home[0], -home[1]]).scale(proj.scale()).translate([0, 0]);
  const d = geoPath(own)(c) ?? undefined;
  return (
    <g transform={`translate(${xy[0]},${xy[1]}) rotate(${rot}) scale(${sx},1)`}>
      <path d={d} fill={shade(fill, -0.35)} transform="translate(8,10)" opacity={0.5} />
      <path d={d} fill={fill} stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
      {flag && flagK > 0 ? <LiftFlag d={d} flag={flag} k={flagK} /> : null}
      {label ? <text x={0} y={0} fontFamily="Poppins" fontWeight={800} fontSize={44} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={7} paintOrder="stroke">{label}</text> : null}
    </g>
  );
};

/** A lifted country's whole flag, covering its outline and clipped to it (`flag` on `Lift`, 2026-11-26, v-20261126-62). */
const LiftFlag: React.FC<{ d?: string; flag: string; k: number }> = ({ d, flag, k }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (!d) return null;
  const nums = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const xs = nums.filter((_, i) => i % 2 === 0), ys = nums.filter((_, i) => i % 2 === 1);
  if (!xs.length) return null;
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return (
    <g opacity={Math.max(0, Math.min(1, k))}>
      <defs><clipPath id={`lf${uid}`}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#lf${uid})`}><FlagArt name={flag} x={x0} y={y0} w={x1 - x0} h={y1 - y0} cover /></g>
      <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
    </g>
  );
};

/**
 * Where a flag sits inside a country: the biggest 3:2 rectangle found inside its main land, in degrees (found once
 * per country, then projected each frame). A grid of candidate centres inside the outline, each grown by halving
 * until the rectangle's edges leave the land or a coastline vertex falls inside it.
 */
type GeoRect = { lon: number; lat: number; hw: number; hh: number };
const fitCache = new Map<string, GeoRect | null>();
function fitFlag(c: Country): GeoRect | null {
  const key = `${c.properties.name}|${c.geometry.type}|${JSON.stringify(c.geometry).length}`;
  if (fitCache.has(key)) return fitCache.get(key)!;
  const g = mainland(c).geometry;
  if (g.type !== "Polygon") { fitCache.set(key, null); return null; }
  const ring = g.coordinates[0]! as [number, number][];
  const lat0 = ring.reduce((a, p) => a + p[1], 0) / ring.length;
  const kx = Math.cos((lat0 * Math.PI) / 180);
  const pts = ring.map(([lo, la]) => [lo * kx, la] as [number, number]);   // roughly equal-area flat coordinates
  const step = Math.max(1, Math.floor(pts.length / 500));
  const verts = pts.filter((_, i) => i % step === 0);
  const inside = (x: number, y: number) => {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i]!, [xj, yj] = pts[j]!;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const fits = (cx: number, cy: number, s: number) => {
    const hw = 1.5 * s, hh = s;
    for (let t = 0; t <= 4; t++) {
      const u = -1 + t / 2;
      if (!inside(cx + u * hw, cy - hh) || !inside(cx + u * hw, cy + hh) || !inside(cx - hw, cy + u * hh) || !inside(cx + hw, cy + u * hh)) return false;
    }
    for (const [vx, vy] of verts) if (Math.abs(vx - cx) < hw && Math.abs(vy - cy) < hh) return false;
    return true;
  };
  let best: { x: number; y: number; s: number } | null = null;
  const N = 14, maxS = Math.min((x1 - x0) / 3, (y1 - y0) / 2);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const cx = x0 + ((i + 0.5) / N) * (x1 - x0), cy = y0 + ((j + 0.5) / N) * (y1 - y0);
    if (!inside(cx, cy)) continue;
    let lo = 0, hi = maxS;
    if (best && !fits(cx, cy, best.s)) continue;   // can't beat the best so far
    for (let it = 0; it < 10; it++) { const mid = (lo + hi) / 2; if (fits(cx, cy, mid)) lo = mid; else hi = mid; }
    if (!best || lo > best.s) best = { x: cx, y: cy, s: lo };
  }
  const out = best && best.s > 0 ? { lon: best.x / kx, lat: best.y, hw: (1.5 * best.s) / kx, hh: best.s } : null;
  fitCache.set(key, out);
  return out;
}

/** The flag's centre and width on screen: its fitted rectangle projected, kept 3:2, never under a readable size. */
function flagBox(c: Country, proj: GeoProjection): { x: number; y: number; w: number } | null {
  const r = fitFlag(c);
  const at = r ? proj([r.lon, r.lat]) : proj(geoCentroid(mainland(c)));
  if (!at) return null;
  let w = 90;
  if (r) {
    const L = proj([r.lon - r.hw, r.lat]), R = proj([r.lon + r.hw, r.lat]), T = proj([r.lon, r.lat + r.hh]), B = proj([r.lon, r.lat - r.hh]);
    if (L && R && T && B) w = Math.min(Math.abs(R[0] - L[0]), Math.abs(B[1] - T[1]) * RATIO) * 0.92;
  }
  return { x: at[0], y: at[1], w: Math.min(Math.max(w, 90), 640) };   // a thin country still gets a flag you can read
}

/** A country's largest piece of land (by area on the globe): the USA's lower 48, mainland France, Chile without its islands. */
function mainland(c: Country): Country {
  const g = c.geometry;
  if (g.type !== "MultiPolygon") return c;
  let best = g.coordinates[0]!, area = -1;
  for (const poly of g.coordinates) {
    const a = geoArea({ type: "Polygon", coordinates: poly });
    if (a > area) { area = a; best = poly; }
  }
  return { ...c, geometry: { type: "Polygon", coordinates: best } };
}

/** A blend of two hex colours (a recolour landing on a word). */
function mix(a: string, b: string, k: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, "0")).join("")}`;
}

/** Every coordinate of a geometry passed through `f` (for `Slide`). */
function mapCoords(g: Geometry, f: (p: [number, number]) => [number, number]): Geometry {
  const ring = (r: number[][]) => r.map((p) => f([p[0]!, p[1]!]));
  if (g.type === "Polygon") return { type: "Polygon", coordinates: g.coordinates.map(ring) };
  if (g.type === "MultiPolygon") return { type: "MultiPolygon", coordinates: g.coordinates.map((poly) => poly.map(ring)) };
  return g;
}

/**
 * A country moved over the globe and redrawn by the map's own projection (2026-12-04, v-20261204-11, the true-size
 * Short): its shape is turned on the sphere so its centre runs along the great circle from home to `to` as `k` goes
 * 0 → 1, so on a Mercator map (`kind="flat"`) it shrinks or swells with latitude and shows its true size wherever it
 * lands (Greenland dragged down to the equator). `ghost` (0..1) leaves its home outline dashed behind it; `flag`
 * (+ `flagK`) fills it with its whole flag; `label` writes on its middle.
 */
export const Slide: React.FC<{ name: string; to: [number, number]; k?: number; fill?: string; flag?: string; flagK?: number; label?: string; labelSize?: number; ghost?: number; opacity?: number }> = ({
  name, to, k = 1, fill = "#e8453c", flag, flagK = 1, label, labelSize = 48, ghost = 0, opacity = 1,
}) => {
  const { proj } = useMap();
  const c = country(name);
  if (!c) return null;
  const home = geoCentroid(c);
  const t = Math.max(0, Math.min(1, k));
  const here = geoInterpolate(home, to)(t) as [number, number];
  const rHome = geoRotation([-home[0], -home[1]]);
  const rHere = geoRotation([-here[0], -here[1]]);
  const moved: Feature<Geometry> = { type: "Feature", properties: {}, geometry: mapCoords(c.geometry, (p) => rHere.invert(rHome(p)) as [number, number]) };
  const pathOf = geoPath(proj);
  const d = pathOf(moved) ?? undefined;
  const dHome = ghost > 0 ? pathOf(c) ?? undefined : undefined;
  const xy = proj(here);
  return (
    <g>
      {dHome ? <path d={dHome} fill="none" stroke="#ffffff" strokeWidth={STROKE * 1.1} strokeDasharray={`${STROKE * 3} ${STROKE * 2}`} opacity={Math.min(1, ghost) * 0.9} /> : null}
      <g opacity={opacity}>
        <path d={d} fill={shade(fill, -0.35)} transform="translate(8,10)" opacity={0.5} />
        <path d={d} fill={fill} stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
        {flag && flagK > 0 ? <LiftFlag d={d} flag={flag} k={flagK} /> : null}
      </g>
      {label && xy ? <text x={xy[0]} y={xy[1]} fontFamily="Poppins" fontWeight={800} fontSize={labelSize} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={7} paintOrder="stroke">{label}</text> : null}
    </g>
  );
};

/**
 * The map's grid of meridians and parallels every `step` degrees (2026-12-04, v-20261204-11): on a Mercator map the
 * parallels spread apart toward the poles, which is the stretch itself. `k` draws it on (0 → 1); `equator` draws the
 * equator thicker in `equatorColor`; `stretch` (0..1) tints the bands by how much the map stretches them (1 / cos lat).
 */
export const Graticule: React.FC<{ step?: number; k?: number; color?: string; width?: number; equator?: number; equatorColor?: string; stretch?: number; maxLat?: number }> = ({
  step = 15, k = 1, color = "#ffffff", width = 3, equator = 0, equatorColor = "#ffd84a", stretch = 0, maxLat = 80,
}) => {
  const { proj } = useMap();
  const g = useMemo(() => geoGraticule().step([step, step]).extentMajor([[-180, -maxLat - 0.01], [180, maxLat + 0.01]]).extentMinor([[-180, -maxLat], [180, maxLat]]), [step, maxLat]);
  const pathOf = geoPath(proj);
  const kk = Math.max(0, Math.min(1, k));
  if (kk <= 0 && equator <= 0 && stretch <= 0) return null;
  const bands: React.ReactNode[] = [];
  if (stretch > 0) {
    for (let lat = -maxLat; lat < maxLat; lat += step) {
      const mid = Math.abs(lat + step / 2);
      const s = 1 / Math.cos((mid * Math.PI) / 180);
      const a = proj([-179.9, lat]), b = proj([179.9, lat + step]);
      if (!a || !b) continue;
      const heat = Math.min(1, (s - 1) / 3);
      bands.push(<rect key={lat} x={Math.min(a[0], b[0])} y={Math.min(a[1], b[1])} width={Math.abs(b[0] - a[0])} height={Math.abs(b[1] - a[1])} fill="#e8453c" opacity={heat * 0.38 * Math.min(1, stretch)} />);
    }
  }
  const eq = equator > 0 ? pathOf({ type: "LineString", coordinates: [[-180, 0], [-90, 0], [0, 0], [90, 0], [180, 0]] }) : null;
  return (
    <g data-probe="skip">
      {bands}
      {kk > 0 ? <path d={pathOf(g()) ?? undefined} fill="none" stroke={color} strokeWidth={width} opacity={0.55 * kk} pathLength={1} strokeDasharray={`${kk} 1`} /> : null}
      {eq ? <path d={eq} fill="none" stroke={equatorColor} strokeWidth={width * 3} strokeDasharray={`${width * 5} ${width * 3}`} opacity={Math.min(1, equator)} /> : null}
    </g>
  );
};

/** The names of the countries whose middle lies in a box of longitudes and latitudes (for `Drift`: a plate's countries). */
export function countriesIn(lon: [number, number], lat: [number, number], detail: "110m" | "50m" = "110m"): string[] {
  return countries(detail).filter((c) => {
    const [x, y] = geoCentroid(c);
    return x >= lon[0] && x <= lon[1] && y >= lat[0] && y <= lat[1];
  }).map((c) => c.properties.name);
}

/**
 * A plate: several countries turned together over the globe (2026-12-04, v-20261204-12, Pangaea): one shared rotation
 * carries the point `from` along the great circle to `to` as `k` goes 0 → 1, so the countries keep their places on the
 * plate while it moves; drawn by the map's projection with an ink coast and a painted shadow. Hide the same names on
 * the `WorldMap` (`hide`) so they don't show twice. `fill` (or `fills` per name) colours them; `edge` draws a glowing
 * rim (0..1) round each country, for a plate on the move.
 */
export const Drift: React.FC<{ names: string[]; from: [number, number]; to: [number, number]; k?: number; fill?: string; fills?: Record<string, string>; edge?: number; edgeColor?: string; detail?: "110m" | "50m" }> = ({
  names, from, to, k = 1, fill = "#e3b56f", fills = {}, edge = 0, edgeColor = "#ffd84a", detail = "110m",
}) => {
  const { proj } = useMap();
  const t = Math.max(0, Math.min(1, k));
  const here = geoInterpolate(from, to)(t) as [number, number];
  const rFrom = geoRotation([-from[0], -from[1]]);
  const rHere = geoRotation([-here[0], -here[1]]);
  const pathOf = geoPath(proj);
  const set = new Set(names.map((n) => n.toLowerCase()));
  const list = countries(detail).filter((c) => set.has(c.properties.name.toLowerCase()));
  const ds = list.map((c) => ({
    name: c.properties.name,
    d: pathOf({ type: "Feature", properties: {}, geometry: mapCoords(c.geometry, (p) => rHere.invert(rFrom(p)) as [number, number]) } as Feature<Geometry>) ?? undefined,
  }));
  return (
    <g>
      {ds.map(({ name, d }) => <path key={`s${name}`} d={d} fill={INK} opacity={0.28} transform="translate(7,9)" />)}
      {ds.map(({ name, d }) => <path key={name} d={d} fill={fills[name] ?? fill} stroke={INK} strokeWidth={STROKE * 0.6} strokeLinejoin="round" />)}
      {edge > 0 ? ds.map(({ name, d }) => <path key={`e${name}`} d={d} fill="none" stroke={edgeColor} strokeWidth={STROKE * 1.4} opacity={Math.min(1, edge) * 0.8} strokeLinejoin="round" />) : null}
    </g>
  );
};

/** Where a point riding on a `Drift` plate (same `from`, `to`, `k`) ends up, [lon, lat]: a pin or label that moves with the plate. */
export function driftPoint(p: [number, number], from: [number, number], to: [number, number], k: number): [number, number] {
  const here = geoInterpolate(from, to)(Math.max(0, Math.min(1, k))) as [number, number];
  return geoRotation([-here[0], -here[1]]).invert(geoRotation([-from[0], -from[1]])(p)) as [number, number];
}
