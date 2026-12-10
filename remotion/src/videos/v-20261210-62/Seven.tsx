// "अब ग्वाटेमाला से पनामा तक, सेंट्रल अमेरिका के सारे {fact4} देश आते हैं।" South and east India: the line of seven slides
// in on "अब", Guatemala drops into the Deccan on "ग्वाटेमाला", Panama into the north-east on "पनामा", the other five drop
// on "सारे", the count board stamps on "देश".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { MapLabel } from "../../flat/map";
import { CA, F, IndiaView, MEX, MEX_ROT, MX, SEVEN, Shape, Sign, lerpFrame, lerpN, mix } from "./props";

type Params = { fig?: { count?: string } };

const Seven: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const ab = m.at("ab", 2), gu = m.at("guatemala", 8), pa = m.at("panama", 22), sa = m.at("sare", 34), de = m.at("desh", 46);
  const frame = lerpFrame(F.south, F.india, lerpN(m.t, [0, pa - 4, pa + 10, de - 4, de + 14], [0, 0, 0.55, 0.55, 0.9]));
  const h2 = Math.round(2.3 * 30);
  const when = [gu, pa, h2, sa, sa + 4, sa + 8, sa + 12];
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <IndiaView frame={frame}>
          <Shape name="Mexico" at={MEX} fill={MX} rot={MEX_ROT} />
          {SEVEN.map((c, i) => {
            const w = when[i] ?? sa;
            const d = m.lerp([w - 2, w + 12], [0, 1]);
            const at = mix([c.line[0] + 8 * (1 - m.lerp([ab, ab + 14], [0, 1])), c.line[1]], c.slot, d);
            return (
              <Alive key={c.name} x={540} y={900} hit={w + 12}>
                <Shape name={c.name} at={at} up={60 * (1 - d)} fill={CA} />
                {i < 2 ? <MapLabel at={c.slot} text={c.hi} size={50} k={m.pop(w + 8, 8)} out={i === 0 ? pa : sa + 10} dy={-60} /> : null}
              </Alive>
            );
          })}
        </IndiaView>
      </View>
      <Alive x={540} y={330} hit={de + 4}><Sign x={540} y={330} k={m.pop(de, 10)} value={fg?.count ?? ""} unit="देश" fill={CA} /></Alive>
    </Stage>
  );
};

export default Seven;
