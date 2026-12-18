/**
 * Thumbnail B: a reacting face beside the map at the moment it goes wrong, words in a black box (the channel's
 * pattern). Ours: Malaysia's two halves in red across the sea, the tip of the peninsula empty where Singapore was,
 * our cast member shocked on the right.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Face, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function ThumbB({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap tl={tl} w={w} h={h} center={[107.5, 3.4]} scale={w * 3.2} sea="#123848"
        colors={{ Malaysia: { fill: "#d8323c", k: 1 }, Singapore: { fill: "#ffd84a", k: 1 }, Brunei: { fill: "#8a8a9a", k: 1 } }} paints={[]} />
      <div style={{ position: "absolute", left: w * 0.04, top: h * 0.05, background: "#111", padding: "10px 26px", transform: "rotate(-2deg)",
        fontFamily: "Poppins", fontWeight: 900, fontSize: 112, lineHeight: 1.0, color: "#fff", textTransform: "uppercase", boxShadow: "0 12px 0 rgba(0,0,0,0.45)" }}>
        One piece<br /><span style={{ color: "#ffd84a" }}>left</span>
      </div>
      <Face who="rohan" x={w * 0.84} y={h * 0.98} scale={1.0} expression="shock" gaze={[-1, 0]} w={w} h={h} />
    </AbsoluteFill>
  );
}
