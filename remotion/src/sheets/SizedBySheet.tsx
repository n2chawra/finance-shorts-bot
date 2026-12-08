/**
 * A test reel for the sized-by piece (src/flat/sizedby.tsx), 1920 × 1080 (a long video), 240 frames:
 * Africa and Arabia framed close, every country resizing in place to its share of a table (frames 10-100), the
 * biggest movers' plates popping in; then a brief whole-world payoff (150-240). The demo table is each country's border length measured from the
 * map's own outlines (d3 geoLength), standing in for the script's sourced table ("@table.<name>"). Not part of any video.
 *   npx remotion still src/index.ts SizedBySheet out.png --frame=55   (also 115, 220)
 */
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { geoLength } from "d3-geo";
import { SizedBy, biggestMovers, sizeFactors } from "../flat/sizedby";
import type { TableData } from "../flat/choropleth";
import { WorldMap, countries, countriesIn } from "../flat/map";
import { FrameSize } from "../flat/kit";
import { LongCaptionBand } from "./longBand";

const W = 1920, H = 1080;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

function demoTable(): TableData {
  const R = 6371;
  const values: Record<string, number> = {};
  for (const c of countries("110m")) if (c.properties.name !== "Antarctica") values[c.properties.name] = Math.round(geoLength(c) * R);
  const text = Object.fromEntries(Object.entries(values).map(([n, v]) => [n, `${v.toLocaleString("en-US")} km`]));
  return { label: "Border and coast length (measured)", unit: "km", values, text };
}

export const SizedBySheet: React.FC = () => {
  const f = useCurrentFrame();
  const data = useMemo(demoTable, []);
  const factors = useMemo(() => sizeFactors(data), [data]);
  const region = useMemo(() => countriesIn([-20, 60], [-36, 38]), []);
  const movers = useMemo(() => biggestMovers(Object.fromEntries(Object.entries(factors).filter(([n]) => region.includes(n) && factors[n]! < 6)), 4), [factors, region]);
  const worldMovers = useMemo(() => biggestMovers(Object.fromEntries(Object.entries(factors).filter(([, v]) => v < 6)), 3), [factors]);
  return (
    <FrameSize w={W} h={H}>
      <AbsoluteFill style={{ background: "#8ec5e0" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          {f < 150 ? (
            <WorldMap w={W} h={H} kind="flat" center={[30, 10]} scale={900} detail="110m">
              <SizedBy data={data} factors={factors} k={k(f, 10, 100)} only={region} labels={movers} hit={130} />
            </WorldMap>
          ) : (
            <WorldMap w={W} h={H} kind="world" center={[10, 12]} scale={330} detail="110m">
              <SizedBy data={data} factors={factors} k={k(f, 150, 200)} labels={worldMovers} />
            </WorldMap>
          )}
          <LongCaptionBand w={W} h={H} />
        </svg>
      </AbsoluteFill>
    </FrameSize>
  );
};
