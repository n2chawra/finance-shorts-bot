/**
 * Thumbnail B: a face beside the old map, the old border glowing. The pattern of "How the U.S. Stole Mexico" (Johnny
 * Harris, 3.91M: a face on the right looking at the viewer, an old map of Mexico with the border glowing red, a black
 * box of words) and "Lawyer explains..." (0.81M: a face beside the map). Ours: our cast member shocked on the right, the
 * first map of Mexico reaching the Oregon line traced in gold over the US Southwest.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Face, type ThumbProps } from "../../studio/thumb";
import { FLAGS } from "./props";
import ThumbMap from "./ThumbMap";

export default function ThumbB({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap tl={tl} w={w} h={h} center={[-108.0, 31.0]} scale={w * 0.8} colors={{ Mexico: { ...FLAGS.mexico!, fill: "#2f8a55", k: 1 } }}
        paints={[{ add: ["north"], fill: "#2f8a55", clip: ["United States of America"], pattern: "hatch", label: "MEXICO", labelAt: [-112.0, 37.5], labelSize: 64 }]} />
      <div style={{ position: "absolute", left: w * 0.04, top: h * 0.05, background: "#111", padding: "10px 26px", transform: "rotate(-2deg)",
        fontFamily: "Poppins", fontWeight: 900, fontSize: 104, lineHeight: 1.0, color: "#fff", textTransform: "uppercase", boxShadow: "0 12px 0 rgba(0,0,0,0.45)" }}>
        It was all<br /><span style={{ color: "#ffd84a" }}>Mexico</span>
      </div>
      <Face who="rohan" x={w * 0.83} y={h * 0.98} scale={1.0} expression="shock" gaze={[-1, 0]} w={w} h={h} />
    </AbsoluteFill>
  );
}
