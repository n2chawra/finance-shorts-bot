/**
 * A (P7, the object with a feeling): the riderless Segway (Commons, CC BY-SA, cut out), greyed and dusty, alone on a
 * pale plate; the verdict the video tests: was it all hype?
 */
import React from "react";
import { DocThumb, Plate, ProductHero, StackWords, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-segwaygreen-caf37faf-cut"
const SEG = "media/business-documentaries-rise-and-fall-of/commons-photo-segwaygreen-caf37faf-cut.png";

export default function Thumb({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="brand" color="#f4c430" at={[0.66, 0.45]} w={w} h={h} />
      <ProductHero src={SEG} aspect={960 / 1280} box={[0.215, 0.0, 0.841, 0.966]} cx={w * 0.7} cy={h * 0.52} height={h * 1.3} tilt={-7}
        rim="#ffffff" damage={{ grey: 0.45, dust: 0.45, seed: "segway-a" }} w={w} h={h} />
      <StackWords text={th.words} w={w} h={h} cap={0.26} maxW={w * 0.5} color="#16181d" hi="#d8352a" shadow="light" />
    </DocThumb>
  );
}
