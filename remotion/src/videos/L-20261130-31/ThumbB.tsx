/**
 * B (P4, the figure jump): the average eBay price of a Beanie Baby in 1998 struck through, what one is worth today
 * (Fortune), the cut-out Beanies as the subject on a dark plate. Figures are th.jump's filled placeholders.
 */
import React from "react";
import { DocThumb, Plate, PriceJump, ProductHero, StackWords, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-mom-s-beanies-9120344523-779ab2ee"
const BEANIES = "media/business-documentaries-rise-and-fall-of/commons-photo-mom-s-beanies-9120344523-779ab2ee.jpg";

export default function ThumbB({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="dark" color="#2a1a1a" at={[0.28, 0.6]} w={w} h={h} />
      <ProductHero src={BEANIES} aspect={1350 / 1800} box={[0.04, 0.03, 0.96, 0.97]} cx={w * 0.22} cy={h * 0.52} height={h * 0.9} tilt={-5}
        rim="#ffd9c0" damage={{ grey: 0.2, seed: "beanies-b" }} w={w} h={h} />
      {th.jump ? <PriceJump from={th.jump.from} to={th.jump.to} labels={th.jump.labels} dir={th.jump.dir} at={[0.68, 0.3]} w={w} h={h} /> : null}
      <StackWords text={th.words} w={w} h={h} cap={0.17} align="right" y={h * 0.44} maxW={w * 0.4} />
    </DocThumb>
  );
}
