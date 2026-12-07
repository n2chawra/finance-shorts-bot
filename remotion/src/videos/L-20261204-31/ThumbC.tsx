/**
 * C (P4, the figure jump): the price Time expected against the price charged, the riderless Segway cut out on a teal
 * plate. Figures are th.jump's filled placeholders.
 */
import React from "react";
import { DocThumb, Plate, PriceJump, ProductHero, StackWords, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-segwaygreen-caf37faf-cut"
const SEG = "media/business-documentaries-rise-and-fall-of/commons-photo-segwaygreen-caf37faf-cut.png";

export default function ThumbC({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="brand" color="#2f8f8a" at={[0.25, 0.5]} w={w} h={h} />
      <ProductHero src={SEG} aspect={960 / 1280} box={[0.215, 0.0, 0.841, 0.966]} cx={w * 0.24} cy={h * 0.52} height={h * 0.92} tilt={6}
        rim="#ffffff" w={w} h={h} />
      {th.jump ? <PriceJump from={th.jump.from} to={th.jump.to} labels={th.jump.labels} dir={th.jump.dir} at={[0.68, 0.3]} w={w} h={h} /> : null}
      <StackWords text={th.words} w={w} h={h} cap={0.14} align="right" y={h * 0.47} maxW={w * 0.5} />
    </DocThumb>
  );
}
