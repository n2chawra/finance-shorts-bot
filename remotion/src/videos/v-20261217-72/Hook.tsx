// Hook: "स्प्लेंडर चार में तीन बार बिना धक्के चलती कैसे?"
// Frame 0: a 3/4 front view of the rider on the commuter bike on the village road, already rolling. "स्प्लेंडर": he twists
// the grip, the front lifts a little and the bike surges, exhaust puffing. "चार": the camera glides down beside the
// engine (one push). "तीन": the engine's case turns see-through: the piston running inside, big in frame. "धक्के": one
// orange blast lights the cylinder and the fins, then the next strokes run dark. "चलती": the camera pulls back to a
// medium-wide view, the bike rolling on smoothly.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { kick, Motorcycle, Puffs } from "../../three/daylight/bike";
import { BikeEngine, k01, relCam, RoadWorld } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const go = m.at("स्प्लेंडर", 3);
  const eng = m.at("चार", 26);
  const three = m.at("तीन", 50);
  const push = m.at("धक्के", 70);
  const wide = m.at("चलती", 95);
  // rolling at 0.10 m a frame, surging to 0.19 on the twist
  const surge = k01(f, go, 22);
  const x = -2 + f * 0.1 + 0.09 * Math.max(0, f - go) * surge;
  const pose = relCam(f, [
    { at: 0, pos: [2.3, 1.0, 2.5], look: [0.05, 0.75, 0], fov: 40 },
    { at: eng, pos: [0.55, 0.58, 1.05], look: [0.12, 0.52, 0], fov: 36 },
    { at: wide, pos: [2.6, 1.45, 4.2], look: [0.0, 0.7, 0], fov: 40 },
  ], x, 28);
  const ghost = k01(f, three, 14) * (1 - k01(f, wide + 10, 20));
  // the crank turns at riding speed; the hook forces one bang on "धक्के"
  const th = f * 0.16;
  const boom = f >= push ? Math.max(0, 1 - (f - push) / 26) : 0;
  return (
    <RoadWorld f={f} pose={pose} focus={f >= eng && f < wide ? [x + 0.12, 0.52, 0] : [x, 0.8, 0]}>
      <group position={[0, 0.02 * kick(f, go, 14), 0]}>
        <Motorcycle at={[x, 0, 0]} f={f} roll={x} ghost={ghost * 0.85} engineGhost={ghost} glow={0.8 * boom} throttle={surge} pitch={0.05 * kick(f, go, 20)} label="SPLENDOR" />
        <group position={[x, 0, 0]}><BikeEngine f={f} th={th} o={ghost} hit={push} boom={boom} heat={0.7 * boom} spark={f >= push - 2 && f < push + 4 ? 1 : 0} /></group>
      </group>
      <Puffs at={[x - 0.8, 0.34, 0.16]} f={f} on={0.5 + 0.5 * surge} />
    </RoadWorld>
  );
};
export default Hook;
