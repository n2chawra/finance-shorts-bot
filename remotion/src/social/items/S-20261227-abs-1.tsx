/**
 * S-20261227-abs-1 (post, part_for): a quiz picture. Low on a down escalator, a red sneaker on its step right beside the
 * black brush on the skirt panel; the brush runs up past it with the balustrade. A ring marks the brush; the picture never
 * says what it is for. Model: art-20261227-abs-1.tsx.
 */
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Choices, Foot, Headline, SAFE, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261225-abs-1";
import { BRUSH_OUT, BRUSH_Y, Escalator, Hall, Riders, TAN } from "./art-20261227-abs-1";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.post;
const POSE: Pose = { pos: [-7.4, 1.7, -5.5], look: [2.6, 1.8, -2.7], fov: 66 };
const BX = -0.6;
const spot: V3 = [BX, BX * TAN + BRUSH_Y, -BRUSH_OUT / 2];

const Scene: React.FC = () => (
  <DayStage sun={[-16, 24, -13]} shadowAt={[4, 3, -4]} shadowBox={17} softShadows={10} fog={{ near: 30, far: 130 }} fogColor="#f3e6cf" toneMap="aces" exposure={0.8}
    grade={{ base: "day", warmth: 0.08, saturation: 1.08 }}>
    <StillCam pose={POSE} far={400} />
    <Hall />
    <Escalator />
    <Riders />
  </DayStage>
);

const Picture: React.FC = () => {
  const [x, y] = toScreen(spot, POSE, W, H);
  const R = 84;
  return (
    <Slide kind="post" art={<Scene />}>
      <Scrim top={230} bottom={210} color="10,16,24" />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[[20, 0.55, brand.ink], [10, 1, brand.accent]].map(([w, o, c]) => <circle key={String(w)} cx={x} cy={y} r={R} stroke={String(c)} strokeWidth={Number(w)} opacity={Number(o)} fill="none" />)}
      </svg>
      <Headline kind="post" y={SAFE.post.top} size={82} accent={brand.accent}>What is this <b>brush</b> for?</Headline>
      <Choices kind="post" brand={brand} bottom={96} w={560} size={42} options={["Cleaning shoes", "Guarding the gap", "Quieting the steps"]} />
      <Foot kind="post" brand={brand} source="Source: Elevator World" />
    </Slide>
  );
};

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "post", slides: [Picture] };
export default item;
