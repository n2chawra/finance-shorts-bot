/**
 * Thumbnail A: the emptied world (every country gone dark, a dashed ghost where it stood) with one country left,
 * glowing gold with a big question mark over it, and three huge words (the channel's "changed map fills the frame" pattern).
 * Which country is left is the timeline's: the payoff beat's `only` act, from the maths, never typed.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function Thumb({ tl, w, h }: ThumbProps) {
  const pay = tl.beats.find((b) => b.id === "payoff");
  const only = (((pay?.params as Record<string, unknown>)?.acts as { do: string; names?: string[] }[] | undefined) ?? []).find((a) => a.do === "only");
  const last = only?.names?.[0] ?? "";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} center={[70, 28]} scale={w * 0.42} colors={{ [last]: { fill: "#ffcc4a", k: 1 } }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: "radial-gradient(ellipse at 74% 46%, rgba(255,214,90,0.45) 0%, rgba(0,0,0,0) 30%)" }} />
      <div style={{ position: "absolute", left: w * 0.66, top: h * 0.28, fontFamily: "Poppins", fontWeight: 900, fontSize: 230, color: "#fff",
        WebkitTextStroke: "16px #000", paintOrder: "stroke fill", textShadow: "0 14px 0 rgba(0,0,0,0.5)" }}>?</div>
      <Words text="Last one *standing*" x={w * 0.03} y={h * 0.05} width={w * 0.5} size={150} rot={-4} />
    </AbsoluteFill>
  );
}
