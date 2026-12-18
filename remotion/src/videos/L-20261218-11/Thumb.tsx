/**
 * Thumbnail A: the changed map filling the frame, one piece in a strong colour, huge stacked words (the channel's
 * long-video pattern). Ours: close on the tip of the peninsula, Malaysia in red, Singapore in its own flag lifted off
 * the tip with open sea under it, so "the piece that left" reads at a glance.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import { FlagArt } from "../../flat/flags";
import ThumbMap from "./ThumbMap";

export default function Thumb({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap tl={tl} w={w} h={h} center={[103.0, 2.6]} scale={w * 9} sea="#0b2a3a"
        colors={{ Malaysia: { fill: "#d8323c", k: 1 }, Singapore: { fill: "#0b2a3a", k: 1 } }} paints={[]} />
      <div style={{ position: "absolute", left: w * 0.62, top: h * 0.58, width: w * 0.3, height: w * 0.2, border: "10px solid #000", boxShadow: "0 0 60px 20px rgba(255,216,74,0.7)", transform: "rotate(-8deg)" }}>
        <svg width="100%" height="100%" viewBox="0 0 300 200" preserveAspectRatio="none"><FlagArt name="Singapore" x={0} y={0} w={300} h={200} /></svg>
      </div>
      <Words text="Kicked *out*" x={w * 0.03} y={h * 0.05} width={w * 0.55} size={190} rot={-5} />
    </AbsoluteFill>
  );
}
