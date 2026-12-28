/**
 * Thumbnail B: the last two: India and China as huge cut-outs in their flags, nose to nose over a pale empty world, the
 * bar's seesaw plank under them, and the question who wins it.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import { FrameSize } from "../../flat/kit";
import { Token } from "./props";

export default function ThumbB({ w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(100deg, #37c0f0 0 50%, #ffd84a 50% 100%)" }}>
      <svg width={w} height={h} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <FrameSize w={1920} h={1080}>
          <path d="M850,1100 L960,930 L1070,1100 Z" fill="#e8453c" stroke="#1d1a2b" strokeWidth={14} strokeLinejoin="round" />
          <rect x={60} y={900} width={1800} height={50} rx={14} fill="#c98b4a" stroke="#1d1a2b" strokeWidth={14} />
          <Token id="thb1" name="India" x={470} y={905} size={620} face={0} rot={4} />
          <Token id="thb2" name="China" x={1380} y={905} size={720} face={0} rot={-3} />
        </FrameSize>
      </svg>
      <Words text="Last *two* standing" x={w * 0.02} y={h * 0.03} width={w * 0.96} size={112} rot={0} align="center" />
    </AbsoluteFill>
  );
}
