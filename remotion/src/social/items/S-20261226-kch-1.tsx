// The Taj Mahal's tomb cut open through the middle on a clear morning: the ceiling visitors see is a second, low dome,
// far below the white outer one, with nothing but dark empty space between them.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, SIZE, Slide, type SocialItem } from "../kit";
import { Sky, StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { MARK, TajCut } from "./art-20261226-kch-1";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.post;
/** the world is drawn at 1 unit = 2.5 m */
const S = 0.4;
const k = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];
const AZ = (20 * Math.PI) / 180, D = 220;
const POSE: Pose = { pos: k([-D * Math.sin(AZ), 36, D * Math.cos(AZ)]), look: k([-2, 36, 0]), fov: 22.2 };
const SUN: V3 = [-46, 74, 78];
const px = (p: V3) => toScreen(k(p), POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={SUN} shadowAt={k([0, 24, 0])} shadowBox={27} fog={{ near: 115, far: 380 }} fogColor="#f0d9b8" exposure={1.12} softShadows={7}
    grade={{ base: "day", warmth: 0.12, contrast: 0.42, saturation: 1.16 }} ao={0.8}>
    <StillCam pose={POSE} />
    <Sky stops={[[0, "#2d679f"], [0.84, "#3f82bb"], [0.91, "#7fb0d0"], [0.965, "#e8cfae"], [1, "#f6dbb0"]]} />
    <group scale={S}><TajCut /></group>
  </DayStage>
);

const One: React.FC = () => {
  const outer = px(MARK.outer), gap = px(MARK.gap), inner = px(MARK.inner);
  return (
    <Slide kind="post" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 330, background: "linear-gradient(rgba(10,38,66,.82), rgba(10,38,66,.55) 60%, rgba(10,38,66,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 130, background: "linear-gradient(rgba(15,30,42,0), rgba(15,30,42,.85))" }} />
      <Callout kind="post" brand={brand} at={outer} x={872} y={outer[1] - 110} text="बाहर वाला गुंबद" size={42} />
      <Callout kind="post" brand={brand} at={gap} x={890} y={gap[1] + 20} text="खाली जगह" size={42} />
      <Callout kind="post" brand={brand} at={inner} x={836} y={inner[1] + 128} text="अंदर दिखने वाली छत" size={42} />
      <Headline kind="post" y={46} size={76} accent={brand.accent}>ताज के <b>अंदर दिखती छत</b> बाहर वाला गुंबद नहीं</Headline>
      <Foot kind="post" brand={brand} source="स्रोत: tajmahal.gov.in, Smarthistory" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [One] };
export default item;
