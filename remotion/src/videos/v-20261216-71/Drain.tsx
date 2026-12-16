// Drain: "और गर्मी तेज़ी से बाहर बह निकलती है।"
// The soaked sleeve: "गर्मी": the heat dots race out of the skin; "तेज़ी": the camera pulls out as the heat streams
// straight through the wet fleece and the shell into the blizzard; "बह": the skin fades from warm to cold blue.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { HeatWisps, Sleeve } from "../../three/daylight/siachen";
import { flowCam, k01, SLEEVE_AT, threeQ, World } from "./props";

const Drain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const heat = m.at("गर्मी", 14);
  const fast = m.at("तेज़ी", 22);
  const flow = m.at("बह", 41);
  const [x, y, z] = SLEEVE_AT;
  // from the wet sleeve three-quarter, one long ease out on "तेज़ी" to a wide of the whole arm in the blizzard, the heat
  // pouring off every side of it; on "बह" the skin at the centre turns from warm to cold blue
  const pose = flowCam(f, [
    threeQ(x, y, z),
    { at: fast - 4, pos: [x + 3.4, y + 1.5, z + 7.4], look: [x - 0.1, y + 0.2, z - 1.0], fov: 44, glide: 40 },
  ]);
  const out = k01(f, heat, 10);
  return (
    <World f={f} pose={pose} focus={[x, y, z]} wind={0.75}>
      <group position={SLEEVE_AT}>
        <Sleeve t={f * (1 + 0.8 * out)} base={1} fleece={1} shell={1} bubbles={0} still={1} heat={0.7 + 0.3 * out} wet={1} push={1} cold={k01(f, flow, 24)} hit={k01(f, fast, 10)} hand />
      </group>
      <HeatWisps from={[x, y, z - 1.1]} r={1.05} dir={[2.3, 0.8, 0.2]} t={f} rate={out * (1 - 0.5 * k01(f, flow + 16, 18))} n={170} life={30} size={0.045} seed="wetout" cool streak={3} />
      <HeatWisps from={[x, y, z + 0.1]} r={0.6} dir={[1.8, 0.6, 1.0]} t={f} rate={out * (1 - 0.5 * k01(f, flow + 16, 18))} n={50} life={28} size={0.04} seed="wetface" cool streak={3} />
    </World>
  );
};
export default Drain;
