// Snap: "खिंचाव बढ़ता जाता है, और एक रात तार टूटकर सड़क पर गिरता है।"
// The empty night street: "खिंचाव": the arrows grow thicker and redder; "बढ़ता": the wire hums, a strand frays at the
// insulator; "टूटकर": the front wire snaps there with a blue spark; "सड़क": its live end whips down onto the empty road.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { insulator, Sparks, Span, StrainArrows, Wire } from "../../three/daylight/powerline";
import type { V3 } from "../../three/daylight/stage";
import { camAt, k01, Street } from "./props";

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
  const fall = k01(f, brk, 14);
  const ground: V3 = [1.2, 0.05, 1.6];
  const end: V3 = [right[0] + (ground[0] - right[0]) * fall, right[1] + (ground[1] - right[1]) * fall * fall, right[2] + (ground[2] - right[2]) * fall];
  const hum = f > grow && f < brk ? Math.sin(f * 2.5) * (f > night ? 0.03 : 0.01) : 0;
  const pose = camAt(f, [
    { at: 0, pos: [0.8, 3.6, 12.5], look: [0, 5.0, -1.2], fov: 48 },
    { at: brk, pos: [2.0, 6.6, 2.6], look: [right[0], right[1] - 0.2, right[2]], fov: 42 },
    { at: road, pos: [0.4, 2.6, 10], look: [1.0, 2.4, 0.2], fov: 50 },
  ], 12);
  return (
    <Street f={f} pose={pose} weather="night" lean={lean}>
      <Span sag={0.01 + hum} lean={lean} strain={0.5 + 0.5 * k01(f, strain, 20)} ice={1} skip={[2]} />
      <Punch f={f} hit={f < brk ? night : brk} at={right} amt={0.1}>
        {f < brk ? <Wire a={left} b={right} sag={0.01 + hum} strain={0.6 + 0.4 * k01(f, grow, 12)} ice={1} /> : <Wire a={left} b={end} sag={0.4 * fall} strain={0.3} ice={1} />}
      </Punch>
      {f < brk && <StrainArrows sag={0.01} lean={lean} k={1} size={1 + 0.6 * k01(f, strain, 20)} />}
      <Sparks at={right} age={f - brk} />
      <Sparks at={ground} age={f - brk - 14} seed="road" />
      <Sparks at={ground} age={f - road - 6} seed="road2" n={8} />
    </Street>
  );
};
export default Snap;
