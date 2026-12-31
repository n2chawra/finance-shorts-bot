// Light: "So where does a push that big wait before launch?"
// Below deck, the dim passage from Wave, the ship's cables along its ceiling. "where": a cut down the passage toward
// its far end. "push": the camera glides down to the heavy machine-room door with its "?". "wait": a hum: blue light
// leaks round the door's edges and the status lamp over it blinks amber. "launch": the door swings open, blue light
// pouring out over the passage, the curve of a big machine just visible inside.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { RotorGen } from "../../three/Emals";
import { DoorAsk } from "./Wave";
import { camKeys, DOOR_X, Flash, IllTag, k01, PassageStage, pulse } from "./props";

const A: Record<string, CamAnchor> = {
  corridor: { look: [0, 1.3, 0], dir: [-0.9, 0.2, 0.35], d: 3.8 },
  door: { look: [DOOR_X - 0.2, 1.25, 0], dir: [-0.92, 0.15, 0.36], d: 4.6 },
  room: { look: [DOOR_X + 1.5, 1.4, 0], dir: [-0.9, 0.22, 0.36], d: 4.6 },
};

const Light: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const where = m.at("where", 3);
  const wait = m.at("wait", 30);
  const launch = m.at("launch", 44);
  const leak = k01(f, wait, 10) * (0.8 + 0.2 * Math.sin(f / 2.3));
  const open = k01(f, launch, 16);
  const blink = f >= wait ? (Math.floor((f - wait) / 6) % 2 === 0 ? 1 : 0.2) : 0;
  return (
    <PassageStage f={f} lamps={0.5} hit={[launch]} cables={{ x0: -16, x1: 5.55, y: 2.25, z: -0.9, lit: 0.1 }}
      door={{ open, leak: Math.max(leak, open), lamp: blink, hit: [wait] }}
      beyond={<group position={[DOOR_X + 4.2, 0, 0.3]} rotation-y={0.5}><RotorGen spin={f * 0.02} charge={0.3 * open} /></group>}
      overlay={<><IllTag /><Flash k={0.5 * pulse(f, where, 4)} /></>}>
      <Camera3D keys={camKeys(p, A)} seed="v3122-light" drift={0.003} />
      <Focus at={A.door!.look} range={4} />
      <DoorAsk start={0} end={launch + 6} />
    </PassageStage>
  );
};
export default Light;
