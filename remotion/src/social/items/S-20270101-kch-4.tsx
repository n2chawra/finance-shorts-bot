// An Arjun tank driving on the Dhola-Sadiya bridge, seen from just off the deck in low evening sun: the long deck and
// its piers run back over the braided river to green banks and hills. The headline sits in the evening sky.
import React from "react";
import { DayStage } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Line, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { BridgeScene, DY } from "./art-20270101-kch-4";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.story;
const TANK: [number, number, number] = [2.0, DY, -1];
const CAM: Pose = { pos: [15.5, 19.2, 25], look: [3.6, 9.6, -2], fov: 48 };

const Picture: React.FC = () => {
  const t = toScreen([TANK[0] - 0.8, DY + 2.5, 0], CAM, W, H);
  return (
    <Slide kind="story" art={
      <DayStage sun={[34, 24, 20]} shadowAt={[0, DY, -8]} shadowBox={34} softShadows={6} ao={0.8} fog={{ near: 80, far: 520 }} fogColor="#c3d6e2" exposure={1.3} vignette={0.12}
        grade={{ base: "day", contrast: 0.5, saturation: 1.14, warmth: 0.12 }}>
        <StillCam pose={CAM} /><BridgeScene tank={TANK} />
      </DayStage>
    }>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 700, background: "linear-gradient(rgba(12,52,86,.66), rgba(12,52,86,.55) 66%, rgba(12,52,86,0))" }} />
      <Scrim bottom={460} />
      <Headline kind="story" x={40} w={1000} y={258} size={90} align="center" accent={brand.accent}><span style={{ display: "block", lineHeight: 1.3, whiteSpace: "nowrap" }}><b>ढोला-सदिया पुल, असम</b></span></Headline>
      <Headline kind="story" x={40} w={1000} y={390} size={62} align="center"><span style={{ display: "block", lineHeight: 1.36 }}>60 टन के टैंक का भार झेल सकता है</span></Headline>
      <Line kind="story" x={0} w={W} y={492} size={42} align="center" color={brand.ink} bg={brand.paper} weight={800}>लंबाई 9.15 किमी</Line>
      <Callout kind="story" brand={brand} at={t} x={232} y={t[1] - 190} text="अर्जुन टैंक" size={48} />
      <Foot kind="story" brand={brand} />
      <div style={{ position: "absolute", left: 60, bottom: 340, padding: "4px 18px 6px", borderRadius: 12, background: "rgba(10,28,42,.9)" }}>
        <span data-text data-small style={{ fontSize: 36, fontWeight: 700, color: "#ffffff" }}>स्रोत: PIB</span>
      </div>
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "story", slides: [Picture] };
export default item;
