// Turn: "पर ज़्यादा ढीला भी नहीं, गर्मी में ये सिरों तक लटक जाए।"
// A summer afternoon, a man walking under the span past a vegetable cart: "ज़्यादा": the wire droops into a big loop;
// "गर्मी": the sun blazes and it sags further; "सिरों": the loop comes down toward head height over the man and turns
// red, a dashed safe line glowing above.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Person } from "../../three/daylight/models";
import { GhostWire, insulator, Span, VegCart, Wire, wirePoint } from "../../three/daylight/powerline";
import { SAG } from "./Hook";
import { camAt, k01, Street } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const much = m.at("ज़्यादा", 2);
  const heat = m.at("गर्मी", 24);
  const head = m.at("सिरों", 40);
  const sag = SAG + 1.6 * k01(f, much, 14) + 1.6 * k01(f, heat, 16) + 1.4 * k01(f, head, 14);
  const a = insulator(0, 2), b = insulator(1, 2);
  const mid = wirePoint(a, b, 0.5, sag);
  const walk = f * 0.018;
  const feet: [number, number, number] = [-1.8 + walk, 0.16, -0.6];
  const pose = camAt(f, [
    { at: 0, pos: [0.6, 3.4, 13], look: [0, 4.6, -1.2], fov: 48 },
    { at: heat, pos: [1.0, 2.6, 11], look: [0, 3.6, -1.0], fov: 48 },
    { at: head, pos: [1.6, 2.4, 6.5], look: [mid[0], mid[1] - 0.6, mid[2]], fov: 48 },
  ], 16);
  return (
    <Street f={f} pose={pose} weather="summer">
      <Span sag={SAG} skip={[2]} />
      <Punch f={f} hit={head} at={mid} amt={0.06}><Wire a={a} b={b} sag={sag} strain={k01(f, head, 10)} /></Punch>
      <GhostWire a={a} b={b} sag={SAG + 1.2} color="#3fdc74" dashed k={k01(f, head, 12)} r={0.03} />
      <VegCart at={[2.2, 0.16, -0.2]} yaw={0.2} />
      <Person feet={feet} yaw={0} shirt="#c9563a" hands={[[feet[0] + 0.25, 0.95, feet[2] + 0.2], [feet[0] + 0.1, 0.9, feet[2] - 0.25]]} lean={0.05} />
    </Street>
  );
};
export default Turn;
