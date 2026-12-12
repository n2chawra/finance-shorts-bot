// Snap: "खिंचाव बढ़ता जाता है, और एक रात तार टूटकर सड़क पर गिरता है।"
// The empty night street: "खिंचाव": the arrows grow thicker and redder; "बढ़ता": the wire hums, a strand frays at the
// insulator; "रात": the camera eases in on the strained right insulator under the night sky; "टूटकर": the front wire
// snaps there with a blue spark and a jolt; its live end falls under gravity, the camera easing back to follow it down;
// "सड़क": it lands on the empty road, bounces and sparks.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { insulator, Sparks, Span, StrainArrows, Wire } from "../../three/daylight/powerline";
import type { V3 } from "../../three/daylight/stage";
import { camFlow, k01, Street } from "./props";

const Snap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const strain = m.at("खिंचाव", 2);
  const grow = m.at("बढ़ता", 14);
  const night = m.at("रात", 30);
  const brk = m.at("टूटकर", 40);
  const road = m.at("सड़क", 52);
  const lean = 1;
  const right = insulator(1, 2, lean);
  const left = insulator(0, 2, lean);
  // the free end falls under gravity (accelerating), lands on the road at `land` and bounces once
  const tf = f - brk;
  const FALL = 15;
  const fall = tf <= 0 ? 0 : Math.min(1, (tf / FALL) * (tf / FALL));
  const land = brk + FALL;
  const bounce = f > land ? 0.25 * Math.exp(-(f - land) / 5) * Math.abs(Math.sin((f - land) * 0.5)) : 0;
  const ground: V3 = [1.2, 0.05, 1.6];
  const end: V3 = [right[0] + (ground[0] - right[0]) * Math.sqrt(fall), right[1] + (ground[1] - right[1]) * fall + bounce, right[2] + (ground[2] - right[2]) * Math.sqrt(fall)];
  const hum = f > grow && f < brk ? Math.sin(f * 2.5) * (f > night ? 0.03 : 0.012) : 0;
  // the break jolts the camera once, a short damped shake
  const jolt = f > brk ? 0.05 * Math.exp(-(f - brk) / 6) * Math.sin((f - brk) * 2.1) : 0;
  const cam = camFlow(f, [
    { at: 0, pos: [0.8, 3.6, 12.5], look: [0, 5.0, -1.2], fov: 48 },
    { at: night - 4, pos: [3.4, 5.4, 7.2], look: [right[0] - 0.6, right[1] - 0.6, right[2]], fov: 46 },
    { at: brk + 6, pos: [2.2, 3.0, 9.8], look: [1.2, 2.6, 0.2], fov: 50 },
  ], 22, 0.12);
  const pose = { ...cam, pos: [cam.pos[0] + jolt, cam.pos[1] + jolt * 0.6, cam.pos[2]] as V3 };
  return (
    <Street f={f} pose={pose} weather="night" lean={lean}>
      <Span sag={0.01 + hum} lean={lean} strain={0.5 + 0.5 * k01(f, strain, 20)} ice={1} skip={[2]} />
      <Punch f={f} hit={f < brk ? night : brk} at={right} amt={0.1}>
        {f < brk ? <Wire a={left} b={right} sag={0.01 + hum} strain={0.6 + 0.4 * k01(f, grow, 12)} ice={1} /> : <Wire a={left} b={end} sag={0.15 + 0.5 * fall} strain={0.3} ice={1} />}
      </Punch>
      {f < brk && <StrainArrows sag={0.01} lean={lean} k={1} size={1 + 0.6 * k01(f, strain, 20)} />}
      <Sparks at={right} age={f - brk} />
      <Sparks at={ground} age={f - land} seed="road" n={18} />
      <Sparks at={ground} age={f - Math.max(road, land + 10)} seed="road2" n={10} />
    </Street>
  );
};
export default Snap;
