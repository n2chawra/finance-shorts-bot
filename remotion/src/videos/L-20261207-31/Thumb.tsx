/**
 * A (P1, the ruined product on a crash chart): the yellow Kodak film box and its roll (Commons, CC BY-SA, cut out),
 * greyed and dusty, sitting on the turning point of a crash line on grid paper; the verdict the video proves.
 */
import React from "react";
import { CrashLine, DocThumb, Plate, ProductHero, StackWords, type ThumbProps } from "../../doc/thumb";

// staged for the render: "media:commons-photo-kodak-ultramax-400-135-film-cartridge-and-box-02-9928b632-cut"
const BOX = "media/business-documentaries-rise-and-fall-of/commons-photo-kodak-ultramax-400-135-film-cartridge-and-box-02-9928b632-cut.png";

export default function Thumb({ th, w, h }: ThumbProps) {
  const line: [number, number, number, number] = [0.46, 0.06, 0.97, 0.62];
    return (
    <DocThumb w={w} h={h}>
      <Plate kind="grid" at={[0.6, 0.45]} w={w} h={h} />
      <CrashLine shape="crash" box={line} seed="kodak-a" w={w} h={h} />
      <ProductHero src={BOX} aspect={1800 / 1201} box={[0.041, 0.228, 0.963, 0.891]} cx={w * 0.72} cy={h * 0.62}
        height={h * 0.5} tilt={-8} rim="#ffffff" damage={{ grey: 0.55, dust: 0.5, crack: 0.4, seed: "kodak-a" }} w={w} h={h} />
      <StackWords text={th.words} w={w} h={h} cap={0.2} maxW={w * 0.42} color="#16181d" hi="#d8352a" shadow="light" />
    </DocThumb>
  );
}
