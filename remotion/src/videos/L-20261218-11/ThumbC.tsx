/**
 * Thumbnail C: one strong map scene, the country's pieces each in its own colour, one short line of words (the
 * channel's pattern). Ours: the peninsula, Sarawak, Sabah and Singapore as four bright pieces across the sea, Brunei
 * dark between them: a country built from pieces.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function ThumbC({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap tl={tl} w={w} h={h} center={[109.0, 3.0]} scale={w * 3.0} sea="#06161f" colors={{ Singapore: { fill: "#ff4f7a", k: 1 }, Brunei: { fill: "#2a2a3a", k: 1 } }}
        paints={[
          { add: ["pen"], fill: "#ff7a2a", clip: ["Malaysia"], lift: 1, shift: [-10, 0] },
          { add: ["sar"], fill: "#3fd27a", clip: ["Malaysia"], lift: 1, shift: [0, 8] },
          { add: ["sab"], fill: "#ffd84a", clip: ["Malaysia"], lift: 1, shift: [8, -8] },
        ]} />
      <Words text="Built from *pieces*" x={w * 0.03} y={h * 0.04} width={w * 0.62} size={150} />
    </AbsoluteFill>
  );
}
