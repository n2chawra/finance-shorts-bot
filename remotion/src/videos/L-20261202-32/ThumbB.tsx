/**
 * B (P4, the figure jump): the mill's whole net worth when Buffett took over, then one year's income tax, Buffett cut out
 * on a dark plate. Figures are th.jump's filled placeholders.
 */
import React from "react";
import { DocThumb, PersonCutout, Plate, PriceJump, StackWords, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-warren-buffett-at-the-2015-selectusa-investment-54450f21-cut"
const WB = "media/business-documentaries-rise-and-fall-of/commons-photo-warren-buffett-at-the-2015-selectusa-investment-54450f21-cut.png";

export default function ThumbB({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="dark" color="#1b1712" at={[0.25, 0.5]} w={w} h={h} />
      <PersonCutout src={WB} aspect={1800 / 1532} box={[0, 0.018, 1, 1]} side="left" height={h * 1.0} grade="bleach" rim="#cfe0ff" w={w} h={h} />
      {th.jump ? <PriceJump from={th.jump.from} to={th.jump.to} labels={th.jump.labels} dir={th.jump.dir} at={[0.7, 0.3]} w={w} h={h} /> : null}
      <StackWords text={th.words} w={w} h={h} cap={0.16} align="right" y={h * 0.5} maxW={w * 0.42} />
    </DocThumb>
  );
}
