/**
 * Shape play (2026-12-08, for the geography channel's `shape_play` Shorts only: "every part of this chicken is a real
 * country", "which country is almost a perfect circle"). A country's outline as a paper cut-out you can lift, turn and
 * place anywhere on the frame, drawn big (a close shot of the shape, never a small country on a world map):
 *
 *   <Cutout name="Italy" x={540} y={800} size={700} rot={-12} k={…} />       lifted off its map (inside a `WorldMap`, it
 *                                                                              starts at home and flies to x, y) or dropped in
 *   <Assemble pieces={[{ name, x, y, size, rot }, …]} k={…} />                 cut-outs flying in one by one to make a figure
 *   <OutlineTrace name="Chad" x={90} y={300} w={900} h={900} k={…} />          a country alone on a blank page, its outline
 *                                                                              traced on, then filled
 *   <CircleFit name="Zimbabwe" x={540} y={820} size={760} k={…} text={fig.round} />   the country with its best-fit circle
 *
 * Shapes are Natural Earth's (public domain) through map.tsx, each drawn in its own equal-area projection centred on it,
 * so it keeps its true shape. Pure functions of their props and the story clock; a figure only from params.
 */
import React, { useContext, useId, useMemo } from "react";
import { geoArea, geoAzimuthalEqualArea, geoCentroid, geoPath } from "d3-geo";
import type { Feature, Geometry } from "geojson";
import { INK, STROKE, shade } from "./kit";
import { ImpactRing, life, useClock } from "./life";
import { FlagArt } from "./flags";
import { MapCtx, country } from "./map";
import { textWidth } from "../design/fit";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOut = (v: number) => { const x = clamp01(v); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

/** The country's largest pieces (dropping specks under `minShare` of its biggest), so a cut-out isn't a scatter of islets. */
function mainParts(c: Feature<Geometry, { name: string }>, minShare: number): Feature<Geometry, { name: string }> {
  const g = c.geometry;
  if (g.type !== "MultiPolygon") return c;
  const areas = g.coordinates.map((poly) => geoArea({ type: "Polygon", coordinates: poly }));
  const top = Math.max(...areas);
  const kept = g.coordinates.filter((_, i) => areas[i]! >= top * minShare);
  return { ...c, geometry: kept.length === 1 ? { type: "Polygon", coordinates: kept[0]! } : { type: "MultiPolygon", coordinates: kept } };
}

export type Shape = { d: string; w: number; h: number; /** px per radian of the shape's own projection at this size */ scale: number; feature: Feature<Geometry, { name: string }>; /** any other feature drawn in the shape's own projection (a disputed area laid on its cut-out) */ draw: (f: Feature<Geometry>) => string };

/**
 * A country's outline as an SVG path centred on (0, 0), its longer side `size` px, in its own equal-area projection.
 * `islands` (a share of the largest piece, default 0.02) drops smaller specks; 0 keeps them all.
 */
export function shapeOf(name: string, size: number, islands = 0.02): Shape | null {
  const c0 = country(name);
  if (!c0) return null;
  const c = islands > 0 ? mainParts(c0, islands) : c0;
  const ctr = geoCentroid(c);
  const proj = geoAzimuthalEqualArea().rotate([-ctr[0], -ctr[1]]).scale(1000).translate([0, 0]);
  const p = geoPath(proj);
  const [[x0, y0], [x1, y1]] = p.bounds(c);
  const s = size / Math.max(x1 - x0, y1 - y0, 1e-6);
  proj.scale(1000 * s).translate([-((x0 + x1) / 2) * s, -((y0 + y1) / 2) * s]);
  return { d: geoPath(proj)(c) ?? "", w: (x1 - x0) * s, h: (y1 - y0) * s, scale: 1000 * s, feature: c, draw: (f) => geoPath(proj)(f) ?? "" };
}

/** The shape drawn as paper: a soft cast shadow (`up` lifts it off the page), a white paper edge, the fill, the ink line. */
const Paper: React.FC<{ d: string; fill: string; up: number; flag?: string; flagK?: number; w: number; h: number; edge?: number; glow?: number }> = ({
  d, fill, up, flag, flagK = 1, w, h, edge = 1, glow = 0,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <g>
      <defs><clipPath id={`pc${uid}`}><path d={d} /></clipPath></defs>
      <path d={d} fill={INK} opacity={0.16 + 0.12 * up} transform={`translate(${6 + 16 * up} ${8 + 22 * up})`} />
      <path d={d} fill={INK} opacity={0.1 + 0.08 * up} transform={`translate(${10 + 26 * up} ${13 + 34 * up})`} />
      {edge > 0 ? <path d={d} fill="#fffdf6" stroke="#fffdf6" strokeWidth={STROKE * 2.6 * edge} strokeLinejoin="round" /> : null}
      <path d={d} fill={fill} />
      {flag && flagK > 0 ? <g clipPath={`url(#pc${uid})`} opacity={clamp01(flagK)}><FlagArt name={flag} x={-w / 2} y={-h / 2} w={w} h={h} cover wave={false} /></g> : null}
      {/* a paper grain highlight along the top-left edge */}
      <path d={d} fill="none" stroke={shade(fill, 0.35)} strokeWidth={STROKE * 0.8} transform="translate(-2 -2)" opacity={0.6} clipPath={`url(#pc${uid})`} />
      <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
      {glow > 0 ? <path d={d} fill="none" stroke="#ffd84a" strokeWidth={STROKE * 2.4} strokeOpacity={0.5 * glow} strokeLinejoin="round" data-probe="skip" /> : null}
    </g>
  );
};

/**
 * A country's outline as a paper cut-out at (x, y), its longer side `size` px, turned `rot` degrees. Inside a
 * `WorldMap` it starts on the map where the country is, at the map's size, and as `k` goes 0 → 1 it lifts off (a
 * growing shadow), flies, turns and grows to (x, y, size, rot), landing with a small settle; outside a map it drops in
 * from `from` (a frame point) or from above. `flag` fills it with its flag (`flagK`); `label` writes under it; `hit`
 * hops it; `out` sends it off; it floats a hair while it waits (`idle`). `sx` flips or stretches it (-1 mirrors).
 */
export const Cutout: React.FC<{
  name: string; x: number; y: number; size: number; rot?: number; k?: number; fill?: string; flag?: string; flagK?: number;
  from?: [number, number]; label?: string; labelSize?: number; hit?: number; out?: number; idle?: number; sx?: number; islands?: number; glow?: number;
}> = ({ name, x, y, size, rot = 0, k = 1, fill = "#e8453c", flag, flagK = 1, from, label, labelSize = 56, hit, out, idle = 0.6, sx = 1, islands = 0.02, glow = 0 }) => {
  const map = useContext(MapCtx);
  const { t, fps } = useClock();
  const shape = useMemo(() => shapeOf(name, size, islands), [name, size, islands]);
  const L = life(t, fps, { k: Math.min(1, k), hit, out, idle, seed: `cut${name}`, punch: 0.08 });
  if (!shape || k <= 0 || L.o <= 0.001) return null;
  const kk = clamp01(k);
  // where it starts: on the map (its home, at the map's own scale) or off the frame
  let x0 = from?.[0] ?? x, y0 = from?.[1] ?? y - 900, s0 = 1, r0 = rot;
  if (map) {
    const home = map.proj(geoCentroid(shape.feature));
    if (home) {
      x0 = home[0]; y0 = home[1];
      s0 = map.proj.scale() / shape.scale; r0 = 0;
    }
  }
  const e = easeInOut(kk);
  const lift = Math.sin(Math.PI * Math.min(1, kk * 1.1));                  // highest mid-flight
  const cx = x0 + (x - x0) * e, cy = y0 + (y - y0) * e - lift * 40;
  const sc = s0 + (1 - s0) * e;
  const r = r0 + (rot - r0) * e + (kk < 1 ? Math.sin(Math.PI * kk) * 6 : 0);
  const settle = L.landed >= 0 && L.landed < fps * 0.4 ? 1 - 0.05 * Math.sin((Math.PI * L.landed) / (fps * 0.4)) : 1;
  return (
    <g opacity={L.o}>
      {L.ring > 0 ? <ImpactRing x={x} y={y + shape.h * 0.4} r={size * 0.35} p={L.ring} flat={0.3} color="#ffffff" /> : null}
      <g transform={`translate(${cx + L.shake} ${cy + L.dy}) rotate(${r + L.rot}) scale(${sc * L.s * L.sx * sx * settle} ${sc * L.s * L.sy})`}>
        <Paper d={shape.d} fill={fill} up={map ? lift : Math.max(lift, 0.2)} flag={flag} flagK={flagK} w={shape.w} h={shape.h} edge={map ? kk : 1} glow={glow} />
      </g>
      {label && kk >= 1 ? (
        <text x={x} y={y + shape.h / 2 + labelSize * 0.9} fontFamily="Poppins" fontWeight={900} fontSize={labelSize} textAnchor="middle" fill="#ffffff" stroke={INK}
          strokeWidth={labelSize * 0.16} paintOrder="stroke" opacity={L.o}>{label}</text>
      ) : null}
    </g>
  );
};

export type Piece = { name: string; x: number; y: number; size: number; rot?: number; fill?: string; flag?: string; sx?: number; label?: string };

/**
 * Several cut-outs flying in one after another to make a bigger figure (positions, sizes and turns from params): as `k`
 * goes 0 → 1 each piece flies in from off the frame on the side nearest it (or from its home on the map, inside a
 * `WorldMap`), turning as it comes, and lands with a settle; `at` gives each piece its own frame instead. `hit` hops
 * them all; `hi` (a piece's index) glows that one; `out` sends them off.
 */
export const Assemble: React.FC<{ pieces: Piece[]; k?: number; at?: number[]; hi?: number; hit?: number; out?: number; w?: number; h?: number; labelSize?: number }> = ({
  pieces, k = 1, at, hi, hit, out, w = 1080, h = 1920, labelSize = 48,
}) => {
  const { t, fps } = useClock();
  const n = pieces.length;
  return (
    <g>
      {pieces.map((p, i) => {
        const kk = at ? clamp01((t - at[i]!) / (fps * 0.6)) : clamp01((k * n - i) * 1.2);
        if (kk <= 0) return null;
        const side: [number, number] = p.x < w / 3 ? [-p.size, p.y - 200] : p.x > (2 * w) / 3 ? [w + p.size, p.y - 200] : [p.x, -p.size];
        return <Cutout key={`${p.name}${i}`} name={p.name} x={p.x} y={p.y} size={p.size} rot={p.rot ?? 0} sx={p.sx} k={kk} fill={p.fill ?? "#e8453c"} flag={p.flag}
          from={[side[0], Math.max(-h * 0.2, side[1])]} hit={hit} out={out} glow={hi === i ? 1 : 0} label={p.label} labelSize={labelSize} idle={0.4} />;
      })}
    </g>
  );
};

/**
 * A country alone on a blank page (x, y, w, h): a paper sheet, the country's outline traced round by a bright line with
 * a glowing head as `k` goes 0 → 1, then filled as `fillK` goes 0 → 1 (`flag` fills it with its flag instead);
 * `label` writes its name under it once filled. The outline is as big as the page allows. `out` fades it.
 */
export const OutlineTrace: React.FC<{
  name: string; x: number; y: number; w: number; h: number; k?: number; fillK?: number; fill?: string; flag?: string; label?: string;
  labelSize?: number; page?: string | false; color?: string; out?: number; islands?: number;
}> = ({ name, x, y, w, h, k = 1, fillK = 0, fill = "#e8453c", flag, label, labelSize = 64, page = "#fbf4e2", color = "#e8453c", out, islands = 0.02 }) => {
  const { t, fps } = useClock();
  const size = Math.min(w, h) * 0.82;
  const shape = useMemo(() => shapeOf(name, size, islands), [name, size, islands]);
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.4)) : 1;
  if (!shape || fade <= 0) return null;
  // fit inside the page box: a tall shape by height, a wide one by width
  const fit = Math.min((w * 0.84) / shape.w, ((label ? h - labelSize * 1.8 : h) * 0.84) / shape.h, 1.25);
  const cx = x + w / 2, cy = y + (label ? (h - labelSize * 1.6) / 2 : h / 2);
  const tr = clamp01(k), fk = clamp01(fillK);
  return (
    <g opacity={fade}>
      {page ? <g>
        <rect x={x + 10} y={y + 14} width={w} height={h} rx={10} fill={INK} opacity={0.25} />
        <rect x={x} y={y} width={w} height={h} rx={10} fill={page} stroke={INK} strokeWidth={STROKE} />
        {Array.from({ length: Math.floor(h / 60) }, (_, i) => <line key={i} x1={x + 30} x2={x + w - 30} y1={y + 60 * (i + 1)} y2={y + 60 * (i + 1)} stroke="#c9dceb" strokeWidth={2} />)}
      </g> : null}
      <g transform={`translate(${cx} ${cy}) scale(${fit})`}>
        {fk > 0 ? <g opacity={fk}><Paper d={shape.d} fill={fill} up={0.1 * fk} flag={flag} w={shape.w} h={shape.h} edge={0} /></g> : null}
        {tr > 0 ? (
          <g data-probe="skip">
            <path d={shape.d} fill="none" stroke={color} strokeOpacity={0.3} strokeWidth={(STROKE * 3.2) / fit} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={tr < 1 ? `${tr} 1` : undefined} />
            <path d={shape.d} fill="none" stroke={INK} strokeWidth={(STROKE * 1.2) / fit} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={tr < 1 ? `${tr} 1` : undefined} />
            {tr < 1 ? <path d={shape.d} fill="none" stroke="#fffbe6" strokeWidth={(STROKE * 2.4) / fit} strokeLinecap="round" pathLength={1} strokeDasharray="0.01 1" strokeDashoffset={-Math.max(0, tr - 0.01)} /> : null}
          </g>
        ) : null}
      </g>
      {label && fk >= 1 ? (
        <text x={cx} y={y + h - labelSize * 0.8} fontFamily="Poppins" fontWeight={900} fontSize={labelSize} textAnchor="middle" fill={INK}>{label}</text>
      ) : null}
    </g>
  );
};

