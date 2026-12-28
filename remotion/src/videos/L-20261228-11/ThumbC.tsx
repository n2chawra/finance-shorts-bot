/**
 * Thumbnail C: the closest finish: Britain and France side by side on one plank, both flying off together.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import { FrameSize } from "../../flat/kit";
import { Token } from "./props";

export default function ThumbC({ w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(160deg, #6fe0ff 0%, #d8f7ff 80%)" }}>
      <svg width={w} height={h} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <FrameSize w={1920} h={1080}>
          <path d="M-20,690 Q500,650 960,690 T1940,690 V1100 H-20 Z" fill="#1f78b8" stroke="#1d1a2b" strokeWidth={14} />
          <Token id="thc1" name="United Kingdom" x={480} y={760} size={760} face={0} rot={-14} />
          <Token id="thc2" name="France" x={1400} y={740} size={680} mood="shock" face={1.6} rot={13} />
        </FrameSize>
      </svg>
      <Words text="Both *gone*" x={w * 0.08} y={h * 0.72} width={w * 0.84} size={170} align="center" rot={-3} />
    </AbsoluteFill>
  );
}
