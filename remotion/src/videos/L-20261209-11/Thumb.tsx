/**
 * Thumbnail A: the changed map filling the frame, the lost land in one strong colour, huge stacked words. The pattern of
 * "Why didn't America annex Mexico?" (History Matters, 3.98M: the US and Mexico filling the frame in strong flag colours,
 * diagonal stacked words) and "Lawyer explains why the U.S. was NOT stolen from Mexico" (0.81M: the ceded land red, Mexico
 * green, a curved arrow). Ours: today's Mexico with its flag, the land it gave up lifted in red over the US, an arrow.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Arrow, Words, type ThumbProps } from "../../studio/thumb";
import { FLAGS } from "./props";
import ThumbMap from "./ThumbMap";

export default function Thumb({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap tl={tl} w={w} h={h} center={[-104.5, 29.5]} scale={w * 0.95} colors={{ Mexico: { ...FLAGS.mexico!, fill: "#1f8a45", k: 1 } }}
        paints={[
          { add: ["texas"], fill: "#e08a2e", clip: ["United States of America"], lift: 0.6 },
          { add: ["north"], cut: ["texas"], fill: "#ff2a1f", clip: ["United States of America"], lift: 1, shift: [0, -10] },
        ]} />
      <Words text="Half *gone*" x={w * 0.03} y={h * 0.05} width={w * 0.5} size={170} rot={-6} />
      <Arrow a={[w * 0.6, h * 0.8]} b={[w * 0.42, h * 0.38]} bend={-0.25} w={w} h={h} color="#ffd84a" />
    </AbsoluteFill>
  );
}
