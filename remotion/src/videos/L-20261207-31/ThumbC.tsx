/**
 * C (P4, the figure jump): Kodak's market value at its peak and at its low, from th.jump's filled placeholders, beside
 * the yellow film box (Commons, CC BY-SA, cut out) on a dark plate.
 */
import React from "react";
import { DocThumb, Plate, PriceJump, ProductHero, StackWords, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-kodak-ultramax-400-135-film-cartridge-and-box-02-9928b632-cut"
const BOX = "media/business-documentaries-rise-and-fall-of/commons-photo-kodak-ultramax-400-135-film-cartridge-and-box-02-9928b632-cut.png";

export default function ThumbC({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="dark" color="#1b1d24" at={[0.3, 0.5]} w={w} h={h} />
      <ProductHero src={BOX} aspect={1800 / 1201} box={[0.041, 0.228, 0.963, 0.891]} cx={w * 0.31} cy={h * 0.58}
        height={h * 0.52} tilt={7} rim="#ffffff" w={w} h={h} />
      {th.jump ? <PriceJump from={th.jump.from} to={th.jump.to} labels={th.jump.labels} dir={th.jump.dir} at={[0.7, 0.24]} w={w} h={h} /> : null}
      <StackWords text={th.words} w={w} h={h} cap={0.14} align="right" y={h * 0.44} maxW={w * 0.46} />
    </DocThumb>
  );
}
