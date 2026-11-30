// Needle: "Wire the rim to the axle, and a meter's needle jumps and stays: a steady current, for as long as it turns."
// The bench wide: "Wire": a copper wire draws from the rim contact; "rim": across the bench; "axle": back to the
// axle; "meter's": a brass meter in the loop lights; "needle" (close): push in on it; "jumps": it swings over;
// "stays": it holds; "steady" (medium): pulses run round the loop; "long": the crank turns on.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, GlowLine, Meter3D, Stage3D, TECH, type V3 } from "../../three/index";
import { Bench, camAt, CY, k01, LIFT, WARM } from "./Parts";

const METER: V3 = [0.2, 0.5, 1.6];
const LOOP: V3[] = [[0.2, LIFT - 0.02, 0.1], [0.7, 0.04, 0.8], [METER[0] + 0.4, 0.06, METER[2] - 0.1], [METER[0] + 0.3, 0.2, METER[2]], [METER[0] - 0.3, 0.2, METER[2]], [-0.6, 0.04, METER[2] - 0.2], [-0.7, 0.04, 0.5], [-0.3, CY - 0.1, 0.3], [0.1, CY - 0.06, 0.12]];

const Needle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wire = m.at("wire", 2);
  const axle = m.at("axle", 20);
  const meters = m.at("meters", 30);
  const needle = m.at("needle", 36);
  const jumps = m.at("jumps", 44);
  const steady = m.at("steady", 60);
  const c = camAt(f, [
    { at: 0, pos: [1.6, 2.6, 6.2], look: [0.2, 0.9, 0.6], fov: 40 },
    { at: needle, pos: [METER[0] + 0.25, METER[1] + 0.6, METER[2] + 1.9], look: [METER[0], METER[1] + 0.1, METER[2]], fov: 40 },
    { at: steady, pos: [1.2, 2.0, 5.2], look: [0.2, 0.9, 0.6], fov: 40, blend: 18 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const swing = k01(f, jumps, 8);
  const wob = swing * (1 - k01(f, jumps + 8, 16)) * 0.08 * Math.sin((f - jumps) * 0.8);
  const drawn = k01(f, wire, Math.max(10, axle - wire + 6));
  const pulse = k01(f, steady, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={1.15} dof={0} blur={0.6} shadowBox={5}>
        <Camera3D keys={keys} seed="v3022-needle" />
        <Bench angle={-f * 0.2} rim={0.5} poles={0.6} contacts={0.8} f={f} />
        <GlowLine points={LOOP} color={pulse > 0.05 ? TECH.amber : "#d9894f"} width={5} k={drawn} dashed={pulse > 0.05} dash={0.18} gap={0.08} flow={f * 0.03} />
        <group position={METER} rotation-x={-0.5}>
          <Meter3D needle={0.75 * swing + wob} lit={k01(f, meters, 8)} />
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Needle;
