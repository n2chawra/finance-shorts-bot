/**
 * Thumbnail C: a shocked face beside the changed map. Rohan, shocked, on the right; North America resized on the left
 * with the United States swollen over its neighbours; two huge words in a box.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Face, Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function ThumbC({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} tl={tl} center={[-92, 38]} scale={w * 0.42} only={["United States of America", "Canada", "Mexico"]} />
      <Face who="rohan" x={w * 0.84} y={h * 0.98} scale={1.0} gaze={[-1, 0]} pose="stand" expression="shock" w={w} h={h} />
      <Words text="Airport *giant*" x={w * 0.03} y={h * 0.05} width={w * 0.6} size={120} rot={-3} />
    </AbsoluteFill>
  );
}
