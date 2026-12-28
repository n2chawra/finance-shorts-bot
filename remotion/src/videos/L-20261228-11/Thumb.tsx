/**
 * Thumbnail A: the United States caught at the moment it is deleted: in its flag, mouth open, catapulted off a seesaw by
 * a red crate packed with people. Two or three huge words.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import { FrameSize } from "../../flat/kit";
import { Crate, Token } from "./props";

export default function Thumb({ w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(180deg, #ffd02e 0%, #ffe98a 72%)" }}>
      <svg width={w} height={h} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <FrameSize w={1920} h={1080}>
          {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <path key={i} d={`M620,420 L${620 + Math.cos(a) * 2400},${420 + Math.sin(a) * 2400} L${620 + Math.cos(a + 0.19) * 2400},${420 + Math.sin(a + 0.19) * 2400} Z`} fill="#ffb800" opacity={0.55} />; })}
          <rect x={-10} y={960} width={1940} height={140} fill="#3f9a55" stroke="#1d1a2b" strokeWidth={14} />
          <path d="M1010,970 L1100,770 L1190,970 Z" fill="#e8453c" stroke="#1d1a2b" strokeWidth={14} strokeLinejoin="round" />
          <g transform="translate(1100 770) rotate(17)"><rect x={-660} y={-24} width={1360} height={48} rx={14} fill="#c98b4a" stroke="#1d1a2b" strokeWidth={14} /></g>
          <Crate x={1610} y={905} w={430} h={300} t={12} jump={0.2} rot={17} />
          <Token id="tha" name="United States of America" x={610} y={735} size={930} mood="shock" face={2.1} rot={-13} />
        </FrameSize>
      </svg>
      <Words text="America *thrown off?*" x={w * 0.53} y={h * 0.04} width={w * 0.45} size={150} rot={3} />
    </AbsoluteFill>
  );
}
