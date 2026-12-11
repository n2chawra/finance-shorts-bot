/**
 * Thumbnail A: the changed map filling the frame, the old country in one strong colour, huge stacked words (the
 * channel's long-video pattern, from L-20261209-11's A). Ours: today's Poland in its flag, and the Poland of the
 * twenties lifted in hot red far to the east of it, so the move reads at a glance.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

const LANDS = ["Poland", "Germany", "Czechia", "Russia", "Lithuania", "Latvia", "Belarus", "Ukraine", "Slovakia", "Moldova", "Romania", "Hungary"];

export default function Thumb({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap tl={tl} w={w} h={h} center={[21.5, 51.6]} scale={w * 2.9} sea="#06161f" colors={{ Poland: { fill: "#ffffff", k: 1 } }}
        paints={[{ add: ["plriga"], fill: "#ff2a1f", clip: LANDS, pattern: "hatch", lift: 1, shift: [0, -8] }]} />
      <Words text="It *moved*" x={w * 0.03} y={h * 0.05} width={w * 0.5} size={180} rot={-6} />
    </AbsoluteFill>
  );
}
