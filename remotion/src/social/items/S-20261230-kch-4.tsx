// Kumbhalgarh's wall from a drone just outside it in late-afternoon side light: eight riders abreast come along the
// top toward us, the pot-bellied bastions line its outer face and the wall winds on over the Aravalli crests.
// The words sit low, on the wall's own stone.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Line, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { KS, Kumbhalgarh, WALL, riderAt, wallPoint } from "./art-20261230-kch-4";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.story;
const k = (p: V3): V3 => [p[0] * KS, p[1] * KS, p[2] * KS];
const POSE: Pose = { pos: k([3.2, WALL.H + 9.2, 1.5]), look: k([-6.4, WALL.H - 3.6, -45.5]), fov: 54 };
const at = (p: V3) => toScreen(k(p), POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[-95, 62, 48]} shadowAt={k(wallPoint(60, 0, WALL.H))} shadowBox={34} fog={{ near: 55, far: 430 }} fogColor="#dccdb0" exposure={1.38} softShadows={5} ao={0.7}
    grade={{ base: "day", warmth: 0.3, contrast: 0.5, saturation: 1.12 }} vignette={0.18}>
    <StillCam pose={POSE} />
    <Kumbhalgarh />
  </DayStage>
);

const Picture: React.FC = () => {
  const r = riderAt(5), head = at([r[0], r[1] + 3.25, r[2]]);
  return (
    <Slide kind="story" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 900, background: "linear-gradient(rgba(34,22,10,0), rgba(34,22,10,.62) 38%, rgba(34,22,10,.8))" }} />
      <Callout kind="story" brand={brand} at={[head[0], head[1]]} x={790} y={head[1] - 290} text="8 घोड़े एक साथ" size={46} />
      <Line kind="story" y={1262} size={42} color="#ffe9b8">क्या आप जानते हैं?</Line>
      <Headline kind="story" y={1322} size={96}><b>36 किमी</b> लंबी दीवार!</Headline>
      <Line kind="story" y={1452} size={44}>कुंभलगढ़ किला, राजस्थान</Line>
      <Foot kind="story" brand={brand} source="स्रोत: Incredible India (पर्यटन मंत्रालय)" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "story", slides: [Picture] };
export default item;
