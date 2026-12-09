/**
 * Thumbnail C: the border river itself, close, with the land both sides claimed. The pattern of "The border town that
 * 'forgot' it was part of the US" (BBC News, 1.38M: the river between two countries from above, nothing else) and the
 * Kraut series (1.96M, 1.66M: one strong scene, a short title over it). Ours: the Rio Grande and the Nueces from
 * above, the strip between them hatched in both sides' colours, a question in two lines.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function ThumbC({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap tl={tl} w={w} h={h} center={[-98.8, 27.6]} scale={w * 4.2}
        colors={{ Mexico: { fill: "#178a3e", k: 1 }, "United States of America": { fill: "#2f55a8", k: 1 } }} sea="#1e4f66"
        paints={[
          { add: ["strip"], fill: "#ffd84a", clip: ["United States of America"], pattern: "hatch" },
        ]} />
      <Words text="Where did *Texas* end?" x={w * 0.04} y={h * 0.05} width={w * 0.6} size={130} />
    </AbsoluteFill>
  );
}
