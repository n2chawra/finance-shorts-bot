/**
 * A (P1, the ruined product on a crash line): the classic grey Nokia 3310 (Commons, CC BY-SA, cut out), greyed and
 * cracked at the turn of a red crash line on off-white grid paper; the verdict the video proves.
 */
import React from "react";
import { CrashLine, DocThumb, Plate, ProductHero, StackWords, crashKey, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-nokia-3310-grey-front-tidied-and-enhanced-641ebc3d-cut"
const PHONE = "media/business-documentaries-rise-and-fall-of/commons-photo-nokia-3310-grey-front-tidied-and-enhanced-641ebc3d-cut.png";

export default function Thumb({ th, w, h }: ThumbProps) {
  const box: [number, number, number, number] = [0.36, 0.06, 0.97, 0.72];
  const [kx] = crashKey("crash", box);
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="grid" at={[0.62, 0.5]} w={w} h={h} />
      <CrashLine shape="crash" box={box} seed="nokia-2012" w={w} h={h} />
      <ProductHero src={PHONE} aspect={1200 / 1800} box={[0.212, 0.053, 0.791, 0.95]} cx={Math.max(kx, 0.6) * w} cy={h * 0.54} height={h * 0.94} tilt={-8}
        damage={{ grey: 0.3, dust: 0.25, crack: 0.35, seed: "nokia" }} w={w} h={h} />
      <StackWords text={th.words} w={w} h={h} cap={0.16} maxW={w * 0.38} color="#16181d" hi="#d8352a" shadow="light" />
    </DocThumb>
  );
}
