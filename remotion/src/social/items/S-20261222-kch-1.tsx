// The bullet-train tunnel under Thane creek cut straight across on an evening: fishing boats on the creek above,
// the water, the soft mud and the rock, and in the rock the one round tube bored by the 13.6 m machine, lined with
// concrete segments, two tracks side by side inside it and a bullet train on each, their headlights coming out of
// the tube. Seen from above and to the right; the words at the top over the far shore, the figures on the parts.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Line, SIZE, Slide, type SocialItem } from "../kit";
import { BulletTrain, CreekSection, FarShore, FishingBoat, Sky, StillCam, toScreen, TubeSection, TX, type Pose } from "./art-20261222-kch";

const brand = BRANDS["kaise-chalta-hai"];
const POSE: Pose = { pos: [11, 2.2, 92], look: [0, -11.6, 0], fov: 21.5 };
const { w: W, h: H } = SIZE.post;
const at = (p: V3) => toScreen(p, POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[-50, 20, 60]} shadowAt={[0, -14, -10]} shadowBox={60} fog={{ near: 120, far: 420 }} fogColor="#e8c9a8" exposure={1.25} grade={{ base: "day", warmth: 0.2, saturation: 1.08 }}>
    <StillCam pose={POSE} />
    <Sky stops={[[0, "#5d7fae"], [0.55, "#c7a7a3"], [0.86, "#f2c28e"], [1, "#f7d7a8"]]} sunDir={[-0.9, 0.1, -0.4]} />
    <CreekSection />
    <FarShore z={-240} x0={-280} x1={240} />
    <FishingBoat at={[1, 0.1, -22]} yaw={0.3} hull="#2c5d8f" band="#d8452e" flag="#f0b429" />
    <FishingBoat at={[-20, 0.1, -70]} yaw={2.6} s={0.95} hull="#e9e2cf" band="#2f7d4f" flag="#d8452e" />
    <FishingBoat at={[-34, 0.1, -95]} yaw={-0.3} s={0.9} hull="#b8402c" band="#f2c230" flag="#3a6fb0" />
    <TubeSection />
    <BulletTrain x={-TX.track} z0={-5} />
    <BulletTrain x={TX.track} z0={-34} />
  </DayStage>
);

const Picture: React.FC = () => {
  const l = at([-TX.Rb, TX.axis, 0]), r = at([TX.Rb, TX.axis, 0]);
  const t1 = at([-TX.track, TX.floor + 0.4, -2]), t2 = at([TX.track, TX.floor + 0.4, -2]);
  const water = at([10, -2.2, 0]);
  const mid: [number, number] = [(t1[0] + t2[0]) / 2, (t1[1] + t2[1]) / 2];
  return (
    <Slide kind="post" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 330, background: "linear-gradient(rgba(40,24,20,.62), rgba(40,24,20,.3) 65%, rgba(40,24,20,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 260, background: "linear-gradient(rgba(14,16,20,0), rgba(14,16,20,.6) 45%, rgba(14,16,20,.85))" }} />
      <Headline kind="post" y={58} size={76} accent={brand.accent}>समुद्र के <b>नीचे</b> से गुज़रेगी बुलेट ट्रेन</Headline>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={l[0]} y1={l[1]} x2={r[0]} y2={r[1]} stroke={brand.ink} strokeWidth={11} strokeOpacity={0.7} />
        <line x1={l[0]} y1={l[1]} x2={r[0]} y2={r[1]} stroke={brand.accent} strokeWidth={6} />
        {[l, r].map(([x, y], i) => <line key={i} x1={x} y1={y - 24} x2={x} y2={y + 24} stroke={brand.accent} strokeWidth={6} strokeLinecap="round" />)}
        {[t1, t2].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={13} fill={brand.accent} stroke={brand.ink} strokeWidth={5} />)}
        {[t1, t2].map(([x, y], i) => <line key={`l${i}`} x1={x} y1={y + 12} x2={mid[0]} y2={mid[1] + 120} stroke={brand.accent} strokeWidth={5} />)}
      </svg>
      <Callout kind="post" brand={brand} at={r} x={Math.min(W - 200, r[0] + 20)} y={r[1] - 170} text="खुदाई: 13.6 मीटर" size={38} />
      <Callout kind="post" brand={brand} at={[mid[0], mid[1] + 120]} x={mid[0]} y={mid[1] + 150} text="एक सुरंग, दोनों पटरियाँ" size={38} />
      <Callout kind="post" brand={brand} at={water} x={Math.min(W - 160, water[0] + 200)} y={water[1] + 100} text="ठाणे खाड़ी" size={38} />
      <Line kind="post" bottom={104} size={42} bg="rgba(15,44,59,.9)"><span style={{ color: brand.accent }}>21 किमी</span> सुरंग, <span style={{ color: brand.accent }}>7 किमी</span> खाड़ी के नीचे</Line>
      <Foot kind="post" brand={brand} source="स्रोत: NHSRCL" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [Picture] };
export default item;
