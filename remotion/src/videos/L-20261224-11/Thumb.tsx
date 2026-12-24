/**
 * Thumbnail A: the drowned world. Every country is under the water (a pale outline below the surface) except the
 * one still dry, glowing gold under a huge question mark, with three huge words. Which country is left is the
 * timeline's (the loop beat's `only` act, from the maths), never typed.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function Thumb({ tl, w, h }: ThumbProps) {
  const loop = tl.beats.find((b) => b.id === "loop");
  const only = (((loop?.params as Record<string, unknown>)?.acts as { do: string; names?: { x?: string[] } | string[] }[] | undefined) ?? []).find((a) => a.do === "only");
  const nm = only?.names;
  const last = (Array.isArray(nm) ? nm[0] : nm?.x?.[0]) ?? "";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} center={[66, 39.4]} scale={w * 2.9} colors={{ [last]: { fill: "#ffcc4a", k: 1 } }} />
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 40 }, (_, i) => { const x = (i * 197) % w, y = 60 + ((i * 113) % (h - 100)); return <path key={i} d={`M${x - 30},${y} Q${x},${y - 12} ${x + 30},${y}`} fill="none" stroke="#bfe9f7" strokeWidth={5} strokeLinecap="round" opacity={0.5} />; })}
        <line x1={0} y1={h * 0.9} x2={w} y2={h * 0.9} stroke="#111" strokeWidth={20} /><line x1={0} y1={h * 0.9} x2={w} y2={h * 0.9} stroke="#e8453c" strokeWidth={12} /><line x1={0} y1={h * 0.9} x2={w} y2={h * 0.9} stroke="#fff" strokeWidth={12} strokeDasharray="50 50" />
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: "radial-gradient(ellipse at 70% 48%, rgba(255,214,90,0.55) 0%, rgba(0,0,0,0) 42%)" }} />
      <div style={{ position: "absolute", left: w * 0.64, top: h * 0.14, fontFamily: "Poppins", fontWeight: 900, fontSize: 300, color: "#fff", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 14px 0 rgba(0,0,0,0.5)" }}>?</div>
      <Words text="Last one *dry*" x={w * 0.03} y={h * 0.08} width={w * 0.46} size={160} rot={-4} />
    </AbsoluteFill>
  );
}
