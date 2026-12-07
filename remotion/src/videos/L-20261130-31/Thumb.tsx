/**
 * A (P1, the ruined product on a crash line): real Beanie Babies with their heart tags (Commons, CC BY-SA, cut out),
 * greyed and cracked at the bottom of a red crash line on off-white grid paper; the question the video answers.
 */
import React from "react";
import { CrashLine, DocThumb, Plate, ProductHero, StackWords, crashKey, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-mom-s-beanies-9120344523-779ab2ee"
const BEANIES = "media/business-documentaries-rise-and-fall-of/commons-photo-mom-s-beanies-9120344523-779ab2ee.jpg";

export default function Thumb({ th, w, h }: ThumbProps) {
  const box: [number, number, number, number] = [0.34, 0.06, 0.97, 0.7];
  const [kx] = crashKey("crash", box);
  return (
    <DocThumb w={w} h={h}>
      <Plate kind="grid" at={[0.62, 0.5]} w={w} h={h} />
      <CrashLine shape="crash" box={box} seed="beanie-1999" w={w} h={h} />
      <ProductHero src={BEANIES} aspect={1350 / 1800} box={[0.04, 0.03, 0.96, 0.97]} cx={Math.max(kx, 0.62) * w} cy={h * 0.6} height={h * 0.86} tilt={-6}
        damage={{ grey: 0.35, dust: 0.25, crack: 0.3, seed: "beanies" }} w={w} h={h} />
      <StackWords text={th.words} w={w} h={h} cap={0.15} maxW={w * 0.36} color="#16181d" hi="#d8352a" shadow="light" />
    </DocThumb>
  );
}
