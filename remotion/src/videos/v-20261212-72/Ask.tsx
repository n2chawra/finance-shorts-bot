// Ask: "इसलिए लाइन लगाते वक़्त, सबसे ठंडी रात का हिसाब रखा जाता है।"
// Dawn on the street, the line crew's truck parked under the right pole with a drum of wire: "लाइन": the drum turns and
// the new wire pays out, up to the right insulator and then across the street to the left one, the camera following it
// up; "ठंडी": frost creeps over the new wire and the truck's windscreen; "हिसाब": the camera rises to the whole span as
// the new wire is let down into its curve (a heavy settle), and a pale blue curve draws just above it: where it will
// ride on the coldest night, still with a little sag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { CrewTruck, GhostWire, insulator, Span, Wire } from "../../three/daylight/powerline";
import type { V3 } from "../../three/daylight/stage";
import { SAG } from "./Hook";
import { camFlow, k01, Street } from "./props";

const lerp = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
const TRUCK: V3 = [4.0, 0, 1.8];
/** the top of the drum on the truck's bed */
const DRUM: V3 = [TRUCK[0] - 0.8, 2.62, TRUCK[2] - 0.2];
const COLD = 0.45;

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const line = m.at("लाइन", 2);
  const cold = m.at("ठंडी", 30);
  const plan = m.at("हिसाब", 50);
  const pay = k01(f, line, Math.max(30, cold - line - 4));
  const a = insulator(0, 2), b = insulator(1, 2);
  const up = Math.min(1, pay * 2), across = Math.max(0, pay * 2 - 1);
  const end1 = lerp(DRUM, b, up);
  const end2 = lerp(b, a, across);
  // let down into its curve on "हिसाब": a heavy settle with one small bounce
  const t = f - plan;
  const settle = t <= 0 ? 0 : Math.min(1, k01(f, plan, 22) + (t > 22 ? 0.06 * Math.exp(-(t - 22) / 8) * Math.sin((t - 22) * 0.6) : 0));
  const sag = 0.15 + (SAG - 0.15) * settle;
  const ice = k01(f, cold, 24);
  const pose = camFlow(f, [
    { at: 0, pos: [7.6, 2.3, 9.6], look: [2.6, 3.4, -0.4], fov: 48 },
    { at: line + 16, pos: [5.2, 3.6, 10.6], look: [0.6, 5.6, -1.0], fov: 48 },
    { at: plan, pos: [0.9, 3.8, 13.8], look: [0, 5.4, -1.2], fov: 48 },
  ], 32, 0.15);
  return (
    <Street f={f} pose={pose} weather="dusk">
      <Span sag={SAG} skip={[2]} ice={ice * 0.8} />
      <CrewTruck at={TRUCK} frost={ice} turn={pay * 9} />
      {/* from the drum up to the right insulator */}
      <Wire a={DRUM} b={end1} sag={0.04 * up} ice={ice} />
      {/* across the street */}
      {across > 0.01 && (
        <Punch f={f} hit={plan + 22} at={[0, 6.4, -0.65]} amt={0.04}>
          <Wire a={b} b={end2} sag={across < 1 ? 0.15 * across : sag} ice={ice} />
        </Punch>
      )}
      <GhostWire a={a} b={b} sag={COLD} color="#8fd0ff" k={k01(f, plan + 14, 16)} r={0.028} dashed />
    </Street>
  );
};
export default Ask;
