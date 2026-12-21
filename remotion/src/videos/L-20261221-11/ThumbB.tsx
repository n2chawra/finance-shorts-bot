/**
 * Thumbnail B: one giant collapsed. Russia shrunk to a frowning blue scrap deep inside its huge dashed true outline,
 * Georgia and the Alpine countries swollen red and grinning beside it, two huge words low on the frame.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function ThumbB({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} tl={tl} center={[52, 54]} scale={w * 0.62} only={["Russia", "Georgia", "Switzerland", "Austria", "Armenia"]} />
      <Words text="Russia *collapses*" x={w * 0.03} y={h * 0.62} width={w * 0.62} size={116} rot={-3} />
    </AbsoluteFill>
  );
}
