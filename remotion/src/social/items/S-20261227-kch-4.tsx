// The Statue of Unity from behind and slightly above, looking out over the Narmada: its upper back is open, and inside,
// on top of the two concrete cores, sit the two 250-tonne damper masses. Not to scale.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { CloudSky } from "./art-20261225-kch-1";
import { CORE, DAMP, StatueOfUnity } from "./art-20261227-kch-4";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.story;
const POSE: Pose = { pos: [6.5, 18, -15.5], look: [0, 14.4, 0], fov: 52 };
const at = (p: V3) => toScreen(p, POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[62, 66, -48]} shadowAt={[0, 7, 0]} shadowBox={15} fog={{ near: 60, far: 330 }} fogColor="#c6d9e4" exposure={1.5} softShadows={8} ao={0.8}>
    <StillCam pose={POSE} />
    <CloudSky turn={0.39} />
    <StatueOfUnity />
  </DayStage>
);

const L = at([CORE.x, DAMP.y, -DAMP.z - 0.45]), R = at([-CORE.x, DAMP.y, -DAMP.z - 0.45]);
const Picture: React.FC = () => {
  return (
    <Slide kind="story" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 560, background: "linear-gradient(rgba(6,40,84,.78), rgba(6,40,84,.55) 65%, rgba(6,40,84,0))" }} />
      <Headline kind="story" y={244} size={86} align="center"><span style={{ display: "block", marginBottom: 28 }}>मूर्ति के सीने में छिपे</span><b>250-250 टन के दो वज़न</b></Headline>
      <Callout kind="story" brand={brand} at={L} x={140} y={L[1] - 60} text="250 टन" size={48} />
      <Callout kind="story" brand={brand} at={R} x={940} y={R[1] - 60} text="250 टन" size={48} />
      <div data-text style={{ position: "absolute", left: 42, top: 580, padding: "10px 18px", background: "#fff", color: brand.ink, fontSize: 42, borderRadius: 14, fontWeight: 700, lineHeight: 1.75, whiteSpace: "nowrap", textAlign: "center" }}><b style={{ fontWeight: 800 }}>स्टैच्यू ऑफ़ यूनिटी</b><br />182 मीटर ऊँची</div>
      <div data-text style={{ position: "absolute", left: 540, top: 1416, padding: "12px 24px", background: brand.ink, color: "#fff", fontSize: 42, borderRadius: 14, fontWeight: 700, lineHeight: 1.25, whiteSpace: "nowrap", transform: "translateX(-50%)" }}>हवा में झूलना कम करते हैं</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 440, background: "linear-gradient(rgba(12,16,20,0), rgba(12,16,20,.55))" }} />
      <Foot kind="story" brand={brand} />
      <span data-text data-small style={{ position: "absolute", left: 54, bottom: 334, padding: "6px 16px", borderRadius: 12, background: "rgba(10,20,28,.72)", color: "#fff", fontSize: 25, fontWeight: 600, lineHeight: 1.35, whiteSpace: "nowrap" }}>स्रोत: L&T, Arup · चित्र पैमाने पर नहीं</span>
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "story", slides: [Picture] };
export default item;
