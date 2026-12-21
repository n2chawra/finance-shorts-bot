/**
 * Thumbnail A: the resized world over Asia (every country sized by its highest point): Nepal swollen red and grinning
 * exactly as big as China, which has shrunk inside its huge dashed outline, a ring round Nepal and four huge words.
 * The changed-map pattern of the sized-by family.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Ring, Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function Thumb({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} tl={tl} center={[92, 30]} scale={w * 0.95} only={["Nepal", "China"]} />
      <Ring x={w * 0.5} y={h * 0.62} rx={w * 0.13} ry={h * 0.2} color="#ffd84a" w={w} h={h} />
      <Words text="As big as *China*" x={w * 0.03} y={h * 0.04} width={w * 0.62} size={118} rot={-3} />
    </AbsoluteFill>
  );
}
