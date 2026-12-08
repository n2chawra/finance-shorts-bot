/**
 * A test reel for the shape-play pieces (src/flat/shapes.tsx), 1080×1920, 240 frames: 0-60 Italy lifted off a close map
 * as a paper cut-out; 60-120 cut-outs assembling into a figure (sample pieces); 120-180 Chad traced alone on a page,
 * then filled; 180-240 Zimbabwe with its best-fit circle and a sample roundness tag. Not part of any video.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Assemble, CircleFit, Cutout, OutlineTrace } from "../flat/shapes";
import { WorldMap } from "../flat/map";

const W = 1080, H = 1920;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const ShapesSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: f >= 60 ? "#f3e7cc" : "#5f9fae" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {f < 60 ? (
          <WorldMap w={W} h={H} kind="flat" center={[13, 44]} scale={2600} look="vintage" political={0.4} detail="50m">
            <Cutout name="Italy" x={600} y={700} size={760} rot={-18} k={k(f, 8, 45)} fill="#3fa66b" flag="Italy" flagK={k(f, 45, 55)} label="BOOT?" />
          </WorldMap>
        ) : f < 120 ? (
          <Assemble k={k(f, 62, 112)} hi={f > 114 ? 1 : undefined} pieces={[
            { name: "Brazil", x: 540, y: 820, size: 560, rot: 0, fill: "#f2b43c" },
            { name: "Chile", x: 270, y: 560, size: 420, rot: 70, fill: "#e8453c" },
            { name: "Italy", x: 840, y: 560, size: 330, rot: -30, fill: "#3fa66b", sx: -1 },
            { name: "Sri Lanka", x: 420, y: 1180, size: 160, rot: 10, fill: "#9a5bc4" },
            { name: "Sri Lanka", x: 660, y: 1180, size: 160, rot: -10, fill: "#9a5bc4" },
          ]} />
        ) : f < 180 ? (
          <OutlineTrace name="Chad" x={90} y={260} w={900} h={1000} k={k(f, 122, 160)} fillK={k(f, 160, 172)} fill="#3a7fd5" label="CHAD" />
        ) : (
          <CircleFit name="Zimbabwe" x={540} y={760} size={760} k={k(f, 185, 215)} text="SAMPLE %" textK={k(f, 218, 228)} fill="#3fa66b" label="ZIMBABWE" hit={232} />
        )}
      </svg>
    </AbsoluteFill>
  );
};
