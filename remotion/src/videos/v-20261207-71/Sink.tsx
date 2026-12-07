// Sink: "नीचे की रेत हटी, तो कुआँ अपने ही वज़न से नीचे सरकता है।"
// The same section, close on the cutting edge: "रेत": the last bite leaves the edge on a thin rim; "हटी": the sand
// under the edge crumbles in; "वज़न": red weight beads run down the wall onto the edge; "सरकता": the whole well
// slides down a step, the edge cutting into the sand, a muddy puff.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { random } from "remotion";
import { Grab, NM, Section, Well } from "../../three/daylight/narmada";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, Cutaway, k01 } from "./props";
import { W0 } from "./Grab";

const Sink: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ret = m.at("रेत", 6);
  const hati = m.at("हटी", 30);
  const wazan = m.at("वज़न", 62);
  const sarak = m.at("सरकता", 94);
  const pose = camAt(f, [
    { at: 0, pos: [2, -6, 38], look: [0, -9, 0], fov: 46 },
    { at: hati, pos: [-3, -9, 34], look: [0, -12, 0], fov: 46 },
    { at: wazan, pos: [8, -13.5, 17], look: [4.2, -14.5, 0], fov: 42 },
    { at: sarak, pos: [2, -9, 38], look: [0, -13, 0], fov: 46 },
  ], 14);
  const drop = 3.2 * k01(f, sarak - 2, 14);
  const top = W0.top - drop, bottom = W0.bottom - drop;
  const sand = W0.sand - 2.6 * k01(f, ret - 4, 16);
  const crater = 2.2 - 1.2 * k01(f, ret, 16);
  const glow = k01(f, wazan - 4, 8) * (1 - k01(f, sarak + 18, 16));
  const gy = sand + 1.9 + 14 * k01(f, hati + 8, 30);
  const puff = f - sarak;
  return (
    <Cutaway f={f} look={pose.look}>
      <Cam pose={pose} />
      <Section f={f} wellX={0} wellBottom={bottom} />
      <Punch f={f} hit={sarak} at={[0, bottom, 0]} amt={0.035}><Well top={top} bottom={bottom} cut water={0} sand={Math.max(bottom + 0.6, sand) - drop * 0.2} crater={crater} glow={glow} phase={(f * 0.02) % 1} /></Punch>
      <Grab at={[0, gy, 0]} open={0.1} load={1} />
      {/* grains crumbling in from under the edge */}
      {f > hati - 4 && Array.from({ length: 24 }, (_, i) => {
        const t = Math.min(1, (f - hati + 4 - random(`cr${i}`) * 12) / 26);
        if (t <= 0) return null;
        const s = i % 2 ? 1 : -1;
        return <mesh key={i} position={[s * (NM.R - 0.6 - t * 2.4), bottom + 0.4 - t * 0.8 + random(`cy${i}`) * 0.8, 0.5]} scale={0.22}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#b89d6e" roughness={1} /></mesh>;
      })}
      {puff > 0 && puff < 40 && Array.from({ length: 16 }, (_, i) => {
        const s = i % 2 ? 1 : -1;
        const t = puff / 40;
        return <mesh key={i} position={[s * (NM.R + 0.4 + t * 3 * random(`px${i}`)), bottom + 1 + t * 4 * random(`py${i}`), 0.6]} scale={0.5 + t}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#8c7650" transparent opacity={0.6 * (1 - t)} depthWrite={false} /></mesh>;
      })}
    </Cutaway>
  );
};
export default Sink;
