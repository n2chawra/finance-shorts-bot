// "Arabic joins Morocco all the way to Iraq, one country across North Africa and Arabia, from the Atlantic to the Gulf."
// ARABIC writes across the Sahara; Morocco fills gold with its flag, then Iraq at the far end, then everything between,
// the borders gone; the camera drifts east over Arabia; GULF writes on the water.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ARABIC, ARAB_C, Map, Word, fuse, mix, type Frame } from "./props";

const WEST: Frame = { center: [10, 16], scale: 640 };
const EAST: Frame = { center: [26, 16], scale: 640 };

const Arabic: React.FC<SceneProps> = (p) => {
  const flag = ["Morocco"];
  const m = motion(p);
  const ab = m.at("arabic", 0), mo = m.at("morocco", 10), iq = m.at("iraq", 30), co = m.at("country", 40), af = m.at("africa", 52), ar = m.at("arabia", 62), gu = m.at("gulf", 84);
  const when: Record<string, number> = { Morocco: mo, Iraq: iq };
  const k = (n: string) => m.lerp([(when[n] ?? co + 2) - 2, (when[n] ?? co + 2) + 12], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={mix(WEST, EAST, m.lerp([af, gu + 10], [0, 1]))} colors={fuse(ARABIC, ARAB_C, k, flag)}>
          <MapLabel at={[51.5, 27.2]} text="GULF" size={54} k={m.pop(gu, 12)} type={m.lerp([gu, gu + 10], [0, 1])} />
          <MapLabel at={[45, 23]} text="ARABIA" size={56} k={m.pop(ar, 12)} type={m.lerp([ar, ar + 12], [0, 1])} />
        </Map>
      </View>
      <Word x={500} y={640} text="ARABIC" k={m.lerp([ab, ab + 12], [0, 1])} color={ARAB_C} size={100} />
    </Stage>
  );
};
export default Arabic;
