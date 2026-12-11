// Out: "सुई बस रास्ता बनाकर निकलती है, ताकि अंदर कुछ नुकीला न रहे।"
// "सुई": on the tray the needle with the tube on it pushes into a clear gel block; "रास्ता": its tip opens a channel
// and the tube slides in behind it; "निकलती": the needle draws back out through the tube and away; "नुकीला": only the
// soft tube stays in the channel, the needle laid down off to the side.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { CANNULA, Cannula, CN, GelBlock } from "../../three/daylight/cannula";
import { Bay, Cam, camAt, k01, TRAY } from "./props";

const Out: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nd = m.at("सुई", 2);
  const way = m.at("रास्ता", 20);
  const out = m.at("निकलती", 40);
  const sharp = m.at("नुकीला", 66);
  const S = 3.2;
  const W = 0.16;
  const c: [number, number, number] = [TRAY[0], TRAY[1] + 0.04, TRAY[2]];
  const push = k01(f, nd, way - nd + 14);
  const hubX = -0.06 + W / 2 + CN.cath * S * (1.1 - push * 0.85);
  const pull = k01(f, out, 18);
  const away = k01(f, sharp, 16);
  const pose = camAt(f, [
    { at: 0, pos: [c[0] + 0.12, c[1] + 0.34, c[2] + 0.52], look: [c[0], c[1], c[2]], fov: 42 },
    { at: out, pos: [c[0] + 0.02, c[1] + 0.24, c[2] + 0.38], look: [c[0], c[1], c[2]], fov: 38 },
    { at: sharp, pos: [c[0] + 0.18, c[1] + 0.4, c[2] + 0.6], look: [c[0] + 0.05, c[1], c[2]], fov: 44 },
  ], 18);
  return (
    <Bay f={f} look={pose.look}>
      <Cam pose={pose} />
      <group position={c} rotation-y={-0.75}>
        <Punch f={f} hit={way} at={[-0.06, 0, 0]} amt={0.06}>
          <GelBlock at={[-0.06, 0, 0]} open={push} w={W} />
        </Punch>
        <Cannula at={[hubX, 0, 0]} color={CANNULA.blue} needle={false} s={S} />
        <group position={[pull * 0.3, away * 0.01 - 0.02 * away, away * 0.12]} rotation-y={away * 0.5}>
          <Cannula at={[hubX, 0, 0]} color={CANNULA.blue} cath={false} s={S} />
        </group>
      </group>
    </Bay>
  );
};
export default Out;
