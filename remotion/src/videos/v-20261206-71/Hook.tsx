// Hook: "हावड़ा ब्रिज का बीच वाला हिस्सा, हवा में लटका है।"
// Frame 0: low over the Hooghly, a red bus already on the middle span, open water under it; "बीच": the middle
// span lights warm; "हवा": the camera sinks under the deck, nothing in the river; "लटका": close on the joint where
// the middle hangs from the arm's tip, flexing as the bus passes.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Ferry, HowrahBridge, Middle, Side, Vehicle, Punch } from "../../three/daylight/howrah";
import { busX, Cam, camAt, FIRST, k01, Traffic, World } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bich = m.at("बीच", 22);
  const hawa = m.at("हवा", 46);
  const latka = m.at("लटका", 66);
  const pose = camAt(f, [
    FIRST,
    { at: bich, pos: [22, 10, 40], look: [-2, 11, 0], fov: 40 },
    { at: hawa, pos: [8, 1.6, 26], look: [-4, 5.5, -30], fov: 46 },
    { at: latka, pos: [-34, 9, 13], look: [-44, 8.5, 0], fov: 36 },
  ], 16);
  const glow = k01(f, bich - 2, 8) * (1 - 0.6 * k01(f, hawa + 6, 14));
  const flex = Math.sin(Math.max(0, f - latka) * 0.35) * 0.12 * k01(f, latka, 6);
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Side />
      <Side mirror />
      <Middle glow={glow * 0.9} drop={-Math.abs(flex)} joint={k01(f, latka, 8) * 0.8} />
      <Punch f={f} hit={latka} at={[busX(f), 7, -3.4]} amt={0.06}><Vehicle kind="bus" x={busX(f)} z={-3.4} /></Punch>
      <Traffic f={f} />
      <Ferry x={-28} z={34 - 0.12 * f} f={f} />
    </World>
  );
};
export default Hook;
