// "Go all the way, a whole kilometre down, and coasts everywhere slide out across the shallow sea floor." The camera
// pulls out to the whole world, the gauge falls to its bottom and its board reads ONE KM on "kilometre", every
// coastline glows on "coasts", and land grows out into the sea on every continent until the new coasts settle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Gauge, Map, Spread, mix } from "./props";

const Kilometre: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const al = m.at("all", 4), wh = m.at("whole", 16), ki = m.at("kilometre", 30), co = m.at("coasts", 50), ev = m.at("everywhere", 62), sl = m.at("slide", 80), fl = m.at("floor", 110), cn = m.at("country", 140), ga = m.at("gains", 160);
  const out = m.lerp([al - 4, al + 24], [0, 1]);
  const s = mix(560, 340, out) * (1 + 0.04 * m.lerp([fl, m.end], [0, 1]));
  const drift = 18 * m.lerp([cn, m.end], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={[mix(10, 55, out) + drift, mix(50, 25, out)]} scale={s}>
          <Spread w={14 * m.lerp([ev, fl + 10], [0, 1])} glow={m.lerp([co, co + 10], [0, 1]) * (1 - m.lerp([fl, fl + 20], [0, 0.6])) + m.pulse(ga + 8, 14)} />
        </Map>
      </View>
      <Gauge drop={mix(0.28, 1, m.lerp([wh, ki + 16], [0, 1]))} value="ONE KM" k={1} pulse={m.pulse(ki + 6, 8) + m.pulse(sl + 4, 8)} t={m.t} />
    </Stage>
  );
};
export default Kilometre;
