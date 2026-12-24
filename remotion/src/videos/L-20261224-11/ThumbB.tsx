/**
 * Thumbnail B: one strong scene. A giant snowy peak, and in front of it Nepal's tower going under the rising water,
 * its flag still above the red floor line, crying. Three huge words say what the video proves.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import { FrameSize } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { ShapeFace } from "../../flat/faces";

const INK = "#1d1a2b";
export default function ThumbB({ w, h }: ThumbProps) {
  const wy = h * 0.74, x = w * 0.7;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(#ffb347, #ffe9b0 62%)" }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <FrameSize w={w} h={h}>
          <path d={`M${w * 0.28},${h} L${w * 0.62},${h * 0.04} L${w * 0.7},${h * 0.2} L${w * 0.76},${h * 0.12} L${w * 1.08},${h} Z`} fill="#8d97a6" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <path d={`M${w * 0.62},${h * 0.04} L${w * 0.545},${h * 0.25} L${w * 0.6},${h * 0.21} L${w * 0.64},${h * 0.29} L${w * 0.7},${h * 0.2} L${w * 0.75},${h * 0.27} L${w * 0.76},${h * 0.12} L${w * 0.7},${h * 0.2} Z`} fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M${x - 190},${h} L${x - 170},${h * 0.4} L${x + 170},${h * 0.4} L${x + 190},${h} Z`} fill="#b7a48a" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <line x1={x + 120} y1={h * 0.4} x2={x + 120} y2={h * 0.06} stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <FlagArt name="Nepal" x={x + 128} y={h * 0.06} w={230} h={153} wave={false} />
          <ShapeFace x={x - 10} y={h * 0.57} s={170} mood="cry" seed="thumbB" />
          <rect x={0} y={wy} width={w} height={h - wy} fill="#2f7fa8" opacity={0.72} />
          <path d={`M0,${wy} ${Array.from({ length: 17 }, (_, i) => `q${w / 34},${i % 2 ? 22 : -22} ${w / 17},0`).join(" ")}`} fill="none" stroke="#fff" strokeWidth={12} />
          <line x1={0} y1={wy - 4} x2={w} y2={wy - 4} stroke={INK} strokeWidth={24} /><line x1={0} y1={wy - 4} x2={w} y2={wy - 4} stroke="#e8453c" strokeWidth={15} /><line x1={0} y1={wy - 4} x2={w} y2={wy - 4} stroke="#fff" strokeWidth={15} strokeDasharray="60 60" />
        </FrameSize>
      </svg>
      <Words text="Even *Nepal* sinks" x={w * 0.03} y={h * 0.05} width={w * 0.5} size={150} rot={-4} />
    </AbsoluteFill>
  );
}