/**
 * A country at (x, y) (longer side `size` px) with its best-fit circle: the circle of the same area centred on the
 * shape's middle, drawn round as a dashed pen line as `k` goes 0 → 1 (the parts of the country outside it glowing,
 * the bays inside it shaded), and the roundness `text` (a figure from params, e.g. "{round_pct}") stamped on a tag
 * under it at `textK`. `fill`, `flag` as `Cutout`. `hit` pulses the circle.
 * `bold` (0..1, default 0; v-20261221-13, "the circle reads thin"): a thick pen circle with a stronger tint inside,
 * and the land outside it hatched in warm red with a bright rim instead of washed pale, so the flag stays readable
 * and the part that fails the test is the loudest thing in the shape.
 */
export const CircleFit: React.FC<{
  name: string; x: number; y: number; size: number; k?: number; text?: string; textK?: number; fill?: string; flag?: string; flagK?: number;
  color?: string; hit?: number; out?: number; label?: string; islands?: number; bold?: number;
}> = ({ name, x, y, size, k = 1, text, textK = 1, fill = "#e8453c", flag, flagK = 1, color = "#ffd84a", hit, out, label, islands = 0.02, bold = 0 }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t, fps } = useClock();
  const shape = useMemo(() => shapeOf(name, size, islands), [name, size, islands]);
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.4)) : 1;
  const pulse = hit !== undefined && t >= hit ? Math.max(0, 1 - (t - hit) / (fps * 0.5)) : 0;
  if (!shape || fade <= 0) return null;
  // the circle of the same area: area on the sphere (sr) × scale² = px² (equal-area projection)
  const R = Math.sqrt((geoArea(shape.feature) * shape.scale * shape.scale) / Math.PI);
  const kk = clamp01(k);
  const tk = clamp01(textK);
  const tw = text ? textWidth(text, 64, true) + 70 : 0;
  return (
    <g opacity={fade}>
      <defs>
        <clipPath id={`cf${uid}`}><circle cx={x} cy={y} r={R} /></clipPath>
        <mask id={`cm${uid}`}><rect x={x - size} y={y - size} width={size * 2} height={size * 2} fill="#fff" /><circle cx={x} cy={y} r={R} fill="#000" /></mask>
      </defs>
      <g transform={`translate(${x} ${y})`}>
        <Paper d={shape.d} fill={fill} up={0.2} flag={flag} flagK={flagK} w={shape.w} h={shape.h} />
      </g>
      {kk >= 1 ? (
        <g data-probe="skip">
          {/* the land outside the circle glows; the circle's empty bays are shaded */}
          {bold > 0 ? (
            <g mask={`url(#cm${uid})`}>
              <defs>
                <pattern id={`ch${uid}`} width={26} height={26} patternUnits="userSpaceOnUse" patternTransform={`rotate(35) translate(${(t * 0.6) % 26} 0)`}>
                  <rect x={0} y={0} width={8} height={26} fill="#ff4a2e" />
                </pattern>
              </defs>
              <path d={shape.d} transform={`translate(${x} ${y})`} fill={`url(#ch${uid})`} opacity={(0.38 + 0.3 * pulse) * clamp01(bold)} />
              <path d={shape.d} transform={`translate(${x} ${y})`} fill="none" stroke="#ffe46b" strokeWidth={STROKE * (1.6 + 1.2 * pulse)} strokeLinejoin="round" opacity={clamp01(bold)} />
            </g>
          ) : null}
          {bold < 1 ? <g mask={`url(#cm${uid})`}><path d={shape.d} transform={`translate(${x} ${y})`} fill="#fff6c8" opacity={(0.45 + 0.2 * pulse) * (1 - clamp01(bold))} /></g> : null}
          <g clipPath={`url(#cf${uid})`}><circle cx={x} cy={y} r={R} fill={color} opacity={0.18 - 0.06 * clamp01(bold)} /></g>
        </g>
      ) : null}
      <circle cx={x} cy={y} r={R * (1 + 0.04 * pulse)} fill="none" stroke={INK} strokeWidth={STROKE * (1.8 + 1.4 * clamp01(bold))} pathLength={1} strokeDasharray={kk < 1 ? `${kk} 1` : undefined} transform={`rotate(-90 ${x} ${y})`} />
      <circle cx={x} cy={y} r={R * (1 + 0.04 * pulse)} fill="none" stroke={color} strokeWidth={STROKE * (1 + 0.9 * clamp01(bold))} pathLength={1} strokeDasharray={kk < 1 ? `${kk} 1` : "0.03 0.02"} transform={`rotate(-90 ${x} ${y})`} />
      {kk > 0 && kk < 1 ? (() => {
        const a = -Math.PI / 2 + kk * Math.PI * 2;
        return <circle cx={x + R * Math.cos(a)} cy={y + R * Math.sin(a)} r={14} fill="#fffbe6" stroke={INK} strokeWidth={4} />;
      })() : null}
      <circle cx={x} cy={y} r={9} fill={INK} opacity={kk} />
      {text && tk > 0 ? (
        <g transform={`translate(${x} ${y + Math.max(R, shape.h / 2) + 90}) scale(${0.6 + 0.4 * tk})`} opacity={tk}>
          <rect x={-tw / 2 + 8} y={-50} width={tw} height={110} rx={18} fill={INK} opacity={0.3} />
          <rect x={-tw / 2} y={-58} width={tw} height={110} rx={18} fill={color} stroke={INK} strokeWidth={STROKE} />
          <text x={0} y={0} fontFamily="Poppins" fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="central" fill={INK}>{text}</text>
        </g>
      ) : null}
      {label ? <text x={x} y={y - Math.max(R, shape.h / 2) - 50} fontFamily="Poppins" fontWeight={900} fontSize={60} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={10} paintOrder="stroke">{label}</text> : null}
    </g>
  );
};
