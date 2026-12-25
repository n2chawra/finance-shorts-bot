/**
 * Thumbnail C: two giants level. China and Russia cut out in their flags at the same size, a red rope pulled tight
 * between them, one word on each side of the question.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import { FrameSize } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { shapeOf } from "../../flat/shapes";

export default function ThumbC({ w, h }: ThumbProps) {
  const a = shapeOf("China", w * 0.4, 0.05)!, b = shapeOf("Russia", w * 0.52, 0.05)!;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "linear-gradient(100deg, #ffe27a 0 50%, #8fd6f2 50% 100%)" }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <FrameSize w={w} h={h}>
          <path d={`M0,${h * 0.32} C${w * 0.3},${h * 0.42} ${w * 0.6},${h * 0.22} ${w},${h * 0.32}`} fill="none" stroke="#111" strokeWidth={46} /><path d={`M0,${h * 0.32} C${w * 0.3},${h * 0.42} ${w * 0.6},${h * 0.22} ${w},${h * 0.32}`} fill="none" stroke="#e8453c" strokeWidth={30} />
          {[{ s: a, n: "China", x: w * 0.24 }, { s: b, n: "Russia", x: w * 0.73 }].map(({ s, n, x }) => (
            <g key={n} transform={`translate(${x} ${h * 0.3})`}>
              <defs><clipPath id={`tc${n}`}><path d={s.d} /></clipPath></defs>
              <path d={s.d} fill="#111" opacity={0.35} transform="translate(12 16)" /><path d={s.d} fill="#fff" stroke="#fff" strokeWidth={24} strokeLinejoin="round" />
              <g clipPath={`url(#tc${n})`}><FlagArt name={n} x={-s.w / 2} y={-s.h / 2} w={s.w} h={s.h} cover wave={false} /></g><path d={s.d} fill="none" stroke="#111" strokeWidth={9} strokeLinejoin="round" />
            </g>
          ))}
        </FrameSize>
      </svg>
      <Words text="Who's *bigger?*" x={w * 0.2} y={h * 0.58} width={w * 0.6} size={140} rot={-3} />
    </AbsoluteFill>
  );
}
