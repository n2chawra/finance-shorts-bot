/**
 * S-20261228-abs-1 (post, cutaway): a home fire sprinkler cut open in its ceiling. The orange pipe above is full of water,
 * the plug under it is held shut by a small red glass bulb; far behind, a pan burns on the cooker. The words sit at the
 * bottom. Model: art-20261228-abs-1.tsx.
 */
import React from "react";
import { DayStage } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261225-abs-1";
import { BULB, PLUG, Sprinkler } from "./art-20261228-abs-1";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.post;
const POSE: Pose = { pos: [0.9, -1.3, 11.4], look: [0, -1.1, 0], fov: 58 };

const Scene: React.FC = () => (
  <DayStage sun={[-12, 9, 22]} shadowAt={[0, 0, 0]} shadowBox={9} softShadows={8} fog={{ near: 900, far: 4000 }} fogColor="#3b3a3a" toneMap="aces" exposure={0.8}
    focus={[0, -1.6, 0]} bokeh={1.6} grade={{ base: "day", warmth: 0.06, saturation: 1.08 }}>
    <StillCam pose={POSE} far={1200} />
    <Sprinkler eye={POSE.pos} fx={-185} />
  </DayStage>
);

const Picture: React.FC = () => {
  const bulb = toScreen(BULB, POSE, W, H), plug = toScreen(PLUG, POSE, W, H), water = toScreen([-3.2, 3.88, 0], POSE, W, H);
  return (
    <Slide kind="post" art={<Scene />}>
      <Scrim bottom={400} color="10,14,20" />
      <Callout kind="post" brand={brand} at={[water[0] + 120, water[1]]} x={170} y={water[1]} text="Water" />
      <Callout kind="post" brand={brand} at={[plug[0] - 24, plug[1]]} x={170} y={plug[1]} text="Plug" />
      <Callout kind="post" brand={brand} at={[bulb[0] + 26, bulb[1]]} x={878} y={bulb[1]} text="Glass bulb" size={44} />
      <div style={{ position: "absolute", right: 36, top: bulb[1] + 48, whiteSpace: "nowrap", background: brand.ink, color: brand.paper, borderRadius: 14, padding: "12px 17px", textAlign: "center", fontSize: 36, fontWeight: 700, lineHeight: 1.22, boxShadow: "0 6px 18px rgba(0,0,0,.35)" }}>
        <span data-text style={{ display: "block" }}>Home sprinkler</span><span data-text style={{ display: "block" }}>opens at</span><span data-text style={{ display: "block", color: "#ff8f7a" }}>135°-165°F</span>
      </div>
      <Headline kind="post" bottom={104} size={74} accent={brand.accent}>This <b>bit of glass</b> holds back all that water</Headline>
      <Foot kind="post" brand={brand} source="Source: Home Fire Sprinkler Coalition" />
    </Slide>
  );
};

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "post", slides: [Picture] };
export default item;
