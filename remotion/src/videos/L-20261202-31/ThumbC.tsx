/**
 * C (P2, the brand huge with a verdict tag): the grey Nokia 3310 with its NOKIA mark (Commons, CC BY-SA, cut out) on
 * Nokia's own blue, the verdict on tilted red and white blocks.
 */
import React from "react";
import { DocThumb, Plate, ProductHero, VerdictTag, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-nokia-3310-grey-front-tidied-and-enhanced-641ebc3d-cut"
const PHONE = "media/business-documentaries-rise-and-fall-of/commons-photo-nokia-3310-grey-front-tidied-and-enhanced-641ebc3d-cut.png";

export default function ThumbC({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="brand" color="#124191" at={[0.64, 0.45]} w={w} h={h} />
      <ProductHero src={PHONE} aspect={1200 / 1800} box={[0.212, 0.053, 0.791, 0.95]} cx={w * 0.68} cy={h * 0.5} height={h * 0.96} tilt={6}
        rim="#ffffff" damage={{ grey: 0.25, dust: 0.3, crack: 0.15, seed: "nokia-c" }} w={w} h={h} />
      <VerdictTag kind="block" text={th.verdict ?? th.words} at={[0.27, 0.42]} tilt={-6} cap={0.15} w={w} h={h} />
    </DocThumb>
  );
}
