/**
 * A (P3, the real person, dark and quiet): Warren Buffett (Commons, licensed photo, cut out) big on the right, lit dark,
 * a green line rising behind him for what he built; two quiet words.
 */
import React from "react";
import { CrashLine, DocThumb, PersonCutout, Plate, StackWords, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-warren-buffett-at-the-2015-selectusa-investment-54450f21-cut"
const WB = "media/business-documentaries-rise-and-fall-of/commons-photo-warren-buffett-at-the-2015-selectusa-investment-54450f21-cut.png";

export default function Thumb({ th, w, h }: ThumbProps) {
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="dark" color="#161a22" at={[0.68, 0.45]} w={w} h={h} />
      <CrashLine points={[[0, 0.95], [0.25, 0.85], [0.45, 0.7], [0.65, 0.48], [0.82, 0.25], [1, 0.02]]} box={[0.04, 0.1, 0.6, 0.6]} seed="berkshire" w={w} h={h} />
      <PersonCutout src={WB} aspect={1800 / 1532} box={[0, 0.018, 1, 1]} side="right" height={h * 1.05} grade="bleach" rim="#ffd9a0" w={w} h={h} />
      <StackWords text={th.words} w={w} h={h} cap={0.15} maxW={w * 0.42} y={h * 0.64} />
    </DocThumb>
  );
}
