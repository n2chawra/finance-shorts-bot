/**
 * B (P7, the object with a feeling): Kodak's first digital camera, the toaster-sized prototype (a Commons drawing,
 * CC BY-SA, cut out), huge on a warm Kodak-yellow plate; the words point at what the company held in its own hands.
 */
import React from "react";
import { DocThumb, Plate, ProductHero, StackWords, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-kodak-sasson-bl-1b0f84eb-cut"
const PROTO = "media/business-documentaries-rise-and-fall-of/commons-photo-kodak-sasson-bl-1b0f84eb-cut.png";

export default function ThumbB({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="brand" color="#f2b707" at={[0.68, 0.45]} w={w} h={h} />
      <ProductHero src={PROTO} aspect={1694 / 1800} box={[0.074, 0.059, 0.91, 0.978]} cx={w * 0.68} cy={h * 0.5}
        height={h * 0.98} tilt={-6} rim="#ffffff" w={w} h={h} />
      <StackWords text={th.words} w={w} h={h} cap={0.18} maxW={w * 0.44} color="#16181d" hi="#d8352a" shadow="light" />
    </DocThumb>
  );
}
