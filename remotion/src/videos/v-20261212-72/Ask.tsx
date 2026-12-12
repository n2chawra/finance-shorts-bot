// Ask: "इसलिए लाइन लगाते वक़्त, सबसे ठंडी रात का हिसाब रखा जाता है।"
// Dawn on the street, the line crew's truck by the pole: "लाइन": the drum turns and wire pays out toward the span;
// "ठंडी": frost spreads over the windscreen and the wire; "हिसाब": the camera rises as the span settles into a curve
// with a pale straight ghost of the winter wire just above it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { CrewTruck, GhostWire, insulator, Span, Wire } from "../../three/daylight/powerline";
import { SAG } from "./Hook";
import { camAt, k01, Street } from "./props";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const line = m.at("लाइन", 2);
  const cold = m.at("ठंडी", 30);
  const plan = m.at("हिसाब", 50);
  const pay = k01(f, line, 30);
  const a = insulator(0, 2), b = insulator(1, 2);
  const settle = SAG * k01(f, plan, 18);
  const pose = camAt(f, [
    { at: 0, pos: [5.5, 2.2, 8.5], look: [2.5, 1.8, 1.8], fov: 44 },
    { at: cold, pos: [6.8, 1.8, 4.2], look: [5.2, 1.6, 1.8], fov: 40 },
    { at: plan, pos: [0.6, 4.0, 13.5], look: [0, 5.2, -1.2], fov: 48 },
  ], 16);
  return (
    <Street f={f} pose={pose} weather="dusk">
      <Span sag={SAG} skip={[2]} />
      <CrewTruck at={[2.3, 0, 1.8]} frost={k01(f, cold, 14)} turn={pay * 6} />
      <Punch f={f} hit={plan} at={[0, 6.4, -0.6]} amt={0.05}>
        {f < plan ? <Wire a={a} b={[a[0] + (b[0] - a[0]) * pay, a[1] - 0.6 * (1 - pay), a[2] + 0.2 * (1 - pay)]} sag={0.3 * (1 - pay)} ice={k01(f, cold, 20)} />
          : <Wire a={a} b={b} sag={settle} ice={1} />}
      </Punch>
      <GhostWire a={a} b={b} sag={0.25} color="#cfe8ff" k={k01(f, plan + 6, 14)} r={0.025} />
    </Street>
  );
};
export default Ask;
