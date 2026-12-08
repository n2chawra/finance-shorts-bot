/**
 * A test reel for the empire pieces (src/flat/union.tsx), 1080×1920, 180 frames: the Mediterranean framed close on a
 * vintage map, a year slider stepping through three stops, and an empire drawn over modern countries growing with each
 * stop (one fill, no inner borders). Sample years and members only. Not part of any video.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Union, YearSlider, sliderAt } from "../flat/union";
import { WorldMap } from "../flat/map";

const W = 1080, H = 1920;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const STAGES = [
  ["Italy", "Greece", "Albania", "Slovenia", "Croatia"],
  ["Spain", "Portugal", "France", "Tunisia", "Turkey", "Bosnia and Herz.", "Montenegro", "Serbia", "North Macedonia", "Bulgaria"],
  ["Egypt", "Libya", "Syria", "Lebanon", "Israel", "Jordan", "Belgium", "Switzerland", "Austria", "Algeria", "Morocco", "United Kingdom", "Cyprus", "Romania", "Hungary"],
];

export const UnionSheet: React.FC = () => {
  const f = useCurrentFrame();
  const stops = [{ at: 15, year: "100 BC" }, { at: 70, year: "1 AD" }, { at: 125, year: "117 AD" }];
  const s = sliderAt(stops, f);
  const names = STAGES.slice(0, s.i + 1).flat();
  const grownBefore = STAGES.slice(0, Math.max(0, s.i)).flat().length;
  return (
    <AbsoluteFill style={{ background: "#5f9fae" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <WorldMap w={W} h={H} kind="flat" center={[17, 40]} scale={1500} look="vintage" political={0.4} detail="50m">
          {/* the members already in are whole; this stop's new ones grow in */}
          <Union names={names} fill="#b8322f" k={names.length ? (grownBefore + (names.length - grownBefore) * k(f, stops[Math.max(0, s.i)]!.at, stops[Math.max(0, s.i)]!.at + 40)) / names.length : 0}
            label="ROME" labelAt={[13, 42.5]} trace={k(f, 165, 179)} />
        </WorldMap>
        <YearSlider x={110} y={400} w={820} stops={stops} k={k(f, 0, 10)} />
      </svg>
    </AbsoluteFill>
  );
};
