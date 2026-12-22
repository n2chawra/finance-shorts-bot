// "Roll it back, and it's that small corner again, before someone sold it."
// The knob grabs and slides left on "Roll"; on "back" the pieces grey out newest first (Newfoundland, the Arctic
// islands, PEI, British Columbia, then the whole north); the camera settles on the little corner by the Lakes on
// "corner", and on "sold" the price tag swings back over the ghosted north with its "?", as the hook opens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { GrowMap, PriceTag, SEA, Track, U, camMix } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ro = m.at("roll", 2), bk = m.at("back", 10), co = m.at("corner", 34), so = m.at("sold", 56);
  // on "sold" time runs forward again: every piece floods back red, oldest first, into the hook's first frame
  const gone = (i: number) => 1 - m.lerp([bk + i * 5, bk + i * 5 + 10], [0, 1]) + m.lerp([so + (4 - i) * 3, so + (4 - i) * 3 + 10], [0, 1]);
  const drop = m.pop(so - 4, 9, 140);
  const cam = camMix(camMix({ center: [-96, 62], scale: 1150 }, { center: [-90, 57], scale: 1350 }, m.lerp([co - 6, co + 14], [0, 1])),
    { center: [-97, 64], scale: 1500 }, m.lerp([so, m.end], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.03 + m.wave(90, 0.006)}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{ nfld: gone(0), arctic: gone(1), pei: gone(2), bc: gone(3), rupert: gone(4) }}
          glow={{ east: m.lerp([co - 2, co + 8], [0, 1]) * (1 - m.lerp([so, so + 10], [0, 1])) }} />
      </View>
      <PriceTag x={560} y={-260 + (520 + 260) * drop} s={1.45} swing={22 * Math.cos(Math.max(0, m.t - so) / 7)} text="?" k={drop > 0 ? 1 : 0} />
      <Track u={m.lerp([ro, ro + 30], [U.today, U.conf]) + m.lerp([so, m.end], [0, U.today - U.conf])} steps={[]} hit={ro} />
    </Stage>
  );
};
export default Loop;
