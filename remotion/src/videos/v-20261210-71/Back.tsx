// Back: "गंदा घोल नाली में जाता है, और साफ़ खून वापस हाथ में।"
// Back in the ward. "गंदा": used yellowish liquid leaves the bottom of the filter along a thin line; "नाली": it runs
// down into the drain behind the machine; "साफ़": bright blood leaves the filter along the return tube; "वापस":
// close on the forearm as it runs back in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Drain, MACH } from "../../three/daylight/dialysis";
import { ARM_CLOSE, Cam, camAt, k01, Station, World } from "./props";

const Back: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const used = m.at("गंदा", 2);
  const drain = m.at("नाली", 20);
  const clean = m.at("साफ़", 44);
  const back = m.at("वापस", 62);
  const pose = camAt(f, [
    { at: 0, pos: [-0.35, 0.95, 1.35], look: [-0.78, 0.72, 0.4], fov: 40 },
    { at: drain, pos: [-0.2, 0.7, 1.5], look: [-0.74, 0.3, 0.3], fov: 42 },
    { at: clean, pos: [-0.1, 1.15, 1.7], look: [-0.45, 0.74, 0.5], fov: 42 },
    { at: back, ...ARM_CLOSE },
  ], 18);
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={drain} at={[-0.76, 0.05, 0.1]} amt={0.05}>
        <Drain at={[-0.76, 0, 0.1]} k={k01(f, drain, 12)} f={f} />
      </Punch>
      <Station f={f} drain={k01(f, used - 2, 30)} ven={k01(f, clean - 4, 34)} filterFill={1} gauge={0.25}>
        <mesh position={[MACH.dx, MACH.dBot - 0.02, MACH.dz]} scale={0.016 * k01(f, clean, 8) * (1 - k01(f, clean + 20, 10))}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#ff4a52" toneMapped={false} transparent opacity={0.6} /></mesh>
      </Station>
    </World>
  );
};
export default Back;
