/**
 * Thumbnail B: two countries compared, the small one unexpectedly bigger. Papua New Guinea swollen and grinning in
 * the bottom right, China shrunk and frowning inside its own huge dashed outline at the top left, a thick ring round
 * the grower and the words over the empty sea.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Ring, Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function ThumbB({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} tl={tl} center={[128, 12]} scale={w * 0.48} only={["China", "Papua New Guinea"]} />
      <Ring x={w * 0.65} y={h * 0.8} rx={w * 0.1} ry={h * 0.17} color="#ffd84a" w={w} h={h} />
      <Words text="Bigger than *China*" x={w * 0.03} y={h * 0.56} width={w * 0.52} size={112} rot={-3} />
    </AbsoluteFill>
  );
}
