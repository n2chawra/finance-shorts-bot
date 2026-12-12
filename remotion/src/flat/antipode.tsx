/**
 * A country flipped to the other side of the Earth (2026-12-12, for v-20261212-12, "what if every country moved to
 * the opposite side of the Earth"). Inside a `WorldMap`. As `k` goes 0 → 1 every point of the country's outline
 * travels to its antipode: its longitude turns by 180° and its latitude folds through the equator (lat·cos πk), so
 * the shape flattens onto the equator half way and unfolds mirrored north-south on the far side, landing exactly on
 * (lon + 180, −lat), where the map's own projection draws it at its true place. `ghost` (0..1) leaves its home outline
 * dashed behind; `flag` fills it with its whole flag (upright, clipped to the shape), `fill` colours it; `hit` (a
 * frame) flashes its edge; `out` fades it. Pure function of `k` and the story clock.
 *
 *   <Antipode name="New Zealand" k={m.lerp([at, at + 40], [0, 1])} flag="New Zealand" fill="#012169" ghost={1} />
 */
import React, { useId } from "react";
import type { Feature, Geometry } from "geojson";
import { INK, STROKE } from "./kit";
import { useClock } from "./life";
import { country, useMap } from "./map";
import { FlagArt } from "./flags";

/** A point's place on the way to its antipode, 0 (home) → 1 (the far side). */
export function antipodeAt(p: [number, number], k: number): [number, number] {
  const u = Math.max(0, Math.min(1, k));
  let lon = p[0] + 180 * u;
  if (lon > 180) lon -= 360;
  return [lon, p[1] * Math.cos(Math.PI * u)];
}

function moved(g: Geometry, k: number): Geometry {
  // mirroring the latitude reverses each ring's winding; d3-geo would then fill the rest of the sphere, so past the
  // fold (cos πk < 0) every ring is turned back the right way round
  const flip = Math.cos(Math.PI * Math.max(0, Math.min(1, k))) < 0;
  const ring = (r: number[][]) => { const out = r.map((p) => antipodeAt([p[0]!, p[1]!], k)); return flip ? out.reverse() : out; };
  if (g.type === "Polygon") return { type: "Polygon", coordinates: g.coordinates.map(ring) };
  if (g.type === "MultiPolygon") return { type: "MultiPolygon", coordinates: g.coordinates.map((poly) => poly.map(ring)) };
  return g;
}

/** The largest polygon of a country (by its extent in degrees), for fitting the flag. */
function mainPiece(g: Geometry): Geometry | null {
  if (g.type === "Polygon") return g;
  if (g.type !== "MultiPolygon") return null;
  let best: number[][][] | null = null, size = -1;
  for (const poly of g.coordinates) {
    const r = poly[0]!;
    const xs = r.map((p) => p[0]!), ys = r.map((p) => p[1]!);
    const a = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
    if (a > size) { size = a; best = poly; }
  }
  return best ? { type: "Polygon", coordinates: best } : null;
}

export const Antipode: React.FC<{
  name: string; k: number; fill?: string; flag?: string; ghost?: number; hit?: number; out?: number; detail?: "110m" | "50m"; edge?: string;
}> = ({ name, k, fill = "#e8453c", flag, ghost = 0, hit, out, detail = "110m", edge = "#fff6c8" }) => {
  const { path } = useMap();
  const { t, fps } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = country(name, detail);
  if (!c) return null;
  const fade = out !== undefined ? 1 - Math.max(0, Math.min(1, (t - out) / (fps * 0.4))) : 1;
  if (fade <= 0) return null;
  const f: Feature<Geometry> = { type: "Feature", properties: {}, geometry: moved(c.geometry, k) };
  const d = path(f) ?? undefined;
  // the flag fits the largest piece (a country's far islands would stretch it across the map)
  const main = mainPiece(c.geometry);
  const dMain = main ? path({ type: "Feature", properties: {}, geometry: moved(main, k) }) ?? undefined : d;
  const home = ghost > 0 ? path(c) ?? undefined : undefined;
  const flash = hit !== undefined && t >= hit ? Math.max(0, 1 - (t - hit) / (fps * 0.5)) : 0;
  const flat = Math.abs(Math.cos(Math.PI * Math.max(0, Math.min(1, k))));   // 0 when folded onto the equator
  let box: [number, number, number, number] | null = null;
  if (dMain && flag) {
    const nums = (dMain.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    const xs = nums.filter((_, i) => i % 2 === 0), ys = nums.filter((_, i) => i % 2 === 1);
    if (xs.length) box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }
  return (
    <g opacity={fade}>
      {home ? <path d={home} fill="none" stroke={INK} strokeWidth={STROKE * 0.8} strokeDasharray="14 10" opacity={0.6 * ghost} data-probe="skip" /> : null}
      {d ? (
        <>
          <path d={d} fill={INK} opacity={0.3} transform="translate(8,10)" />
          <path d={d} fill={fill} stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
          {box && flat > 0.25 ? (
            <g opacity={Math.min(1, (flat - 0.25) * 2)}>
              <defs><clipPath id={`ap${uid}`}><path d={dMain} /></clipPath></defs>
              <g clipPath={`url(#ap${uid})`}><FlagArt name={flag!} x={box[0]} y={box[1]} w={box[2] - box[0]} h={box[3] - box[1]} cover /></g>
              <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
            </g>
          ) : null}
          {flash > 0 ? <path d={d} fill="none" stroke={edge} strokeWidth={STROKE * 1.6} opacity={flash} strokeLinejoin="round" data-probe="skip" /> : null}
        </>
      ) : null}
    </g>
  );
};
