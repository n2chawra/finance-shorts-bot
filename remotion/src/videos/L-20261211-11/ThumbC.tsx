/**
 * Thumbnail C: one strong map scene with every era stacked, one short line of words (the channel's pattern from
 * L-20261209-11's C). Ours: today's Poland in its flag with the first Poland, the huge union and the Poland of the
 * twenties laid over it in their own colours, none in the same place.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

const LANDS = ["Poland", "Germany", "Czechia", "Russia", "Lithuania", "Latvia", "Belarus", "Ukraine", "Slovakia", "Moldova", "Romania", "Hungary"];

export default function ThumbC({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap tl={tl} w={w} h={h} center={[24.0, 52.2]} scale={w * 1.9} colors={{ Poland: { fill: "#ffffff", k: 1 } }} sea="#06161f"
        paints={[
          { add: ["com"], fill: "#ffe030", clip: LANDS, pattern: "hatch" },
          { add: ["plriga"], fill: "#ff7a2a", clip: LANDS, pattern: "hatch" },
        ]} />
      <Words text="Every *Poland*" x={w * 0.04} y={h * 0.05} width={w * 0.6} size={140} />
    </AbsoluteFill>
  );
}
