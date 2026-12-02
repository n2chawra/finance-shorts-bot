/**
 * B (P4, the figure jump): Nokia's smartphones at their peak struck through, what was left two years later, the blue
 * Nokia 3310 (Commons, public domain, cut out) as the subject on a dark plate. Figures are th.jump's placeholders.
 */
import React from "react";
import { DocThumb, Plate, PriceJump, ProductHero, StackWords, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-nokia-3310-blue-58c5ecaf-cut"
const PHONE = "media/business-documentaries-rise-and-fall-of/commons-photo-nokia-3310-blue-58c5ecaf-cut.png";

export default function ThumbB({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="dark" color="#141c2a" at={[0.26, 0.55]} w={w} h={h} />
      <ProductHero src={PHONE} aspect={760 / 1800} box={[0, 0, 1, 1]} cx={w * 0.2} cy={h * 0.5} height={h * 0.92} tilt={-7}
        rim="#cfe0ff" damage={{ grey: 0.15, seed: "nokia-b" }} w={w} h={h} />
      {th.jump ? <PriceJump from={th.jump.from} to={th.jump.to} labels={th.jump.labels} dir={th.jump.dir} at={[0.66, 0.3]} w={w} h={h} /> : null}
      <StackWords text={th.words} w={w} h={h} cap={0.17} align="right" y={h * 0.46} maxW={w * 0.42} />
    </DocThumb>
  );
}
