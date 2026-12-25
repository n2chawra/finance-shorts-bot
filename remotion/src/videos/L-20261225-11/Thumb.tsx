/**
 * Thumbnail A: the changed world map with a hole in it. Australia is a dashed gap in a bright sea with a huge question
 * mark where the country was; the swollen countries of Asia crowd the top edge. Two huge words ask where it went.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import type { TableData } from "../../flat/choropleth";
import { country, useMap } from "../../flat/map";
import ThumbMap from "./ThumbMap";

const Hole: React.FC = () => {
  const { path } = useMap();
  const c = country("Australia", "110m");
  return c ? <g><path d={path(c) ?? ""} fill="#0b2c47" stroke="#1d1a2b" strokeWidth={16} strokeLinejoin="round" /><path d={path(c) ?? ""} fill="none" stroke="#ffffff" strokeWidth={9} strokeDasharray="30 20" strokeLinejoin="round" /></g> : null;
};
export default function Thumb({ tl, w, h }: ThumbProps) {
  const data = tl.beats.map((b) => (b.params as { data?: TableData }).data).find(Boolean);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} center={[113, -19]} scale={w * 0.86} data={data} sea="#38c2f2"><Hole /></ThumbMap>
      <div style={{ position: "absolute", left: w * 0.67, top: h * 0.4, fontFamily: "Poppins", fontWeight: 900, fontSize: 330, lineHeight: 1, color: "#ffd21f", WebkitTextStroke: "18px #111", paintOrder: "stroke fill" }}>?</div>
      <Words text="Where's *Australia?*" x={w * 0.03} y={h * 0.06} width={w * 0.6} size={170} rot={-4} />
    </AbsoluteFill>
  );
}
