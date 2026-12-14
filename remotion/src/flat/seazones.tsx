/**
 * Sea zones (2026-12-14, first used by v-20261214-11, the Caspian: "if it's a sea, each shore gets its own zone out from
 * the coast"). Inside a `WorldMap`:
 *
 *   <CoastZone names={["Iran", "Russia"]} colors={{ Iran: "#239f40" }} width={70} k={…} area={[[46, 36], …]} />
 *
 * Each country's coast grows a band of its own colour out over the water as `k` goes 0 → 1 (up to `width` px from the
 * shore, a dashed outer edge like a zone line on a chart), only on the water: the land of every country is masked
 * out, and `area` (a [lon, lat] ring) keeps the bands to one sea or lake. `hit` pulses them, `out` fades them.
 * The width is a picture of "a zone from the coast", never a measured distance (a figure goes on a sign from params).
 */
import React, { useId, useMemo } from "react";
import { geoBounds } from "d3-geo";
import { useClock } from "./life";
import { countries, country, useMap } from "./map";
import { ringFeature } from "./history";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const CoastZone: React.FC<{
  names: string[]; colors?: Record<string, string>; width?: number; k?: number; area?: [number, number][];
  hit?: number; out?: number; opacity?: number; at?: number[];
}> = ({ names, colors = {}, width = 60, k = 1, area, hit, out, opacity = 0.62, at }) => {
  const { path } = useMap();
  const { t, fps } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  // the land to mask: only countries near `area` (a whole-world path with Antarctica breaks on a Mercator map)
  const land = useMemo(() => {
    const [[ax0, ay0], [ax1, ay1]] = area ? [[Math.min(...area.map((p) => p[0])) - 3, Math.min(...area.map((p) => p[1])) - 3], [Math.max(...area.map((p) => p[0])) + 3, Math.max(...area.map((p) => p[1])) + 3]] : [[-180, -60], [180, 85]];
    return countries("50m").filter((c) => {
      if (c.properties.name === "Antarctica") return false;
      const [[x0, y0], [x1, y1]] = geoBounds(c);
      return x1 >= ax0 && x0 <= ax1 && y1 >= ay0 && y0 <= ay1;
    }).map((c) => path(c) ?? "").join(" ");
  }, [path, area?.map((p) => p.join(",")).join(";")]);   // eslint-disable-line react-hooks/exhaustive-deps
  const areaD = useMemo(() => (area ? path(ringFeature(area)) ?? undefined : undefined), [area, path]);
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.4)) : 1;
  const pulse = hit !== undefined && t >= hit ? Math.max(0, 1 - (t - hit) / (fps * 0.6)) : 0;
  if (fade <= 0) return null;
  return (
    <g opacity={fade} data-probe="skip">
      <defs>
        <mask id={`cz${uid}`} maskUnits="userSpaceOnUse" x={-4000} y={-4000} width={10000} height={10000}>
          <rect x={-4000} y={-4000} width={10000} height={10000} fill="#000" />
          {areaD ? <path d={areaD} fill="#fff" /> : <rect x={-4000} y={-4000} width={10000} height={10000} fill="#fff" />}
          <path d={land} fill="#000" />
        </mask>
      </defs>
      <g mask={`url(#cz${uid})`}>
        {names.map((n, i) => {
          const c = country(n);
          const d = c ? path(c) ?? "" : "";
          // each shore's own start (`at`, frames) or all together on `k`
          const kk = at ? clamp01((t - at[i]!) / (fps * 0.7)) : clamp01(k);
          if (!d || kk <= 0) return null;
          const e = 1 - Math.pow(1 - kk, 3);
          const w = width * 2 * e * (1 + 0.08 * pulse);
          const col = colors[n] ?? "#4fa3d9";
          return (
            <g key={n}>
              <path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinejoin="round" opacity={opacity} />
              <path d={d} fill="none" stroke="#ffffff" strokeWidth={w} strokeLinejoin="round" opacity={0.18 + 0.3 * pulse} strokeDasharray="2 10" />
            </g>
          );
        })}
      </g>
    </g>
  );
};
