// Heater: "The strip: minute after minute, the extra current warms it,"
// A living room at night (10 cm units): a space heater on the floor plugged into the wall outlet, a wall clock above,
// the house's panel high on the wall. "strip": the heater's rods glow orange and its fan spins up. "minute": the clock's
// minute hand sweeps round fast, minute after minute. "current": the camera pulls back as the plaster opens: the cable
// runs from the outlet up inside the wall to the panel. "warms": an orange warmth creeps along the cable toward the panel
// and the camera moves in on it, a heat shimmer off its jacket.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, type CamAnchor, type V3 } from "../../three/index";
import { BreakerPanel } from "../../three/Breaker";
import { CordTube, HouseCable, SpaceHeater, WallClock, WallOutlet } from "../../three/HomeWiring";
import { camKeys, IllTag, k01, RoomStage } from "./props";

const OUTLET: V3 = [-2.5, 3, 0];
const PANEL: V3 = [-8, 16.2, 0.45];
const CABLE: V3[] = [[-2.5, 3.3, -0.45], [-2.5, 9, -0.45], [-3.5, 12.5, -0.45], [-6.5, 13.6, -0.45], [-8, 14.4, -0.45], [-8, 15.3, -0.3]];
const A: Record<string, CamAnchor> = {
  heater: { look: [0.5, 3.4, 3], dir: [0.3, 0.22, 1], d: 15 },
  wall: { look: [-3.2, 9.5, 0], dir: [0.25, 0.12, 1], d: 15 },
  cable: { look: [-5, 12.6, -0.3], dir: [0.15, 0.1, 1], d: 13 },
};

const Heater: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const strip = m.at("strip", 3);
  const minute = m.at("minute", 18);
  const current = m.at("current", 50);
  const warms = m.at("warms", 72);
  const on = 0.35 + 0.65 * k01(f, strip, 14);
  const sweep = k01(f, minute - 2, 60, (t) => t) * Math.PI * 2 * 2.5;
  const cut = k01(f, current - 2, 16);
  const warm = k01(f, warms - 4, 30, (t) => t);
  return (
    <RoomStage f={f} wall="#8f9fa8" hole={[-11, 1.2, -1, 17.4]} cut={cut} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v2821-heater" />
      <Focus at={f < current ? A.heater!.look : f < warms ? A.wall!.look : A.cable!.look} range={6} />
      <SpaceHeater position={[1.8, 0, 3.5]} rotation-y={-0.35} scale={4} on={on} spin={f * 0.6 * on} f={f} hit={[strip, current]} />
      <group position={OUTLET} scale={1.6}><WallOutlet plug lit={0.3 * on} /></group>
      <CordTube pts={[[-2.5, 2.6, 0.35], [-2.3, 1.2, 0.8], [-1.2, 0.1, 2.0], [0.5, 0.1, 3.0], [1.0, 0.8, 3.4]]} r={0.07} lit={0.25 * on} />
      <group position={[0.9, 6.5, 0.05]}><WallClock r={1.15} minute={sweep} hour={1.6 + sweep / 12} /></group>
      <group position={PANEL} rotation-y={-Math.PI / 2} scale={1 / 3}><BreakerPanel n={6} door={0} lit={warm * 0.6} /></group>
      <HouseCable pts={CABLE} r={0.12} warm={warm} warmK={0.5 + 0.5 * warm} f={f} hit={[current, warms]} />
      {warm > 0.2 && [0, 1, 2, 3].map((i) => {
        const life = ((f * 0.025 + i / 4) % 1);
        const at = CABLE[1 + (i % 3)]!;
        return <mesh key={i} position={[at[0] + 0.3, at[1] + life * 1.4, 0.2]} material={glow("#ff9a5a", Math.round(warm * 0.3 * (1 - life) * 10) / 10 || 0.05)} userData={{ noClip: true }}><sphereGeometry args={[0.18 + 0.15 * life, 10, 8]} /></mesh>;
      })}
    </RoomStage>
  );
};
export default Heater;
