// Kolkata's East-West metro under the Hooghly, cut open along the tunnels: the river and its bed sliced in a
// stepped section, both tunnels 13 m below the riverbed (KMRC) with a train in each, ferries and country boats on
// the water, and Howrah Bridge upstream.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { Banks, Ferry, HowrahBridge } from "../../three/daylight/howrah";
import { BRANDS, Callout, Foot, Headline, Line, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { HG, HooghlyWorld, StillCam, toScreen, type Pose } from "./art-20261219-kch";

const brand = BRANDS["kaise-chalta-hai"];
const S = 0.25;
const sc = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];
const POSE_M: Pose = { pos: [16, 6, 44], look: [-4, -14, -6], fov: 55 };
const POSE: Pose = { pos: sc(POSE_M.pos), look: sc(POSE_M.look), fov: POSE_M.fov };
const { w: W, h: H } = SIZE.post;
const at = (p: V3) => toScreen(sc(p), POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[14, 15, 18]} shadowAt={sc([0, -12, -8])} shadowBox={60 * S} fog={{ near: 350 * S, far: 2600 * S }} fogColor="#dfe2de" exposure={1.4}>
    <StillCam pose={POSE} />
    <group scale={S}>
      <HooghlyWorld
        boats={
          <group scale={2}>
            <Ferry x={-6} z={-34} f={0} yaw={0.35} />
            <Ferry x={22} z={-95} f={40} yaw={-0.25} />
          </group>
        }
        backdrop={
          <group position={[0, 0, -900]} scale={2}>
            <Banks />
            <HowrahBridge />
          </group>
        }
      />
    </group>
  </DayStage>
);

const Picture: React.FC = () => {
  const bx = -16;
  const bed = at([bx, HG.bed, 0.1]);
  const crown = at([bx, HG.crown, 0.1]);
  const surf = at([bx, 0, 0]);
  return (
    <Slide kind="post" art={<Art />}>
      <Scrim bottom={240} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={bed[0]} y1={bed[1]} x2={crown[0]} y2={crown[1]} stroke={brand.ink} strokeWidth={11} />
        <line x1={bed[0]} y1={bed[1]} x2={crown[0]} y2={crown[1]} stroke={brand.accent} strokeWidth={6} />
        {[bed, crown].map(([x, y], i) => <path key={i} d={`M ${x - 16} ${y + (i ? -18 : 18)} L ${x} ${y} L ${x + 16} ${y + (i ? -18 : 18)}`} stroke={brand.accent} strokeWidth={6} fill="none" strokeLinecap="round" />)}
      </svg>
      <Headline kind="post" y={surf[1] + 36} size={80} accent={brand.accent}>हुगली नदी के <b>नीचे</b> दौड़ती है मेट्रो</Headline>
      <Callout kind="post" brand={brand} at={[(bed[0] + crown[0]) / 2, (bed[1] + crown[1]) / 2]} x={(bed[0] + crown[0]) / 2 + 250} y={(bed[1] + crown[1]) / 2} text="नदी तल से 13 m नीचे" size={38} />
      <Line kind="post" bottom={104} size={44} bg="rgba(15,44,59,.9)">नदी के नीचे सुरंग: <span style={{ color: brand.accent }}>520 m</span></Line>
      <Foot kind="post" brand={brand} source="स्रोत: Kolkata Metro Rail Corporation (KMRC)" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [Picture] };
export default item;
