// Fold: "फिर एक सिरे पर नोक बनाई, दूसरे पर एक टोपी।"
// "फिर" (close): the two ends fold together at the coil; "सिरे": the camera follows one end; "नोक": its tip
// sharpens to a point; "दूसरे": the camera crosses to the other end; "टोपी" (extreme): a metal cap folds shut round it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt, k01 } from "../../three/daylight/rack";
import { SafetyPin } from "../../three/daylight/pin";
import { BS, BUILD, Bench } from "./props";

type Params = { fig?: { year?: string } };

const Fold: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const phir = m.at("फिर", 0);
  const sire = m.at("सिरे", 15);
  const nok = m.at("नोक", 30);
  const dusre = m.at("दूसरे", 45);
  const topi = m.at("टोपी", 70);
  const fold = k01(f, phir, 22);
  const point = k01(f, nok, 10);
  const cap = k01(f, topi - 2, 12);
  // the pin lies flat: local x runs along world +x from the coil at BUILD; local y runs toward -z
  const x = (lx: number) => BUILD[0] + lx * BS;
  const pose = camAt(f, [
    { at: 0, pos: [-1, 9, 17], look: [BUILD[0], 0, BUILD[2]], fov: 34 },
    { at: sire, pos: [x(1.4), 9, 17], look: [x(1.5), 0, BUILD[2]], fov: 34 },
    { at: nok, pos: [x(2.4), 5.5, 13.5], look: [x(2.2), 0.3, BUILD[2] - 0.3], fov: 32 },
    { at: dusre, pos: [x(2.6), 6.5, 15.5], look: [x(2.3), 0.3, BUILD[2] + 0.3], fov: 32 },
    { at: topi, pos: [x(2.9), 4.0, 13.2], look: [x(2.2), 0.3, BUILD[2] + 0.2], fov: 30 },
  ], 16);
  return (
    <Freeze frame={f}>
      <Bench f={f} year={(p.beat.params as Params).fig?.year ?? ""} pose={pose}>
        <group position={BUILD} rotation-x={-Math.PI / 2} rotation-z={0.4 * (1 - fold)} scale={BS}>
          <SafetyPin coil={1} fold={fold} open={0.25} point={point} cap={cap} />
        </group>
      </Bench>
    </Freeze>
  );
};
export default Fold;
