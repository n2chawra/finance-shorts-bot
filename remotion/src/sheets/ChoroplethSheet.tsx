/**
 * A test reel for the choropleth pieces (src/flat/choropleth.tsx), 1080×1920: frames 0-90 Africa, framed close, filling in
 * west to east with the legend card; from 90 the find-yours tour of close regional shots (North and South America → Europe → Africa →
 * Asia → Oceania) with
 * callouts on the USA, the UK, India, Canada and Australia. Its demo table is each country's area measured from the map's
 * own outlines (d3 geoArea), standing in for the script's sourced table ("@table.<name>"). Not part of any video.
 */
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { geoArea } from "d3-geo";
import { Choropleth, FindYours, Legend, type TableData } from "../flat/choropleth";
import { WorldMap, countries } from "../flat/map";

const W = 1080, H = 1920;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Each country's area in thousand km², measured from the outlines; bins and labels as tables.py makes them. */
function demoTable(): TableData {
  const R = 6371;
  const values: Record<string, number> = {};
  for (const c of countries("110m")) if (c.properties.name !== "Antarctica") values[c.properties.name] = Math.round((geoArea(c) * R * R) / 1000);
  const xs = Object.values(values).sort((a, b) => a - b);
  const nice = (v: number) => { const m = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / m) * m; };
  const edges = [1, 2, 3, 4].map((i) => nice(xs[Math.round((i * xs.length) / 5) - 1]!));
  const fmt = (v: number) => `${v.toLocaleString("en-US")}K km²`;
  const b = [xs[0]!, ...edges, xs[xs.length - 1]!];
  const bins = b.slice(0, -1).map((lo, i) => ({ lo, hi: b[i + 1]!, label: i === 0 ? `under ${fmt(b[1]!)}` : i === b.length - 2 ? `${fmt(lo)}+` : `${fmt(lo)}–${fmt(b[i + 1]!)}` }));
  const text = Object.fromEntries(Object.entries(values).map(([n, v]) => [n, fmt(v)]));
  return { label: "Area (measured)", unit: "km2", values, text, bins };
}

export const ChoroplethSheet: React.FC = () => {
  const f = useCurrentFrame();
  const data = useMemo(demoTable, []);
  return (
    <AbsoluteFill style={{ background: "#8ec5e0" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {f < 90 ? (
          <g>
            <WorldMap w={W} h={H} kind="flat" center={[18, 2]} scale={1250} detail="50m">
              <Choropleth data={data} k={k(f, 5, 70)} ramp="heat" detail="50m" />
            </WorldMap>
            <Legend data={data} x={50} y={120} k={k(f, 30, 45)} hi={f > 70 ? 4 : undefined} />
          </g>
        ) : (
          <FindYours w={W} h={H} data={data} k={k(f, 90, 420)} callouts={["United States of America", "Canada", "United Kingdom", "India", "Australia"]} />
        )}
      </svg>
    </AbsoluteFill>
  );
};
