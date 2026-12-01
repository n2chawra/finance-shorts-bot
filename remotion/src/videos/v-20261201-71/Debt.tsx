// Debt: "{fact1} में, न्यूयॉर्क के वॉल्टर हंट पर {fact3} का क़र्ज़ था।"
// Frame 0 (wide): the camera drifts into the old room toward the bench, the wall calendar with the year;
// "वॉल्टर": the brass name plate on the bench; "हंट": the lamp flickers over the wire and pliers; "क़र्ज़" (close):
// an IOU slip slides onto the bench with the debt on it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt, k01 } from "../../three/daylight/rack";
import { Sheet, paperTex } from "../../three/daylight/pin";
import { Bench } from "./props";

type Params = { fig?: { year?: string; debt?: string } };

const Debt: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const walter = m.at("वॉल्टर", 40);
  const hunt = m.at("हंट", 55);
  const karz = m.at("क़र्ज़", 80);
  const slip = k01(f, karz - 8, 14);
  const iou = paperTex("iou", ["I.O.U.", "W. Hunt"], fig.debt ?? "");
  const pose = camAt(f, [
    { at: 0, pos: [4, 32, 86], look: [2, 24, -20], fov: 40 },
    { at: 14, pos: [2, 34, 72], look: [1, 28, -24], fov: 40 },
    { at: walter, pos: [-4, 42, 26], look: [-5, 40, -35], fov: 38 },
    { at: hunt, pos: [-8, 26, 22], look: [-14, 8, -12], fov: 38 },
    { at: karz, pos: [12, 22, 30], look: [12, 0, 12], fov: 36 },
  ], 22);
  return (
    <Freeze frame={f}>
      <Bench f={f} year={fig.year ?? ""} pose={pose} lit={k01(f, walter - 4, 12)}>
        {slip > 0 && <Sheet at={[12 - (1 - slip) * 40, 0.05, 12]} w={14} d={14} tex={iou} yaw={0.12 + (1 - slip) * 0.6} />}
      </Bench>
    </Freeze>
  );
};
export default Debt;
