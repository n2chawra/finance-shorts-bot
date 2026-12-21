// Answer Story of S-20261222-kch-3: the same question and choices, शून्य marked right, and why: the bridge is
// joined with rivets. The art: one riveted joint of the truss, close and from below, the gusset plate's grid of rivet
// heads in focus, the rest of the bridge soft against the evening sky behind.
import React from "react";
import { DayStage } from "../../three/daylight/stage";
import { HowrahBridge } from "../../three/daylight/howrah";
import { BRANDS, Callout, Choices, Foot, Headline, Line, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { HOWRAH_SOURCE, OPTIONS, QUESTION, RivetJoint, Sky, StillCam, toScreen, type Pose } from "./art-20261222-kch";

const brand = BRANDS["kaise-chalta-hai"];
const POSE: Pose = { pos: [2.2, -3.4, 4.6], look: [-0.1, -0.2, 0.3], fov: 50 };
const { w: W, h: H } = SIZE.story;

const Art: React.FC = () => (
  <DayStage sun={[-12, 10, 14]} shadowAt={[0, 0, 0]} shadowBox={6} fog={{ near: 60, far: 500 }} fogColor="#e9d6bd" exposure={1.3} focus={[0, -0.2, 0.4]} bokeh={4}
    grade={{ base: "day", warmth: 0.14 }}>
    <StillCam pose={POSE} />
    <Sky stops={[[0, "#3f6fa6"], [0.55, "#9fb6cf"], [0.9, "#efd2a6"], [1, "#f3dab0"]]} />
    <RivetJoint />
    <group position={[40, -40, -170]} rotation-y={0.5} scale={2}>
      <HowrahBridge />
    </group>
  </DayStage>
);

const Picture: React.FC = () => {
  const r = toScreen([-0.65, -0.55, 0.42], POSE, W, H);
  return (
    <Slide kind="story" art={<Art />}>
      <Scrim top={900} bottom={560} color="16,22,30" />
      <Headline kind="story" y={262} size={64} accent={brand.accent}>{QUESTION[0]} <b>{QUESTION[1]}</b> {QUESTION[2]}</Headline>
      <Choices kind="story" brand={brand} options={OPTIONS} right={0} y={470} size={46} />
      <Callout kind="story" brand={brand} at={r} x={Math.max(200, r[0] - 120)} y={r[1] + 170} text="रिवेट" size={46} />
      <Line kind="story" bottom={380} size={44} bg="rgba(15,44,59,.92)">पूरा पुल <span style={{ color: brand.accent }}>रिवेट</span> से जुड़ा है, नट-बोल्ट से नहीं</Line>
      <Foot kind="story" brand={brand} source={HOWRAH_SOURCE} />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "story", slides: [Picture] };
export default item;
