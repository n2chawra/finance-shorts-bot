// Arms: "हर टावर से दो बाँहें निकलती हैं, एक नदी पर, एक ज़मीन पर।"
// The camera circles the Howrah tower; "बाँहें": two truss arms start out of it; "नदी": the river arm reaches over
// the water, lit blue; "ज़मीन": the land arm reaches back over the street, lit orange. (studied: the part the line
// names is spotlit: it turns a bright solid colour while the rest stays plain steel)
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Side, Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, World } from "./props";

const Arms: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tower = m.at("टावर", 6);
  const banhe = m.at("बाँहें", 24);
  const nadi = m.at("नदी", 50);
  const zameen = m.at("ज़मीन", 74);
  const pose = camAt(f, [
    { at: 0, pos: [-88, 26, 46], look: [-115, 26, 0], fov: 44 },
    { at: tower, pos: [-136, 30, 52], look: [-115, 28, 0], fov: 44 },
    { at: banhe, pos: [-70, 52, 150], look: [-112, 20, 0], fov: 50 },
    { at: nadi, pos: [-40, 26, 74], look: [-72, 16, 0], fov: 46 },
    { at: zameen, pos: [-150, 26, 78], look: [-148, 14, 0], fov: 46 },
  ], 20);
  const rk = 0.12 * k01(f, banhe - 2, 8) + 0.88 * k01(f, nadi - 6, 26);
  const lk = 0.12 * k01(f, banhe - 2, 8) + 0.88 * k01(f, zameen - 6, 24);
  const river = { k: rk, glow: 0.9 * k01(f, nadi - 6, 8) };
  const land = { k: lk, glow: 0.9 * k01(f, zameen - 6, 8) };
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={zameen} at={[-115, 7, 0]} amt={0.03}><Side tower={{ glow: 0.25 * k01(f, tower, 8) * (1 - k01(f, banhe, 10)) }} river={river} land={land} tie={0} /></Punch>
      <Side mirror river={river} land={land} tie={0} />
    </World>
  );
};
export default Arms;
