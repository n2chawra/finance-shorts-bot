// Chand Baori at Abhaneri in hard desert noon light, cut open down the middle and seen from in front of the cut,
// a little above the ground: 13 storeys of criss-cross steps on the back and left, the pavilion side on the right,
// green water at the bottom. The words sit low, on the cut earth under the water.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Line, SIZE, Slide, type SocialItem } from "../kit";
import { Sky } from "./art-20261222-kch";
import { project, ShiftCam, type ShiftPose } from "./art-20261228-kch-1";
import { ChandBaori, landing, Visitors } from "./art-20261230-kch-1";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.post;
const POSE: ShiftPose = { pos: [-13, 27, 49], look: [0.2, -10.2, -3], fov: 47, shift: 0 };
const px = (p: V3) => project(p, POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[-3, 40, 38]} shadowAt={[-2, -8, -8]} shadowBox={34} fog={{ near: 130, far: 420 }} fogColor="#e6dcc4" exposure={1.0} softShadows={3}
    grade={{ base: "day", warmth: 0.1, contrast: 0.45, saturation: 1.12 }} ao={0.9}>
    <ShiftCam pose={POSE} w={W} h={H} />
    <Sky stops={[[0, "#5f9fd0"], [0.7, "#a9cbe0"], [1, "#eadfc6"]]} />
    <ChandBaori />
    <Visitors />
  </DayStage>
);

const One: React.FC = () => {
  const man = landing("left", 3, 0), pav: V3 = [8.4, -5.4, -6];
  return (
    <Slide kind="post" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 380, background: "linear-gradient(rgba(38,24,12,0), rgba(38,24,12,.72) 40%, rgba(38,24,12,.9))" }} />
      <Callout kind="post" brand={brand} at={px([man[0], man[1] + 2.5, man[2]])} x={210} y={150} text="एक आदमी" size={40} />
      <Callout kind="post" brand={brand} at={px(pav)} x={860} y={150} text="महल वाली तरफ़" size={40} />
      <Line kind="post" bottom={326} size={42} align="center" color="#ffe9b0">चाँद बावड़ी, राजस्थान</Line>
      <Headline kind="post" bottom={112} size={86} accent={brand.accent} align="center"><b>3,500</b> सीढ़ियाँ,<br /><b>13</b> मंज़िल नीचे</Headline>
      <Foot kind="post" brand={brand} source="स्रोत: Incredible India (पर्यटन मंत्रालय)" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [One] };
export default item;
