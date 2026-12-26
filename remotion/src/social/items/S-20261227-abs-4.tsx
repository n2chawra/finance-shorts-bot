/**
 * S-20261227-abs-4 (Story, fact): Boeing's 2010 ultimate-load test. A 787 test airframe seen from high up off its nose in
 * a test hall; load lines from a blue lattice rig pull both wings into a bow. The wings' rest line is dashed at true
 * scale (60 m span, about 25 feet of rise at the tips, computed on the same model). The rig is an illustration.
 */
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Foot, Headline, Line, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261225-abs-1";
import { Cone, HallWorker } from "./art-20261226-abs-4";
import { Airframe, DataDesk, Rig, RISE, TestHall, wingAt } from "./art-20261227-abs-4";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.story;
const LOOK: V3 = [6.6, 8, -8], YAW = 0.36, PITCH = 0.35, D = 117; // a long lens from high up, off the nose
const POSE: Pose = { pos: [LOOK[0] + D * Math.sin(YAW) * Math.cos(PITCH), LOOK[1] + D * Math.sin(PITCH), LOOK[2] + D * Math.cos(YAW) * Math.cos(PITCH)], look: LOOK, fov: 46 };
const px = (p: V3) => toScreen(p, POSE, W, H);

const rest = px(wingAt(0.8, 0, 0, -1));

const Art: React.FC = () => (
  <DayStage sun={[-34, 60, 26]} fog={{ near: 135, far: 380 }} fogColor="#a9bac4" shadowAt={[0, 6, -4]} shadowBox={42} softShadows={6} exposure={1.12} grade={{ base: "day", warmth: 0.08, saturation: 1.1 }}>
    <StillCam pose={POSE} far={300} />
    <TestHall /><Airframe /><Rig />
    <HallWorker at={[11.5, 0, 12]} yaw={2.9} hands={[[-0.3, 1.0, 0.2], [0.45, 1.85, 0.35]]} />
    <DataDesk at={[17, 0, 9]} yaw={0.5} />
    <Cone at={[8.6, 0, 14]} />
  </DayStage>
);

/** the wings at rest (dashed) and the tips' rise, laid over the model through the same camera */
const Rest: React.FC = () => {
  const edge = (side: number) => {
    const s = Array.from({ length: 41 }, (_, i) => 0.26 + (i / 40) * 0.74);
    return [...s.map((q) => px(wingAt(q, 0, 0, side))), ...s.reverse().map((q) => px(wingAt(q, 1, 0, side)))].map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
  };
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {[[brand.ink, 11], [brand.accent, 5]].map(([c, w]) => <path key={c} d={`M112 1236L${rest[0]} ${rest[1] + 6}`} stroke={c as string} strokeWidth={w as number} strokeLinecap="round" />)}
      {[1, -1].map((side) => {
        const top = px(wingAt(1, 0.5, RISE, side)), r = wingAt(1, 0.5, RISE, side), low = px([r[0], r[1] - RISE, r[2]]);
        return (
          <g key={side}>
            <polygon points={edge(side)} fill="rgba(87,212,255,.22)" stroke={brand.ink} strokeWidth={9} strokeLinejoin="round" opacity={0.55} />
            <polygon points={edge(side)} fill="none" stroke={brand.accent} strokeWidth={5} strokeDasharray="17 10" strokeLinejoin="round" />
            {[[brand.ink, 13], ["#ffd84a", 7]].map(([c, w]) => <path key={c} d={`M${low[0]} ${low[1]}L${top[0]} ${top[1] + 6}M${top[0] - 15} ${top[1] + 24}L${top[0]} ${top[1] + 4}L${top[0] + 15} ${top[1] + 24}`} fill="none" stroke={c as string} strokeWidth={w as number} strokeLinecap="round" strokeLinejoin="round" />)}
          </g>
        );
      })}
    </svg>
  );
};

const tip = px(wingAt(1, 0, 0, 1));
const Picture: React.FC = () => (
  <Slide kind="story" bg="#0b0f17" art={<><Art /><Rest /></>}>
    <Scrim top={620} bottom={560} color="8,14,22" />
    <Headline kind="story" y={250} size={84} accent={brand.accent} align="center">Boeing bent this 787’s wings <b>25&nbsp;feet.</b> On purpose.</Headline>
    <Line kind="story" x={W - 440} w={400} y={tip[1] + 88} size={42} align="right" bg="#ffd84a" color={brand.ink} weight={800}>about 25&nbsp;feet</Line>
    <Line kind="story" x={40} w={400} y={1235} size={36} bg="rgba(11,15,23,.86)" color={brand.accent}>wing at rest</Line>
    <Line kind="story" y={1375} size={42} align="center" bg={brand.paper} color={brand.ink} weight={800}>Load: 150% of the most extreme forces expected in service</Line>
    <Foot kind="story" brand={brand} />
    <Line kind="story" bottom={334} w={680} size={32} weight={700}>Ground test, 2010 · Source: Boeing</Line>
  </Slide>
);

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "story", slides: [Picture] };
export default item;
