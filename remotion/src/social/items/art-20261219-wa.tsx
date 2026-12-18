/**
 * Shared art for The Why Atlas, 2026-12-19: the time-zone stripes of S-20261219-wa-3 (the quiz) and -wa-5 (its answer).
 * Nominal zones: 24 bands of 15° of longitude, centred on the Greenwich meridian (−7.5° to 7.5° is one band).
 */
import React from "react";
import { geoArea } from "d3-geo";
import type { Feature, Polygon } from "geojson";

import { useMap } from "../../flat/map";

/** One meridian band [a, b] of longitude from `lat0` to `lat1`, as a spherical polygon wound the small way round. */
export function band(a: number, b: number, lat0 = -89, lat1 = 89): Feature<Polygon> {
  const ring: [number, number][] = [];
  for (let la = lat0; la <= lat1; la += 2) ring.push([a, la]);
  for (let lo = a; lo <= b; lo += 1) ring.push([lo, lat1]);
  for (let la = lat1; la >= lat0; la -= 2) ring.push([b, la]);
  for (let lo = b; lo >= a; lo -= 1) ring.push([lo, lat0]);
  ring.push(ring[0]!);
  let f: Feature<Polygon> = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } };
  if (geoArea(f) > 2 * Math.PI) f = { ...f, geometry: { type: "Polygon", coordinates: [ring.slice().reverse()] } };
  return f;
}

/** The 24 nominal zones, every other one tinted, with a thin line on every zone edge. Inside a WorldMap. */
export const ZoneStripes: React.FC<{ tint?: string; o?: number; line?: string; lineO?: number; lat0?: number; lat1?: number }> = ({
  tint = "#0b1a33", o = 0.16, line = "#ffffff", lineO = 0.35, lat0 = -89, lat1 = 89,
}) => {
  const { path } = useMap();
  return (
    <g data-probe="skip">
      {Array.from({ length: 24 }, (_, i) => {
        const a = -187.5 + i * 15;
        return i % 2 ? <path key={i} d={path(band(a, a + 15, lat0, lat1)) ?? undefined} fill={tint} opacity={o} /> : null;
      })}
      {Array.from({ length: 24 }, (_, i) => {
        const lo = -172.5 + i * 15;
        const m = { type: "LineString" as const, coordinates: Array.from({ length: 90 }, (_, j) => [lo, lat0 + (j * (lat1 - lat0)) / 89] as [number, number]) };
        return <path key={`l${i}`} d={path(m) ?? undefined} fill="none" stroke={line} strokeWidth={2} strokeDasharray="10 8" opacity={lineO} />;
      })}
    </g>
  );
};
