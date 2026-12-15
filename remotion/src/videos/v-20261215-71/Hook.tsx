// Hook: "हाजी अली का रास्ता रोज़ समुद्र में क्यों डूब जाता है?"
// Behind the pilgrims at path height, the white dargah ahead: "हाजी": they stride toward it; "रास्ता": the camera cranes up
// and the whole stone path runs out across the sea; "समुद्र": the waves roll in along both sides; "डूब": the camera comes
// down to the stones and the sea washes over them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Pilgrims, Surge, pilgrims } from "../../three/daylight/hajiali";
import { FIRST, HA, SeaSet, bump, camFlow, k01 } from "./props";

export const CROWD = pilgrims(26, 300, 468, "hk");

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const path = m.at("रास्ता", 24);
  const sea = m.at("समुद्र", 54);
  const sink = m.at("डूब", 84);
  // one slow crane on "रास्ता" (the whole path runs out to the dargah), then down onto the stones on "डूब", where a wave
  // washes across the paving under the pilgrims' feet and they hop
  const down = sink - 4;
  const pose = camFlow(f, [
    FIRST,
    { at: path, pos: [345, 24, 44], look: [470, 4, -12], fov: 46 },
    { at: down, pos: [380, 3.4, 1.2], look: [440, 1.0, 0], fov: 46 },
  ], 36, 0.12);
  const wash = sink + 8;
  const level = HA.mid + 0.18 * k01(f, sea, 30) + 0.3 * bump(f, wash - 4, 40);
  return (
    <SeaSet f={f} pose={pose} level={level} chop={1 + 0.6 * k01(f, sea, 20)} wet={k01(f, wash + 6, 14)} wetX={420} at={[400, 0, 0]} hit={wash}>
      <Pilgrims crowd={CROWD} f={f} hit={wash + 6} />
      <Surge f={f} at={wash} x0={381} x1={414} len={18} side={-1} />
      <Surge f={f} at={wash + 10} x0={392} x1={430} len={18} side={1} />
    </SeaSet>
  );
};
export default Hook;
