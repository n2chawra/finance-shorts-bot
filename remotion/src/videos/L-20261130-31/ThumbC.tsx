/**
 * C (P7, the object with a feeling): the cut-out Beanies dusty and grey on the brand's red, the verdict on tilted
 * red and white blocks: the bubble the video explains.
 */
import React from "react";
import { DocThumb, Plate, ProductHero, VerdictTag, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-mom-s-beanies-9120344523-779ab2ee"
const BEANIES = "media/business-documentaries-rise-and-fall-of/commons-photo-mom-s-beanies-9120344523-779ab2ee.jpg";

export default function ThumbC({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="brand" color="#b8322a" at={[0.62, 0.45]} w={w} h={h} />
      <ProductHero src={BEANIES} aspect={1350 / 1800} box={[0.04, 0.03, 0.96, 0.97]} cx={w * 0.66} cy={h * 0.5} height={h * 0.9} tilt={4}
        rim="#ffffff" damage={{ grey: 0.5, dust: 0.5, crack: 0.15, seed: "beanies-c" }} w={w} h={h} />
      <VerdictTag kind="block" text={th.verdict ?? th.words} at={[0.27, 0.42]} tilt={-6} cap={0.15} w={w} h={h} />
    </DocThumb>
  );
}
