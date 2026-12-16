/**
 * Thumbnail A: the resized world fills the frame (every country sized by its share of the Factbook's airports): the
 * swollen United States grinning red on the left, Russia shrunk to a frowning blue scrap inside its huge dashed outline
 * on the right, and two huge words. The changed-map pattern from the channel's own long thumbnails.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Words, type ThumbProps } from "../../studio/thumb";
import ThumbMap from "./ThumbMap";

export default function Thumb({ tl, w, h }: ThumbProps) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <ThumbMap w={w} h={h} tl={tl} center={[75, 52]} scale={w * 0.5} only={["Russia", "Kazakhstan", "Mongolia", "China"]} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: "radial-gradient(ellipse at 22% 52%, rgba(255,90,60,0.28) 0%, rgba(0,0,0,0) 34%)" }} />
      <Words text="Russia *shrank*" x={w * 0.04} y={h * 0.62} width={w * 0.6} size={128} rot={-3} />
    </AbsoluteFill>
  );
}
