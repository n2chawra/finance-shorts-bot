/**
 * Thumbnail B: one giant shrunk. Canada in its flag, crying, tiny inside the dashed outline of its real self.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import type { TableData } from "../../flat/choropleth";
import { country, useMap } from "../../flat/map";
import ThumbMap from "./ThumbMap";

const Ghost: React.FC = () => {
  const { path } = useMap();
  const c = country("Canada", "110m");
  return c ? <path d={path(c) ?? ""} fill="none" stroke="#ffffff" strokeWidth={8} strokeDasharray="26 18" strokeLinejoin="round" /> : null;
};
export default function ThumbB({ tl, w, h }: ThumbProps) {
  const data = tl.beats.map((b) => (b.params as { data?: TableData }).data).find(Boolean);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} center={[-92, 54]} scale={w * 1.02} data={data} flags={{ Canada: 1 }} not={["Greenland"]} sea="#1c6fa3"><Ghost /></ThumbMap>
      <Words text="Canada *collapses*" x={w * 0.03} y={h * 0.62} width={w * 0.62} size={150} rot={-3} />
    </AbsoluteFill>
  );
}
