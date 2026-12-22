// "Someone sold Canada most of its north."
// Frame 0: today's Canada in red filling the frame, a huge price tag already dropping on its string over the north,
// the seller a big "?", the year track already sliding back. The tag lands with a heavy overshoot and swings; on
// "Someone" it jerks once more; on "sold" a SOLD stamp slams onto the tag, the map shudders and a ring bursts; on
// "Canada" the whole border traces round; on "north" the north itself peels up off the map in gold, hanging under the
// tag as if the string were lifting it away, while the camera eases back to show the whole country.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ImpactRing, Stage, Stamp, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { GLOW, GrowMap, Piece, PriceTag, SEA, Track, U, camMix } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const so = m.at("someone", 15), sd = m.at("sold", 27), ca = m.at("canada", 37), no = m.at("north", 66);
  const cam = camMix({ center: [-97, 64], scale: 1500 }, { center: [-96, 62], scale: 1150 }, m.lerp([no - 12, m.end], [0, 1]));
  // the tag drops from above the frame from frame 0, lands with an overshoot, then swings and settles
  const drop = m.pop(0, 9, 140);
  const lift = m.lerp([no - 4, no + 22], [0, 1]);
  const tagY = 520 + (860 - 520) * drop - 70 * lift;
  const swing = 22 * Math.cos(m.t / 7) * Math.exp(-m.t / 30) + 10 * m.pulse(so + 3, 6) * Math.sin(m.t / 2) + 3 * m.wave(70);
  const thud = m.pulse(sd + 1, 5);
  const shakeX = 10 * thud * Math.sin(m.t * 2.3), shakeY = 8 * thud;
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <g transform={`translate(${shakeX} ${shakeY})`}>
        <View zoom={1.04 + m.lerp([no, m.end], [0, 0.04])}>
          <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{ rupert: 1, bc: 1, pei: 1, arctic: 1, nfld: 1 }} trace={m.lerp([ca - 2, ca + 26], [0, 1])}>
            {lift > 0 ? (
              <g>
                <Piece p="rupert" fill="#1d1a2b" opacity={0.35 * lift} />
                <g transform={`translate(${-6 * lift} ${-30 * lift})`}><Piece p="rupert" fill={GLOW} opacity={0.94} lift={lift} edge="#b86a00" hit={no + 18} /></g>
              </g>
            ) : null}
          <MapLabel at={[-112, 57]} text="CANADA" size={72} k={m.pop(ca)} hit={ca} />
          </GrowMap>
        </View>
        <ImpactRing x={560} y={960} r={420} p={m.lerp([sd, sd + 14], [0, 1], (x) => x)} color="#ffffff" width={10} />
        <PriceTag x={560} y={tagY} s={1.45} swing={swing} text="?" k={1} hit={so} />
        <Stamp x={540} y={tagY + 120} text="SOLD" size={110} k={m.pop(sd)} rot={-12 + swing * 0.6} hit={no} />
      </g>
      <Track u={m.lerp([0, m.end], [U.today, 0.85])} k={1} />
    </Stage>
  );
};
export default Hook;
