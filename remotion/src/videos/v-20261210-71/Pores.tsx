// Pores: "दीवार के बारीक छेदों से, गंदगी घोल में निकल जाती है।"
// Close on the open thread's wall. "दीवार": the camera goes in to the wall; "बारीक": tiny holes show all over it;
// "गंदगी": yellow waste specks in the blood glow and drift to the wall; "निकल": they slip out through the holes into
// the liquid and are carried off left, while the big red cells flow on inside.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Cells, FibreBundle, Waste } from "../../three/daylight/dialysis";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, Macro } from "./props";

const Pores: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wall = m.at("दीवार", 4);
  const fine = m.at("बारीक", 24);
  const dirt = m.at("गंदगी", 56);
  const out = m.at("निकल", 80);
  const pose = camAt(f, [
    { at: 0, pos: [-2.5, 3.2, 15], look: [0, -0.4, -1.3], fov: 44 },
    { at: wall, pos: [0, 1.4, 6], look: [0.5, 0.2, -0.6], fov: 44 },
    { at: fine, pos: [0.3, 1.0, 3.6], look: [0.6, 0.3, -0.75], fov: 42 },
    { at: out, pos: [-0.5, 1.6, 6.5], look: [0.3, 0.4, -0.6], fov: 44 },
  ], 20);
  const t = f + 180;
  return (
    <Macro f={f}>
      <Cam pose={pose} />
      <Punch f={f} hit={fine} at={[0, 0, -0.8]} amt={0.03}><FibreBundle open={1} liquid={1} f={t} pores={k01(f, fine, 16)} /></Punch>
      <Cells f={t} n={34} />
      <Punch f={f} hit={out} at={[0, 0, 0]} amt={0.04}><Waste f={t} k={k01(f, dirt, 12)} cross={Math.max(0, (f - out) / 50)} /></Punch>
    </Macro>
  );
};
export default Pores;
