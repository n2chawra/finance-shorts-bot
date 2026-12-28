// Share: "The roommate running the kettle and heater together has met the slow one."
// A small shared kitchen at night (10 cm units): a kettle on the counter, a space heater under the table, the
// apartment's panel on the wall by the door with its breaker cut open. "running": the roommate's hand presses the
// kettle's switch and it starts to steam. "kettle": its light glows blue. "heater": the heater under the table glows
// orange, its fan spinning. "together": the camera pulls back over the kitchen as both cords and the cable in the wall
// light up and run to the panel by the door. "slow": close on the cut breaker in the panel as its strip curls over to
// the trip bar, the lever drops and the kitchen lights go out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, plastic, TECH, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { BreakerPanel, MCBreaker } from "../../three/Breaker";
import { CordTube, Hand3D, HouseCable, Kettle, SpaceHeater, WallOutlet } from "../../three/HomeWiring";
import { camKeys, IllTag, k01, RoomStage } from "./props";

const KETTLE: V3 = [-3, 9, 3];
const PANEL: V3 = [-13.5, 14, 6];
const OUTLET: V3 = [-6.5, 11, 0];
const A: Record<string, CamAnchor> = {
  kettle: { look: [-3.2, 10.4, 3], dir: [0.3, 0.25, 1], d: 10 },
  kitchen: { look: [1.5, 6, 5], dir: [0.35, 0.25, 1], d: 14 },
  breaker: { look: [PANEL[0] + 0.05, PANEL[1], PANEL[2] + 0.05], dir: [0.3, 0.1, 1], d: 5.2 },
};

/** medium on the kettle as the hand presses it, back over the kitchen on "heater" so the heater lights in view and
 * both cords light to the wall on "together", close on the cut breaker on "slow" */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "kettle" }, { at: "heater", size: "wide", on: "kitchen" }, { at: "slow", size: "close", on: "breaker", move: "cut" }];

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const running = m.at("running", 15);
  const kettle = m.at("kettle", 25);
  const heater = m.at("heater", 40);
  const together = m.at("together", 55);
  const slow = m.at("slow", 85);
  const press = k01(f, running - 6, 6) * (1 - k01(f, running + 8, 8));
  const kOn = k01(f, running, 4) * (1 - k01(f, slow + 10, 4));
  const hOn = k01(f, heater - 2, 10) * (1 - k01(f, slow + 10, 4));
  const lit = k01(f, together - 2, 14) * (1 - k01(f, slow + 10, 4));
  const bend = 0.3 + 0.7 * k01(f, slow - 4, 16);
  const tripped = k01(f, slow + 8, 4);
  const lamp = 1 - tripped;
  const sw: V3 = [KETTLE[0] - 0.9, KETTLE[1] + 0.42, KETTLE[2] + 0.1];
  return (
    <RoomStage f={f} wall="#a7b59a" floor="#7a6a58" lamp={lamp} light={0.8 - 0.35 * tripped} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A, CAMS)} seed="v2821-share" />
      <Focus at={f < heater ? A.kettle!.look : f < slow ? A.kitchen!.look : A.breaker!.look} range={f < slow ? 5 : 1.5} />
      {/* the counter along the back wall, the table */}
      <mesh position={[-4, 4.5, 3]} material={plastic("#e7e1d4")} castShadow receiveShadow><BevelGeometry args={[14, 9, 6]} radius={0.15} /></mesh>
      <mesh position={[-4, 9.1, 3]} material={plastic("#3c3f45")} castShadow receiveShadow><BevelGeometry args={[14.4, 0.3, 6.3]} radius={0.06} /></mesh>
      <group position={[6, 0, 8]}>
        <mesh position={[0, 7.3, 0]} material={plastic("#8a6644")} castShadow receiveShadow><BevelGeometry args={[8, 0.4, 5]} radius={0.08} /></mesh>
        {[[-3.6, -2.2], [3.6, -2.2], [-3.6, 2.2], [3.6, 2.2]].map(([x, z], i) => <mesh key={i} position={[x!, 3.6, z!]} material={plastic("#6d5036")} castShadow><BevelGeometry args={[0.35, 7.2, 0.35]} radius={0.05} /></mesh>)}
      </group>
      <SpaceHeater position={[6, 0, 8]} rotation-y={-0.5} scale={3.6} on={hOn} spin={f * 0.6 * hOn} f={f} />
      <Kettle position={KETTLE} scale={3} on={kOn} steam={k01(f, running + 8, 20) * (1 - k01(f, slow + 20, 20))} f={f} />
      <group position={[sw[0] - 0.2, sw[1] + 0.55 - 0.35 * press, sw[2] + 0.6]} rotation-x={-1.2} rotation-y={0.4} scale={0.9}>
        <Hand3D point={1} sleeve="#5a3d6b" />
      </group>
      {/* the cords to the outlet, the cable in the wall up to the panel */}
      <group position={OUTLET} scale={1.4}><WallOutlet plug lit={lit} /></group>
      <CordTube pts={[[KETTLE[0] - 0.6, KETTLE[1] + 0.15, KETTLE[2] - 1], [-5, 9.6, 0.5], [OUTLET[0] + 0.1, OUTLET[1] - 0.3, 0.3]]} lit={lit} r={0.06} />
      <CordTube pts={[[6, 1.6, 7], [2, 0.3, 4], [-1, 0.3, 0.8], [-5.5, 6, 0.4], [OUTLET[0], OUTLET[1] - 0.4, 0.3]]} lit={lit} r={0.06} />
      <HouseCable pts={[[OUTLET[0], OUTLET[1] + 0.8, 0.12], [-9, 13.6, 0.12], [-12.8, 13.6, 0.12], [-13.6, 13.6, 3], [PANEL[0], PANEL[1] - 1.2, PANEL[2] - 0.6]]} r={0.1} flood={lit * 0.8} f={f} />
      {/* the panel on the side wall by the door, its cut breaker at the row's near end */}
      <group position={PANEL} scale={1 / 3}>
        <BreakerPanel n={5} lit={lit} levers={[1, 1, 1, 1, 1]} />
        <MCBreaker open={1} lever={1 - tripped} contacts={tripped} bend={bend} heat={0.3 + 0.6 * lit} current={lit * (1 - tripped)} hotPath={1} stripLit={0.5 * k01(f, slow, 8)} f={f} hit={slow} />
      </group>
      <mesh position={[-13.95, 10, 9.5]} rotation-y={Math.PI / 2} material={plastic("#5a4232")}><planeGeometry args={[4.5, 20]} /></mesh>
      <Label3D at={[PANEL[0] + 0.5, PANEL[1] - 0.3, PANEL[2]]} offset={[0.9, -0.9, 0.2]} text="THE SLOW ONE" sub="the strip" start={slow + 4} px={54} color={TECH.amber} dot={0.01} />
    </RoomStage>
  );
};
export default Share;
