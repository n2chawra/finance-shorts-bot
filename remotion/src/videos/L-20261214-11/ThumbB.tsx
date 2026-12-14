/**
 * Thumbnail B: a reacting face beside the map, words in a black box (the channel's B pattern). Ours: Algeria close,
 * its coast measured by a little boat that stops just short of the finish buoy, our cast member shocked on the right.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Face, type ThumbProps } from "../../studio/thumb";
import { Boat, ROUTES } from "./props";
import ThumbMap from "./ThumbMap";

export default function ThumbB({ w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} kind="flat" center={[4.2, 35.0]} scale={w * 3.0} sea="#1f6f9c" land="#d9c48f"
        colors={{ Algeria: { fill: "#ffcc4a", k: 1, flag: "Algeria" } }}>
        <Boat route={ROUTES.algeria!} k={0.97} t={0} buoy s={2.2} />
      </ThumbMap>
      <div style={{ position: "absolute", left: w * 0.04, top: h * 0.05, background: "#111", padding: "10px 28px", transform: "rotate(-2deg)",
        fontFamily: "Poppins", fontWeight: 900, fontSize: 130, lineHeight: 1.0, color: "#fff", textTransform: "uppercase", boxShadow: "0 12px 0 rgba(0,0,0,0.45)" }}>
        So <span style={{ color: "#ffd84a" }}>close</span>
      </div>
      <Face who="rohan" x={w * 0.84} y={h * 0.98} scale={1.0} expression="shock" gaze={[-1, 0]} w={w} h={h} />
    </AbsoluteFill>
  );
}
