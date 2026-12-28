// A living root bridge in Meghalaya after rain, seen from the far bank a little above it: the roots run out of the
// rubber fig, over the stream, toward us.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Line, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { Sky } from "./art-20261222-kch";
import { project, ShiftCam, type ShiftPose } from "./art-20261228-kch-1";
import { deckAt, Place, Walker } from "./art-20261229-kch-1";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.post;
const POSE: ShiftPose = { pos: [7.6, 6.1, 8.3], look: [-3.0, 0.3, -0.5], fov: 53, shift: 0 };
const px = (p: V3) => project(p, POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[26, 58, 34]} shadowAt={[-1, 0, 0]} shadowBox={15} fog={{ near: 17, far: 60 }} fogColor="#c6d9b8" exposure={1.8} grain={0.008} softShadows={6}
    grade={{ base: "day", warmth: 0.18, contrast: 0.5, saturation: 1.28 }} ao={0.9}>
    <ShiftCam pose={POSE} w={W} h={H} />
    <Sky stops={[[0, "#8fb0a4"], [0.6, "#c3d6c2"], [1, "#dfe8d2"]]} />
    <Place />
    <Walker t={0.61} side={0.05} back woman basket top="#8f2f3a" low="#a8322f" />
    <Walker t={0.4} side={-0.1} back top="#e9e2d0" low="#33475e" phase={-1} />
    <Walker t={0.17} side={0.1} woman top="#d9a63a" low="#1f6f6a" phase={-1} hand={-1} />
  </DayStage>
);

const One: React.FC = () => (
  <Slide kind="post" art={<Art />}>
    <Scrim top={300} bottom={330} color="10,24,14" />
    <Headline kind="post" y={46} size={96} accent={brand.accent}>यह पुल बनाया नहीं,<br /><b>उगाया गया है!</b></Headline>
    <Callout kind="post" brand={brand} at={px([-8.6, 2.7, 0.3])} x={600} y={440} text="रबर का पेड़" size={42} />
    <Callout kind="post" brand={brand} at={px(deckAt(0.6, 0.98, 0.92))} x={690} y={1040} text="उसी की ज़िंदा जड़ें" size={42} />
    <Line kind="post" bottom={104} size={44}>मेघालय की बारिश में लकड़ी के पुल सड़ जाते हैं या बाढ़ में बह जाते हैं।</Line>
    <Foot kind="post" brand={brand} source="स्रोत: TU Munich" />
  </Slide>
);

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [One] };
export default item;
