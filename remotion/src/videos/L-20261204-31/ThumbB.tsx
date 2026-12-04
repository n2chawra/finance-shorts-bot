/**
 * B (P2, the product huge with a verdict tag): the Segway x2 (Commons, CC BY-SA, cut out) filling the frame on a warm
 * orange plate, a red and white block tag: the original Segway was discontinued.
 */
import React from "react";
import { DocThumb, Plate, ProductHero, VerdictTag, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-segway-x2-3372236155-36e2b51e1e-o-fec8cfdc-cut"
const X2 = "media/business-documentaries-rise-and-fall-of/commons-photo-segway-x2-3372236155-36e2b51e1e-o-fec8cfdc-cut.png";

export default function ThumbB({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="brand" color="#efe9dc" at={[0.6, 0.45]} w={w} h={h} />
      <ProductHero src={X2} aspect={960 / 1280} box={[0.0, 0.0, 0.935, 1.0]} cx={w * 0.64} cy={h * 0.5} height={h * 1.12} tilt={5}
        rim="#ffffff" w={w} h={h} />
      <VerdictTag kind="block" text={th.verdict ?? th.words} at={[0.3, 0.36]} tilt={-6} cap={0.2} w={w} h={h} />
    </DocThumb>
  );
}
