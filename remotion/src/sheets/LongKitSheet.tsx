/**
 * A test reel for the 2026-12-08 map pieces in the LONG frame (1920 × 1080; the geography channel's long videos): each
 * older Short piece drawn at landscape size, framed close as a long video would. Frames 0-90 the choropleth over
 * Africa with its legend; 90-330 the find-yours tour (legend top left, callouts in a column on the right); 330-420
 * Aksai Chin's claims; 420-510 an empire and its year slider; 510-600 shape cut-outs; 600-690 a base, a no-fly zone
 * and a fleet; 690-780 a front line; 780-870 continent winners. Sample shapes and words only; the demo table is each
 * country's area measured from the map's outlines, standing in for a script's "@table.<name>". Not part of any video.
 *   npx remotion still src/index.ts LongKitSheet out.png --frame=60   (also 250, 400, 500, 590, 680, 770, 860)
 */
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { geoArea } from "d3-geo";
import { Choropleth, FindYours, Legend, type TableData } from "../flat/choropleth";
import { ClaimZone } from "../flat/claims";
import { ContinentPodium } from "../flat/flagplay";
import { Base, Fleet, Front, NoFlyZone } from "../flat/military";
import { Assemble } from "../flat/shapes";
import { Union, YearSlider, sliderAt } from "../flat/union";
import { MapLabel, WorldMap, countries } from "../flat/map";
import { LongCaptionBand } from "./longBand";
import { FrameSize } from "../flat/kit";

const W = 1920, H = 1080;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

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

const STAGES = [
  ["Italy", "Greece", "Albania", "Slovenia", "Croatia"],
  ["Spain", "Portugal", "France", "Tunisia", "Turkey", "Bosnia and Herz.", "Montenegro", "Serbia", "Macedonia", "Bulgaria"],
];

export const LongKitSheet: React.FC = () => {
  const f = useCurrentFrame();
  const data = useMemo(demoTable, []);
  const stops = [{ at: 425, year: "100 BC" }, { at: 465, year: "1 AD" }];
  const s = sliderAt(stops, f);
  const names = STAGES.slice(0, s.i + 1).flat();
  return (
    <FrameSize w={W} h={H}>
    <AbsoluteFill style={{ background: "#8ec5e0" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {f < 90 ? (
          <g>
            <WorldMap w={W} h={H} kind="flat" center={[22, 4]} scale={1050} detail="50m">
              <Choropleth data={data} k={k(f, 5, 70)} ramp="heat" detail="50m" />
            </WorldMap>
            <Legend data={data} x={50} y={60} k={k(f, 30, 45)} hi={f > 70 ? 4 : undefined} />
          </g>
        ) : f < 330 ? (
          <FindYours w={W} h={H} data={data} k={k(f, 90, 330)} legend={{ x: 50, y: 60 }} callouts={["United States of America", "Canada", "United Kingdom", "France", "India", "Australia"]} />
        ) : f < 420 ? (
          <WorldMap w={W} h={H} kind="flat" center={[79.2, 34.6]} scale={7000} political={0.5} only={["India", "China", "Nepal", "Bhutan", "Pakistan", "Bangladesh", "Myanmar", "Afghanistan", "Tajikistan", "Kyrgyzstan"]} detail="50m">
            <ClaimZone area="Aksai Chin" k={k(f, 335, 390)} claims={[{ party: "India", color: "#f08a2c" }, { party: "China", color: "#d8323c" }]} />
            <MapLabel at={[76.4, 33.4]} text="LADAKH" k={1} size={52} />
            <MapLabel at={[82, 36.8]} text="XINJIANG" k={1} size={52} />
          </WorldMap>
        ) : f < 510 ? (
          <g>
            <WorldMap w={W} h={H} kind="flat" center={[16, 41]} scale={1500} look="vintage" political={0.4} detail="50m">
              <Union names={names} fill="#b8322f" k={1} label="ROME" labelAt={[13, 42.5]} />
            </WorldMap>
            <YearSlider x={1240} y={300} w={560} stops={stops} k={k(f, 420, 428)} counterW={380} counterH={150} above={160} />
          </g>
        ) : f < 600 ? (
          <g>
            <rect width={W} height={H} fill="#f3e7cc" />
            <Assemble w={W} h={H} k={k(f, 512, 580)} pieces={[
              { name: "Brazil", x: 960, y: 470, size: 520, fill: "#f2b43c", label: "BRAZIL" },
              { name: "Chile", x: 470, y: 470, size: 420, rot: 70, fill: "#e8453c" },
              { name: "Italy", x: 1450, y: 470, size: 360, rot: -30, fill: "#3fa66b", sx: -1 },
            ]} />
          </g>
        ) : f < 690 ? (
          <WorldMap w={W} h={H} kind="flat" center={[64, 11]} scale={1500} political={0.5}>
            <NoFlyZone center={[58.5, 21]} km={300} k={k(f, 605, 630)} label="NO-FLY ZONE" />
            <Fleet via={[[47, 12.5], [55, 12], [62, 9], [70, 6.5], [77, 5.2]]} k={k(f, 610, 680)} ships={3} label="FLEET" />
            <Base at={[72.4, -7.3]} k={k(f, 600, 615)} label="DIEGO GARCIA" flag="United Kingdom" />
          </WorldMap>
        ) : f < 780 ? (
          <WorldMap w={W} h={H} kind="flat" center={[11, 49.5]} scale={2400} political={0.6} look="vintage" detail="50m">
            <Front from={[[2, 54], [4, 50.5], [6, 47.5], [7, 44]]} to={[[16, 54.5], [15, 51], [14, 47.5], [13.5, 45.5]]} k={k(f, 695, 770)} color="#3a7fd5" />
          </WorldMap>
        ) : (
          <WorldMap w={W} h={H} kind="flat" center={[82, 52]} scale={760} look="vintage" political={0.4}>
            <ContinentPodium winners={[
              { name: "Russia", badge: "EUROPE", text: "SAMPLE", at: 785 },
              { name: "China", badge: "ASIA", text: "SAMPLE", at: 810, dy: 60, dx: 360 },
            ]} />
          </WorldMap>
        )}
        <LongCaptionBand w={W} h={H} />
      </svg>
    </AbsoluteFill>
    </FrameSize>
  );
};
