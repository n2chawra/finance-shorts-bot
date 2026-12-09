// Hull (3D, storm-weather look): the Golden Ray upright at the quay side of the sound, its starboard side fading away to
// show the car decks inside. Mode cars: wide on the tall hull (under 1.5 s), the side fades on "Inside", rows of cars on
// every deck and the cargo plate counting on "cars", close on the decks as the camera rises up the hull on "deck".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, CarCarrier, cue, DisasterStage, Focus, Ocean, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, moments, Over, Readout } from "./ui";

type Pose = { pos: V3; look: V3; fov: number };
const WIDE: Pose = { pos: [4.5, 2.4, 9.5], look: [0.2, 0.8, 0], fov: 48 };
const MED: Pose = { pos: [1.8, 1.6, 5.4], look: [0.4, 0.9, 0], fov: 46 };
const CLOSE: Pose = { pos: [0.9, 1.5, 3.2], look: [0.6, 1.2, 0], fov: 44 };
const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });

const Hull: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const see = cue(t, e("Inside"), 14);
  const count = cue(t, e("Inside") + 4, Math.max(10, e("cars") - e("Inside") - 16), (x) => x);
  const keys = [k(WIDE, 0), k(WIDE, Math.min(e("cars"), 40) - 3), k(MED, Math.min(e("cars"), 40) + 12), k(MED, e("deck") - 3), k(CLOSE, e("deck") + 14), k(CLOSE, end + 10)];
  return (
    <DisasterStage look="storm" floor={false} dof={0.6} shadowBox={10} light={1.0}
      backdrop={{ top: "#59636d", bottom: "#aab4bc" }} fog={{ color: "#9aa4ad", near: 14, far: 50 }} vignette={0.4} bloom={0.5}
      overlay={
        <Over t={t}>
          <Readout x={70} y={300} label="VEHICLES ABOARD · OVER" k={cue(t, e("Inside"), 6)} value={countText(figOf(p, "cars"), count)} color={AMBER} t={t} hit={e("cars")} />
          <Chip t={t} at={e("deck")} text="TEN CAR DECKS" top={540} size={50} />
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.015} />
      <Focus at={[0.4, 0.9, 0]} range={8} />
      <directionalLight position={[-4, 9, 8]} intensity={1.2} color="#eef2f5" castShadow />
      <ambientLight intensity={0.65} color="#b8c2cc" />
      <pointLight position={[0.5, 1.0, 0]} intensity={1.2 * see} color="#ffe2b0" distance={6} />
      <Ocean frame={t} size={60} waves={{ amp: 0.04, length: 3 }} color="#4f6672" />
      <mesh position={[0, -0.3, -16]} scale={[40, 0.8, 3]}><sphereGeometry args={[1, 24, 10]} /><meshStandardMaterial color="#5d6b4a" roughness={1} /></mesh>
      <CarCarrier see={see} ballast={1} seed="golden" />
    </DisasterStage>
  );
};
export default Hull;
