/**
 * Thumbnail C: a shocked face beside the changed map. Rohan, shocked, on the right; the Americas resized on the left,
 * Ecuador swollen red over the Andes and the United States shrunk blue inside its dashed outline; words in the corner.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Face, Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function ThumbC({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} tl={tl} center={[-88, 16]} scale={w * 0.36} only={["Ecuador", "United States of America"]} />
      <Face who="rohan" x={w * 0.85} y={h * 0.98} scale={1.0} gaze={[-1, 0]} pose="stand" expression="shock" w={w} h={h} />
      <Words text="Bigger than *America*" x={w * 0.03} y={h * 0.05} width={w * 0.6} size={112} rot={-3} />
    </AbsoluteFill>
  );
}
