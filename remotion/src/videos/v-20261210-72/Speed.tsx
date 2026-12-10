// Speed: "गेट का सेंसर स्पीड नापता है, घाट पर कार की हद {fact4} है।"
// "सेंसर": close on the speed sensor box, its face lights and pulses sweep down over the lanes; "स्पीड": each car
// they touch gets a ring, green, the white car's red; "घाट": down to the roadside of the curve as the white car
// comes on; "हद": the limit sign's figure lights as the car rushes past and a red line from the sensor locks on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Car, EXP, LimitSign, LockLine, SensorPulses } from "../../three/daylight/expressway";
import { Cam, camAt, k01, Road } from "./props";

type Params = { fig?: { limit?: string } };

const Speed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const limit = (p.beat.params as Params).fig?.limit ?? "";
  const sensor = m.at("सेंसर", 4);
  const speed = m.at("स्पीड", 22);
  const ghat = m.at("घाट", 46);
  const lim = m.at("हद", 62);
  // the white car reaches the sign (x = -14) on "हद" and the gantry soon after
  const x = -14 + 0.6 * (f - lim);
  const ring = k01(f, speed, 8);
  const S = EXP.sensor;
  const pose = camAt(f, [
    { at: 0, pos: [8, 7.5, 12], look: [0, 6.4, 6], fov: 44 },
    { at: sensor, pos: [3.2, 7.0, 9.0], look: [0.2, 6.3, 6], fov: 42 },
    { at: speed, pos: [10, 10, 18], look: [-10, 1, 6], fov: 46 },
    { at: ghat, pos: [-32, 2.4, 16], look: [-14, 2.2, 9], fov: 46 },
    { at: lim, pos: [-30, 2.6, 16.5], look: [-10, 2.4, 8.5], fov: 46 },
  ], 18);
  const others = [
    { x: -30 + 0.6 * f, z: EXP.lanes[0]! },
    { x: -60 + 0.55 * f, z: EXP.lanes[2]! },
  ];
  return (
    <Road f={f} look={pose.look} gantry={{ x: 0, sensor: k01(f, sensor, 6) }}>
      <Cam pose={pose} />
      <SensorPulses gx={0} k={k01(f, sensor, 10)} t={f} />
      {others.map((c, i) => <Car key={i} x={c.x} z={c.z} roll={0.6 * f} color={i ? "#2b4f7c" : "#9b1c1c"} ring={ring} ringColor="#3fd08a" />)}
      <Car x={x} z={EXP.hz} roll={0.8 * f} ring={ring} ringColor="#ff3030" />
      <Punch f={f} hit={lim} at={[-14, 0, 12.8]} amt={0.08}><LimitSign at={[-14, 0, 12.8]} text={limit} k={0.4 + 0.6 * k01(f, lim - 4, 10)} yaw={-1.15} s={1.4} /></Punch>
      <LockLine from={[S[0], S[1], S[2]]} to={[x, 1.2, EXP.hz]} k={k01(f, lim, 10)} />
    </Road>
  );
};
export default Speed;
