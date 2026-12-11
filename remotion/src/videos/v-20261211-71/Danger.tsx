// Danger: "हवा में {fact1} गैस होते ही, बस एक चिंगारी काफ़ी है।"
// "हवा": the gauge painted on the wall lights, its red danger band starting at the figure; "गैस": the blue layer
// rises up the wall and the needle climbs into the red band; "चिंगारी": the switchboard beside it flashes red with a
// warning ring; "काफ़ी": the band throbs and the room's tint turns red.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch } from "../../three/daylight/howrah";
import { motion } from "../../flat/kit";
import { GasPool, K, Switchboard, WallMeter } from "../../three/daylight/lpg";
import { Cam, camAt, k01, Room } from "./props";

type Params = { fig?: { low?: string } };

const Danger: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const low = (p.beat.params as Params).fig?.low ?? "";
  const air = m.at("हवा", 4);
  const inn = m.at("में", 12);
  const gas = m.at("गैस", 34);
  const spark = m.at("चिंगारी", 60);
  const enough = m.at("काफ़ी", 80);
  const level = 0.05 + 0.13 * k01(f, inn, 14) + 0.45 * k01(f, gas, 22);
  const red = k01(f, enough, 10);
  const mx = K.meter[0];
  const pose = camAt(f, [
    { at: 0, pos: [mx - 0.3, 0.9, 1.25], look: [mx - 0.2, 0.6, K.back], fov: 50 },
    { at: air, pos: [mx - 0.25, 0.82, 0.95], look: [mx - 0.2, 0.6, K.back], fov: 48 },
    { at: gas, pos: [mx - 0.2, 0.72, 0.7], look: [mx - 0.2, 0.55, K.back], fov: 46 },
    { at: spark, pos: [mx - 0.05, 1.0, 1.05], look: [mx + 0.05, 0.8, K.back], fov: 50 },
  ], 18);
  return (
    <Room f={f} look={pose.look} tint={1} tintColor={red > 0.5 ? "190,40,30" : "40,90,190"}>
      <Cam pose={pose} />
      <GasPool at={[mx - 0.2, 0, K.back + 0.45]} r={0.9} h={0.2 + 0.5 * k01(f, gas, 22)} t={f} />
      <Punch f={f} hit={gas} at={K.meter} amt={0.04}><WallMeter label={low} level={level} band={0.55} k={0.3 + 0.7 * k01(f, air, 10)} pulse={red * (0.5 + 0.5 * Math.sin(f * 0.5))} /></Punch>
      <Switchboard alarm={k01(f, spark, 8)} f={f} />
    </Room>
  );
};
export default Danger;
