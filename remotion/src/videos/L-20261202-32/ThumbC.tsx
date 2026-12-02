/**
 * C (P2, the origin huge with a verdict tag): the old Hathaway mill (Commons, licensed photo, cut out) on a dark grey
 * plate, the verdict on tilted red and white blocks.
 */
import React from "react";
import { DocThumb, Plate, ProductHero, VerdictTag, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-hathaway-side-59e13d6b-cut"
const MILL = "media/business-documentaries-rise-and-fall-of/commons-photo-hathaway-side-59e13d6b-cut.png";

export default function ThumbC({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="brand" color="#3a2f28" at={[0.62, 0.45]} w={w} h={h} />
      <ProductHero src={MILL} aspect={1800 / 1500} box={[0, 0.159, 0.997, 1]} cx={w * 0.62} cy={h * 0.52} height={h * 0.9} tilt={0}
        rim="#ffffff" damage={{ grey: 0.3, dust: 0.3, seed: "mill" }} w={w} h={h} />
      <VerdictTag kind="block" text={th.verdict ?? th.words} at={[0.25, 0.4]} tilt={-6} cap={0.14} w={w} h={h} />
    </DocThumb>
  );
}
