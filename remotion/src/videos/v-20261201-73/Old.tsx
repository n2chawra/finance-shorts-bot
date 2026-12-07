// Old: "पहले सीधी पिन लगती थी, जो फिसल कर निकलती और चुभती थी।"
// "पहले": the safety pin lifts away and the light stays; "सीधी" (medium): a straight pin through the fold; "फिसल": the
// cloth tugs and it slides back; "निकलती": it drops and rolls on the cloth; "चुभती" (close): a fingertip comes down on
// its bare point and jerks back up.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { Finger, StraightPin } from "../../three/daylight/pin";
import { TailorTable, k01 } from "./props";

const Old: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pahle = m.at("पहले", 4);
  const sidhi = m.at("सीधी", 18);
  const fisal = m.at("फिसल", 50);
  const nikal = m.at("निकलती", 70);
  const chubh = m.at("चुभती", 90);
  const gone = k01(f, pahle, 12);
  const slide = 2.6 * k01(f, fisal, 18);
  const drop = k01(f, nikal, 10);
  const roll = k01(f, nikal + 6, 30);
  // the straight pin: in the fold (along x through the cloth bump), sliding back, then dropped on the cloth
  const sx = -0.6 - slide;
  // dropped, it rolls sideways off the fold (a pin rolls across its length), its point clear of the cloth
  const sz = roll * 3.6;
  const sy = 0.6 * (1 - drop) + 0.4;
  const into = k01(f, sidhi - 6, 8);
  const tip: [number, number, number] = [sx + 7.4, sy, sz];
  const touch = k01(f, chubh - 4, 6);
  const pose = camAt(f, [
    { at: 0, pos: [-4.5, 11, 0.6], look: [3.0, 0.3, 0], fov: 38 },
    { at: sidhi, pos: [-6, 10, 2], look: [3, 0.5, 0], fov: 38 },
    { at: nikal, pos: [-4, 8, 3], look: [2, 0.4, 0], fov: 38 },
    { at: chubh - 10, pos: [tip[0] - 3.4, 3.8, tip[2] + 3.2], look: tip, fov: 36 },
  ], 18);
  return (
    <Freeze frame={f}>
      <TailorTable pose={pose} pin={gone < 0.5 ? { open: 0 } : null}>
        <group position={[sx, sy, sz]} scale={[into * 3, 3, 3]}>
          <group rotation-x={roll * 6}><StraightPin /></group>
        </group>
        <Finger at={[tip[0] + 0.05, tip[1] + 0.25 + (1 - touch) * 3.5 + k01(f, chubh + 14, 8) * 1.2, tip[2] + 0.2]} rot={[0.35, 0, 0.2]} s={0.6} press={touch} />
      </TailorTable>
    </Freeze>
  );
};
export default Old;
