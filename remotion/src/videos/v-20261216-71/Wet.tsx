// Wet: "पर पसीने से एक परत भीग जाए, तो पानी हवा को बाहर धकेल देता है।"
// The sleeve again: "पसीने": sweat pours off the skin into the fleece; "भीग": the fleece darkens wet from the inside;
// "पानी": water fills the pockets; "धकेल": the air bubbles are pushed out of the fleece and burst away.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Sleeve } from "../../three/daylight/siachen";
import { flowCam, k01, SLEEVE_AT, threeQ, World } from "./props";

const Wet: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sweat = m.at("पसीने", 14);
  const soak = m.at("भीग", 39);
  const water = m.at("पानी", 63);
  const push = m.at("धकेल", 89);
  const [x, y, z] = SLEEVE_AT;
  // a medium on the upper half of the cut face as sweat pours off the skin; one push in on "भीग" to the fleece band
  // (it darkens, blue water fills the pockets beside the bubbles); on "धकेल" an ease back to three-quarter so the
  // bubbles are seen shoved out of the whole ring and bursting away
  const pose = flowCam(f, [
    { at: 0, pos: [x + 1.2, y + 0.7, z + 3.4], look: [x + 0.1, y + 0.25, z], fov: 42 },
    { at: soak - 3, pos: [x + 0.95, y + 0.95, z + 2.2], look: [x + 0.2, y + 0.62, z], fov: 38, glide: 30 },
    { ...threeQ(x, y, z, push - 6), glide: 30 },
  ]);
  return (
    <World f={f} pose={pose} focus={[x, y, z]} wind={0.45}>
      <group position={SLEEVE_AT}>
        <Sleeve t={f} base={1} fleece={1} shell={1} bubbles={1} still={1} heat={0.8} hand
          sweat={k01(f, sweat, 14)} wick={1} wet={0.55 * k01(f, soak, 22) + 0.45 * k01(f, water, 20)} push={k01(f, push, 30)} hit={k01(f, push, 10)} />
      </group>
    </World>
  );
};
export default Wet;
