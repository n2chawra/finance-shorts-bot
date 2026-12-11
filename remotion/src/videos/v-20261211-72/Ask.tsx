// Ask: "तो हादसे में, डॉक्टर कौन सी चुनते हैं?"
// "हादसे": the red beacon over the door starts turning and the trolley rolls fast toward the bed; "डॉक्टर": a gloved
// hand reaches over the tray; "चुनते": it hovers over the three cannulas, back and forth.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { CANNULA, Cannula, ER } from "../../three/daylight/cannula";
import { Glove } from "./glove";
import { Bay, Cam, camAt, k01, TRAY } from "./props";

const COLS = [CANNULA.blue, CANNULA.green, CANNULA.orange];

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const crash = m.at("हादसे", 4);
  const doc = m.at("डॉक्टर", 24);
  const pick = m.at("चुनते", 40);
  const alarm = k01(f, crash, 6);
  const hover = Math.sin((f - pick) * 0.18) * 0.12 * k01(f, pick, 8);
  const reach = k01(f, doc, 12);
  const pose = camAt(f, [
    { at: 0, pos: [1.9, 1.6, 2.4], look: [1.2, 0.9, -0.6], fov: 50 },
    { at: doc, pos: [1.3, 1.25, 0.95], look: [TRAY[0], TRAY[1], TRAY[2]], fov: 44 },
    { at: pick, pos: [1.05, 1.15, 0.7], look: [TRAY[0], TRAY[1] + 0.02, TRAY[2]], fov: 40 },
  ], 16);
  return (
    <Bay f={f} look={pose.look} alarm={alarm}>
      <Cam pose={pose} />
      {COLS.map((c, i) => <Cannula key={i} at={[TRAY[0] - 0.12 + i * 0.12, TRAY[1] + 0.008, TRAY[2] + 0.03]} color={c} s={2.6} yaw={-Math.PI / 2} />)}
      <Punch f={f} hit={pick} at={[TRAY[0], TRAY[1] + 0.1, TRAY[2]]} amt={0.15}>
        <Glove at={[TRAY[0] + hover + 0.4 * (1 - reach), TRAY[1] + 0.08 + 0.2 * (1 - reach), TRAY[2] + 0.12]} s={1.3} />
      </Punch>
      {/* the bed's arm waits in the background */}
      <group position={[0, 0, 0]}><mesh position={[ER.site[0], ER.site[1] + 0.01, ER.site[2]]}><sphereGeometry args={[0.001, 4, 4]} /></mesh></group>
    </Bay>
  );
};
export default Ask;
