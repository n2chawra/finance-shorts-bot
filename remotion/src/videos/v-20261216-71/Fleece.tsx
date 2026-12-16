// Fleece: "दूसरी परत के रेशों में, हवा छोटी-छोटी जेबों में फँस जाती है।"
// The same sleeve: "दूसरी": a thick fleece puffs up over the base layer; "रेशों": close on its curly fibres; "हवा":
// air bubbles drift in between them; "फँस": the bubbles lock still and the heat dots coming out of the skin stop at them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Sleeve } from "../../three/daylight/siachen";
import { flowCam, k01, SLEEVE_AT, MID, threeQ, World } from "./props";

const Fleece: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const second = m.at("दूसरी", 10);
  const fibre = m.at("रेशों", 28);
  const air = m.at("हवा", 42);
  const trap = m.at("फँस", 88);
  const [x, y, z] = SLEEVE_AT;
  // from the base layer's view, an ease back on "दूसरी" as the thick fleece puffs up (so it stays whole in frame);
  // a push in on "रेशों" to its curly fibres where the air bubbles drift in; on "फँस" back to three-quarter as the
  // bubbles lock and the heat dots stop at them
  const pose = flowCam(f, [
    { at: 0, ...MID(x, y, z) },
    { ...threeQ(x, y, z, second), glide: 26 },
    { at: fibre, pos: [x + 1.05, y + 1.0, z + 2.55], look: [x + 0.2, y + 0.55, z], fov: 38, glide: 28 },
    { ...threeQ(x, y, z, trap - 4), glide: 30 },
  ]);
  return (
    <World f={f} pose={pose} focus={[x, y, z]} wind={0.45}>
      <group position={SLEEVE_AT}>
        <Sleeve t={f} base={1} fleece={k01(f, second, 24)} shell={0} wick={1} bubbles={k01(f, air - 4, 30)} still={k01(f, trap, 14)} heat={k01(f, air + 8, 20)} hit={k01(f, second, 10) * 0.5 + k01(f, trap, 10)} hand />
      </group>
    </World>
  );
};
export default Fleece;
