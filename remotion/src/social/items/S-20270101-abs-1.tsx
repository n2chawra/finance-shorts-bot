/**
 * S-20270101-abs-1 (post, cutaway): inside the car, at the foot of the B-pillar, the belt's reel cut open and locked:
 * the ball up its cup, the lever tipped, the pawl in the toothed wheel. Model: art-20270101-abs-1.tsx.
 */
import React, { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { AT, BeltScene } from "./art-20270101-abs-1";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const POS: V3 = [15, 5, 35], LOOK: V3 = [0.7, 0.3, 0], FOV = 31;

const view = (() => {
  const c = new THREE.PerspectiveCamera(FOV, 1080 / 1350, 0.5, 600);
  c.position.set(...POS); c.lookAt(...LOOK); c.updateMatrixWorld(); c.updateProjectionMatrix();
  return c;
})();
const px = (p: V3): [number, number] => { const v = new THREE.Vector3(...p).project(view); return [((v.x + 1) / 2) * 1080, ((1 - v.y) / 2) * 1350]; };

const Cam: React.FC = () => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...POS); camera.lookAt(...LOOK); camera.fov = FOV; camera.near = 0.5; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  });
  return null;
};

const Scene: React.FC = () => (
  <DayStage sun={[-14, 34, 52]} shadowAt={[0, -1, 0]} shadowBox={20} softShadows={8} fog={{ near: 500, far: 900 }} ao={1.1} toneMap="aces" exposure={0.92}
    grade={{ base: "day", saturation: 1.08 }} vignette={0.3} grain={0.02}>
    <Cam />
    <BeltScene />
  </DayStage>
);

const Picture: React.FC = () => (
  <Slide kind="post" art={<Scene />}>
    <Scrim top={350} bottom={150} />
    <Headline kind="post" y={52} size={80} accent={brand.accent}>Brake hard: a <b>small ball</b> locks many seat belts</Headline>
    <Callout kind="post" brand={brand} at={px(AT.wheel)} x={190} y={400} text="Toothed wheel" />
    <Callout kind="post" brand={brand} at={px(AT.catch)} x={905} y={1010} text="Catch" />
    <Callout kind="post" brand={brand} at={px(AT.lever)} x={150} y={850} text="Lever" />
    <Callout kind="post" brand={brand} at={px(AT.ball)} x={200} y={1165} text="Steel ball" />
    <Foot kind="post" brand={brand} source="Source: US patent 2005/0248144; FMVSS 209" />
  </Slide>
);

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "post", slides: [Picture] };
export default item;
