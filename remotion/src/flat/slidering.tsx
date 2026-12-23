/**
 * `SlideRing` (2026-12-23, for v-20261223-12, "What if every country got the places named after it?"): a piece of land
 * the map's country table doesn't have on its own (a state or province: New Mexico, New South Wales, Nova Scotia),
 * given as a simplified [lon, lat] ring from the script or the video's props, lifted off its home and carried across the
 * map along the great circle to `to` as `k` goes 0 -> 1, keeping its true shape and size (rotated on the sphere, like
 * `Slide` does for a whole country). `ghost` leaves its home outline dashed; `fill`, `flag` (the whole flag clipped
 * inside it), `label`. Inside a `WorldMap`. Additive: `Slide` (map.tsx) is unchanged.
 */
import React, { useId } from "react";
import { geoCentroid, geoInterpolate, geoPath, geoRotation } from "d3-geo";
import type { Feature, Polygon } from "geojson";
import { INK, STROKE, shade } from "./kit";
import { useMap } from "./map";
import { FlagArt } from "./flags";

export type Ring = [number, number][];

const asFeature = (ring: Ring): Feature<Polygon> => {
  const closed = ring.length && (ring[0]![0] !== ring[ring.length - 1]![0] || ring[0]![1] !== ring[ring.length - 1]![1]) ? [...ring, ring[0]!] : ring;
  // d3 wants the outer ring clockwise on the sphere; a ring drawn the other way would cover the rest of the Earth
  const f: Feature<Polygon> = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [closed] } };
  const area = (() => { let a = 0; for (let i = 0; i < closed.length - 1; i++) a += closed[i]![0] * closed[i + 1]![1] - closed[i + 1]![0] * closed[i]![1]; return a; })();
  if (area > 0) f.geometry.coordinates = [[...closed].reverse()];
  return f;
};

/** Where the ring's middle is at `k` on its way to `to` ([lon, lat]). */
export function ringAt(ring: Ring, to: [number, number], k: number): [number, number] {
  const home = geoCentroid(asFeature(ring)) as [number, number];
  return geoInterpolate(home, to)(Math.max(0, Math.min(1, k))) as [number, number];
}

export const SlideRing: React.FC<{
  ring: Ring; to: [number, number]; k?: number; fill?: string; flag?: string; label?: string; labelSize?: number; ghost?: number;
  lift?: number; opacity?: number;
}> = ({ ring, to, k = 0, fill = "#e8453c", flag, label, labelSize = 46, ghost = 0, lift = 0, opacity = 1 }) => {
  const { proj } = useMap();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const f = asFeature(ring);
  const home = geoCentroid(f) as [number, number];
  const here = ringAt(ring, to, k);
  const rHome = geoRotation([-home[0], -home[1]]);
  const rHere = geoRotation([-here[0], -here[1]]);
  const moved: Feature<Polygon> = {
    type: "Feature", properties: {},
    geometry: { type: "Polygon", coordinates: f.geometry.coordinates.map((r) => r.map((p) => rHere.invert(rHome(p as [number, number])) as [number, number])) },
  };
  const path = geoPath(proj);
  const d = path(moved) ?? undefined;
  const dHome = ghost > 0 ? path(f) ?? undefined : undefined;
  const xy = proj(here);
  const b = d ? path.bounds(moved) : null;
  const up = lift * 26;
  return (
    <g>
      {dHome ? <path d={dHome} fill="none" stroke="#ffffff" strokeWidth={STROKE * 1.1} strokeDasharray={`${STROKE * 3} ${STROKE * 2}`} opacity={Math.min(1, ghost) * 0.9} /> : null}
      {d ? (
        <g opacity={opacity}>
          <path d={d} fill={shade(fill, -0.35)} transform={`translate(8,${10 + up * 0.6})`} opacity={0.5} />
          <g transform={`translate(0 ${-up})`}>
            <path d={d} fill={fill} stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
            {flag && b ? (
              <g>
                <clipPath id={`sr${uid}`}><path d={d} /></clipPath>
                <g clipPath={`url(#sr${uid})`}>
                  <FlagArt name={flag} x={b[0][0]} y={b[0][1]} w={Math.max(1, b[1][0] - b[0][0])} h={Math.max(1, b[1][1] - b[0][1])} cover />
                </g>
                <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" />
              </g>
            ) : null}
          </g>
        </g>
      ) : null}
      {label && xy ? <text x={xy[0]} y={xy[1] - up + labelSize * 0.35} fontFamily="Poppins" fontWeight={800} fontSize={labelSize} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={7} paintOrder="stroke">{label}</text> : null}
    </g>
  );
};
