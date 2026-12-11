/**
 * Thumbnail B: a reacting face beside the map with the country gone, words in a black box (the channel's pattern from
 * L-20261209-11's B). Ours: the old Poland-Lithuania split into three empires' colours, no Poland left, our cast
 * member shocked on the right.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Face, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

const LANDS = ["Poland", "Germany", "Czechia", "Russia", "Lithuania", "Latvia", "Belarus", "Ukraine", "Slovakia", "Moldova", "Romania", "Hungary"];

export default function ThumbB({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap tl={tl} w={w} h={h} center={[22.5, 52.4]} scale={w * 2.0}
        paints={[
          { add: ["ruc", "rua", "rub"], fill: "#4f8a4a", clip: LANDS },
          { add: ["prc", "pra", "prb"], fill: "#4a5f9a", clip: LANDS },
          { add: ["atc", "ata"], fill: "#d9a227", clip: LANDS },
        ]} />
      <div style={{ position: "absolute", left: w * 0.04, top: h * 0.05, background: "#111", padding: "10px 26px", transform: "rotate(-2deg)",
        fontFamily: "Poppins", fontWeight: 900, fontSize: 110, lineHeight: 1.0, color: "#fff", textTransform: "uppercase", boxShadow: "0 12px 0 rgba(0,0,0,0.45)" }}>
        Wiped off<br /><span style={{ color: "#ffd84a" }}>the map</span>
      </div>
      <Face who="rohan" x={w * 0.83} y={h * 0.98} scale={1.0} expression="shock" gaze={[-1, 0]} w={w} h={h} />
    </AbsoluteFill>
  );
}
