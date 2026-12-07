// Marbles: "कहते हैं, लास्ज़लो बीरो ने बच्चों को कंचे खेलते देखा।"
// Frame 0 (wide): the camera glides down a rain-wet cobbled street between old houses; "लास्ज़लो": it passes an old
// wooden doorway; "बीरो": it turns toward the puddle; "बच्चों": two children crouch by the puddle, one flicking a
// marble; "कंचे" (close): glass marbles roll across the cobbles toward the water.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { Marble, Puddle } from "../../three/daylight/pen";
import { Person } from "../../three/daylight/models";
import { Street, k01, drift } from "./props";

const MR = 2.5;
/** the children and their puddle sit down the lane, so the opening sees the street first */
const SX = 80;
const Marbles: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const laszlo = m.at("लास्ज़लो", 14);
  const biro = m.at("बीरो", 26);
  const bachche = m.at("बच्चों", 40);
  const kanche = m.at("कंचे", 58);
  const flick = k01(f, bachche, 10);
  const roll = (i: number) => k01(f, kanche - 6 + i * 4, 30);
  const pose = drift(camAt(f, [
    { at: 0, pos: [-250, 140, 0], look: [40, 70, 0], fov: 44 },
    { at: laszlo, pos: [-235, 120, 50], look: [-120, 140, -100], fov: 42 },
    { at: biro, pos: [-200, 110, 50], look: [SX - 40, 30, 20], fov: 40 },
    { at: bachche, pos: [-215, 125, 45], look: [SX - 35, 42, 25], fov: 40 },
    { at: kanche, pos: [SX - 55, 24, 72], look: [SX - 22, 3, 18], fov: 36 },
  ], 22), f);
  return (
    <Freeze frame={f}>
      <Street pose={pose}>
        <group position={[SX, 0, 0]}>
        <Puddle at={[0, 0, 0]} />
        <group scale={70}>
          <Person feet={[-0.72, 0, 0.22]} yaw={0} crouch={1} lean={0.45} shirt="#c0392b"
            hands={[[-0.36 + 0.05 * flick, 0.05, 0.2], [-0.4, 0.12, 0.3]]} />
          <Person feet={[-0.2, 0, 0.78]} yaw={Math.PI / 2 + 0.3} crouch={1} lean={0.4} shirt="#2f6db5"
            hands={[[-0.18, 0.12, 0.5], [-0.1, 0.1, 0.52]]} />
        </group>
        {[0, 1, 2].map((i) => {
          const k = roll(i);
          const x = -34 + i * 2 + k * (24 - i * 6);
          return <Marble key={i} i={i} r={MR} at={[x, 0, 16 + i * 5]} roll={(x + 34) / MR} />;
        })}
        <Marble i={3} r={MR} at={[-12, 0, 34]} />
        </group>
      </Street>
    </Freeze>
  );
};
export default Marbles;
