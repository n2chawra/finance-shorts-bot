// Sensor: "What sets it off? A crash sensor, the moment the car stops far too fast."
// The same cabin as the hook (close on the hub, then the dash). "sets": the street lights stream past the window;
// "crash": the camera drops to the dash; "sensor": the crash sensor under the dash lights up big, labelled;
// "moment": the car hits and the street lights stop dead; "stops": the cabin jolts, the driver lurches; "fast": a
// signal runs up the wire from the sensor to the wheel.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BAG, Camera3D, glow, GlowLine, Label3D, mat, Stage3D, SteeringWheel, TECH, type V3 } from "../../three/index";
import { BACK, camKeys, Dash, Driver, k01 } from "./props";

const SENSOR: V3 = [0.35, 1.75, -0.55];

const Sensor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sensor = m.at("sensor", 30);
  const hitF = m.at("moment", 44);
  const stops = m.at("stops", 58);
  const fast = m.at("fast", 70);
  // street lights stream past until the crash, then stop dead
  const drive = f < hitF ? f * 0.12 : hitF * 0.12 + 0.25 * k01(f, hitF, 6);
  const jolt = f >= hitF && f < hitF + 14 ? 0.06 * Math.sin((f - hitF) * 1.6) * (1 - (f - hitF) / 14) : 0;
  const lurch = k01(f, hitF, 6) * (1 - k01(f, hitF + 10, 14)) * 0.25;
  const [wx, wy, wz] = BAG.wheel;
  const wire: V3[] = [SENSOR, [0.2, 1.75, -0.3], [0.05, 1.9, -0.45], [wx, wy - 0.15, wz - 0.5]];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={5}>
        <Camera3D keys={camKeys(p, m.at)} drift={0.12} seed="v0922-sensor" />
        <group position={[0, jolt, jolt]}>
          <Dash drive={drive} f={f} />
          <SteeringWheel f={f} hit={[hitF, fast]} ghost={0.6} spark={f >= fast + 6 ? 0.5 : 0} />
          <Driver grip={1} lean={lurch} />
          <mesh position={SENSOR} scale={1 + 0.08 * m.pulse(hitF + 2, 6)} material={f >= sensor ? glow(TECH.amber, f >= hitF ? 1 : 0.6) : mat("pcb")}>
            <boxGeometry args={[0.36, 0.22, 0.3]} />
          </mesh>
          <GlowLine points={wire} color={TECH.amber} width={6} k={k01(f, stops, Math.max(8, fast - stops + 6))} dashed flow={f * 0.05} />
          <Label3D at={SENSOR} offset={[0.5, -0.5, 0.3]} text="crash sensor" start={sensor} px={60} color={TECH.amber} />
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Sensor;
