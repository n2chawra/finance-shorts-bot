// Bhakra Dam cut open from just downstream: the section with its galleries in front, the spillway and powerhouses
// running back into the gorge, and one gallery seen from inside.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, SIZE, Slide, type SocialItem } from "../kit";
import { Sky } from "./art-20261222-kch";
import { project, ShiftCam, type ShiftPose } from "./art-20261228-kch-1";
import { Bhakra, GH, GW, GX, LEVELS, SPILL, Tunnel, WATER } from "./art-20270101-kch-1";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.post;
const TARGET: V3 = [4.8, 8.6, -7], YAW = (31 * Math.PI) / 180, PITCH = (13.5 * Math.PI) / 180, DIST = 73;
const POSE: ShiftPose = {
  pos: [TARGET[0] + DIST * Math.sin(YAW) * Math.cos(PITCH), TARGET[1] + DIST * Math.sin(PITCH), TARGET[2] + DIST * Math.cos(YAW) * Math.cos(PITCH)],
  look: TARGET, fov: 34, shift: 0,
};
const px = (p: V3) => project(p, POSE, W, H);
const IN = { x: 594, y: 892, w: 432, h: 368 };

const Art: React.FC = () => (
  <DayStage sun={[34, 36, 22]} shadowAt={[4, 4, -14]} shadowBox={36} fog={{ near: 90, far: 260 }} fogColor="#cfdfe8" exposure={1.15} softShadows={3}
    grade={{ base: "day", warmth: 0.1, contrast: 0.35, saturation: 1.15 }} ao={0.9} vignette={0.15}>
    <ShiftCam pose={POSE} w={W} h={H} />
    <Sky stops={[[0, "#1b6bb0"], [0.6, "#3f93cf"], [0.9, "#a9d2ea"], [1, "#e6eee8"]]} />
    <Bhakra />
  </DayStage>
);

const Inside: React.FC = () => (
  <DayStage under size={[IN.w, IN.h]} sun={[3, 8, 10]} shadowBox={6} fog={{ near: 6, far: 34 }} fogColor="#2b1d10" exposure={1.25} ao={1} vignette={0.3}>
    <ShiftCam pose={{ pos: [0.12, 1.75, 3.6], look: [0, 1.35, -3], fov: 46, shift: 0 }} w={IN.w} h={IN.h} />
    <Tunnel />
  </DayStage>
);

const One: React.FC = () => {
  const gp = px([GX, LEVELS[1]! + GH / 2, 0.1]), [zs, ze] = SPILL;
  return (
    <Slide kind="post" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 290, background: "linear-gradient(rgba(5,30,55,.85), rgba(5,30,55,.5) 68%, rgba(5,30,55,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 150, background: "linear-gradient(rgba(12,10,8,0), rgba(12,10,8,.8))" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={gp[0] + 42} y1={gp[1]} x2={IN.x + 60} y2={IN.y + 6} stroke="#0f2c3b" strokeWidth={11} strokeLinecap="round" opacity={0.7} />
        <line x1={gp[0] + 42} y1={gp[1]} x2={IN.x + 60} y2={IN.y + 6} stroke={brand.accent} strokeWidth={5} strokeLinecap="round" />
        <circle cx={gp[0]} cy={gp[1]} r={42} fill="none" stroke={brand.accent} strokeWidth={6} />
      </svg>
      <div style={{ position: "absolute", left: IN.x, top: IN.y, width: IN.w, height: IN.h, borderRadius: 30, overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,.55)" }}>
        <div style={{ position: "relative", width: IN.w, height: IN.h }}><Inside /></div>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, border: `6px solid ${brand.accent}` }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center" }}>
          <span data-text style={{ display: "inline-block", background: brand.paper, color: brand.ink, fontSize: 38, fontWeight: 800, lineHeight: 1.25, padding: "8px 22px", borderRadius: 14 }}>गैलरी के अंदर</span>
        </div>
      </div>
      <Callout kind="post" brand={brand} at={px([-13, WATER, -10])} x={150} y={px([-13, WATER, -10])[1] - 92} text="जलाशय" />
      <Callout kind="post" brand={brand} at={px([1.6, 16.4, (zs + ze) / 2])} x={790} y={354} text="स्पिलवे गेट" />
      <Callout kind="post" brand={brand} at={[1048, 832]} x={926} y={690} text="सतलुज नदी" />
      <Headline kind="post" size={82} accent={brand.accent} align="center" y={58}>भाखड़ा बाँध के अंदर<br /><b>लगभग 5 किमी</b> गैलरी</Headline>
      <Foot kind="post" brand={brand} />
      <div style={{ position: "absolute", left: 44, bottom: 40, background: "rgba(8,16,24,.9)", borderRadius: 14, padding: "8px 20px" }}>
        <span data-text data-small style={{ fontSize: 34, fontWeight: 800, color: "#ffffff" }}>स्रोत: BBMB</span>
      </div>
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [One] };
export default item;
