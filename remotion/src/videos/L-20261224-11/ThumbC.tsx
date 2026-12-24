/**
 * Thumbnail C: one famous country going under on the map. North America, the United States wearing its flag and
 * slipping under the water as the red floor line passes over it, two huge words.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function ThumbC({ w, h }: ThumbProps) {
  const wy = h * 0.52;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} center={[-100, 44]} scale={w * 0.95} sea="#7fc4de" land="#e3d6b4"
        colors={{ "United States of America": { fill: "#f0c060", k: 1, flag: "United States of America" } }} />
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={0} y={wy} width={w} height={h - wy} fill="#1f6f9c" opacity={0.7} />
        <path d={`M0,${wy} ${Array.from({ length: 17 }, (_, i) => `q${w / 34},${i % 2 ? 20 : -20} ${w / 17},0`).join(" ")}`} fill="none" stroke="#fff" strokeWidth={11} />
        <line x1={0} y1={h * 0.3} x2={w} y2={h * 0.3} stroke="#111" strokeWidth={22} /><line x1={0} y1={h * 0.3} x2={w} y2={h * 0.3} stroke="#e8453c" strokeWidth={14} /><line x1={0} y1={h * 0.3} x2={w} y2={h * 0.3} stroke="#fff" strokeWidth={14} strokeDasharray="56 56" />
      </svg>
      <Words text="America *deleted*" x={w * 0.03} y={h * 0.62} width={w * 0.6} size={150} rot={-3} />
    </AbsoluteFill>
  );
}
