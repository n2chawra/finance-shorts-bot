/**
 * S-20261226-abs-4 (Story, fact): one jet-engine fan blade holds a main-line locomotive. In a daylit lifting hall a
 * 20 m diesel locomotive hangs from a lifting beam; the rope goes up to the tip of one titanium fan blade (about 1 m)
 * gripped by its root under the crane hook. At true size the blade is a speck, so a loupe over it shows it enlarged:
 * the same world from the same camera through a narrow lens, so the rope runs on unbroken through the rim. A fan on a
 * stand shows where the blade lives; a worker stands clear for size. A comparison (Rolls-Royce's own), not a test.
 */
import React, { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Foot, Headline, Line, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261225-abs-1";
import { BladeRig, Cone, DieselLoco, FanOnStand, Hall, HallWorker, LiftBeam, LOCO_YAW, Rope, SPAN, TIP_Y } from "./art-20261226-abs-4";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.story;

const LIFT = 2.1; // wheels above the floor
const RING = LIFT + 5.9;
const ROOT = 14.8; // the blade's root
const POSE: Pose = { pos: [0, 4.6, 35], look: [0, 9.65, 0], fov: 57 };
const MID: V3 = [0, ROOT - SPAN * 0.5, 0];
const R = 285;
const [LX, LY] = toScreen(MID, POSE, W, H);
const LENS: Pose = { pos: POSE.pos, look: MID, fov: 3.0 };
/** the loupe's camera: near plane close to the blade, so its thin edges stay sharp */
const LensCam: React.FC = () => {
  const c = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => { c.position.set(...LENS.pos); c.lookAt(...LENS.look); c.fov = LENS.fov; c.near = 22; c.far = 140; c.updateProjectionMatrix(); c.updateMatrixWorld(); });
  return null;
};

const World: React.FC = () => (
  <>
    <Hall craneY={24} />
    <group position={[0, ROOT, 0]}><BladeRig /></group>
    <Rope y0={RING} y1={ROOT + TIP_Y} />
    <group position={[0, LIFT, 0]} rotation-y={LOCO_YAW}>
      <DieselLoco />
      <LiftBeam y={4.95} top={RING - LIFT} />
    </group>
    <group position={[-5.3, 0, 8.6]} rotation-y={0.32}><FanOnStand /></group>
    <HallWorker at={[6.0, 0, 6]} yaw={2.75} hands={[[-0.3, 1.0, 0.25], [0.5, 1.75, 0.3]]} />
    <Cone at={[7.6, 0, 7.5]} />
  </>
);
const light = { sun: [-12, 22, 20] as V3, fog: { near: 45, far: 190 }, fogColor: "#c9d6de", grade: { base: "day", warmth: 0.06, saturation: 1.08 } as const };

const Art: React.FC = () => (
  <>
    <DayStage {...light} shadowAt={[0, 4, 4]} shadowBox={19} softShadows={8} exposure={1.02}>
      <StillCam pose={POSE} far={300} />
      <World />
    </DayStage>
    {/* the loupe: the blade enlarged where it really hangs */}
    <div style={{ position: "absolute", left: LX - R, top: LY - R, width: 2 * R, height: 2 * R, borderRadius: "50%", overflow: "hidden", boxShadow: "0 18px 50px rgba(0,0,0,.5)" }}>
      <DayStage {...light} fog={{ near: 38, far: 100 }} fogColor="#22303b" size={[2 * R, 2 * R]} shadowAt={MID} shadowBox={2} softShadows={8} exposure={1.05}>
        <LensCam />
        <World />
      </DayStage>
    </div>
    <div style={{ position: "absolute", left: LX - R - 9, top: LY - R - 9, width: 2 * R + 18, height: 2 * R + 18, boxSizing: "border-box", borderRadius: "50%", border: "14px solid #f3f7fb", boxShadow: "inset 0 0 0 3px rgba(11,15,23,.55), 0 0 0 4px rgba(11,15,23,.6)" }} />
  </>
);

const Picture: React.FC = () => (
  <Slide kind="story" bg="#0b0f17" art={<Art />}>
    <Scrim top={480} bottom={400} color="8,14,22" />
    <Headline kind="story" y={250} size={78} accent={brand.accent} align="center">One big-jet <b>fan blade</b> feels this at takeoff</Headline>
    <Line kind="story" y={LY - 30} x={W / 2 + 92} w={410} size={42} bg={brand.accent} color={brand.ink} weight={800}>around 100 tons<br />on each blade</Line>
    <Line kind="story" y={LY - 34} x={150} w={260} size={36} bg="rgba(11,15,23,.86)" color={brand.paper} weight={700}>enlarged</Line>
    <Line kind="story" y={1390} x={318} w={500} size={42} bg={brand.paper} color={brand.ink} weight={800}>like hanging a<br />locomotive from it</Line>
    <Foot kind="story" brand={brand} source="Source: Rolls-Royce (Trent 1000)" />
  </Slide>
);

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "story", slides: [Picture] };
export default item;
