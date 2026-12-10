// "ये सब मिलकर भारत का बस {ca_pct} और ढकते हैं।" The seven flash together on "ये", the camera pulls back to all of India
// with the seven ringed as one group on "मिलकर", the small share sign drops on "बस", the seven settle on "ढकते".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { CA, F, IndiaView, MEX, MEX_ROT, MX, SEVEN, Shape, Sign, lerpFrame } from "./props";

type Params = { fig?: { pct?: string } };

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const ye = m.at("ye", 2), mi = m.at("milkar", 10), ba = m.at("bas", 20), dh = m.at("dhakte", 30);
  const frame = lerpFrame({ center: [80, 19], scale: F.india.scale * 1.15 }, F.india, m.lerp([mi - 2, mi + 18], [0, 1]));
  const flash = m.pulse(ye + 4, 12);
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <IndiaView frame={frame}>
          <Shape name="Mexico" at={MEX} fill={MX} rot={MEX_ROT} o={m.lerp([mi, mi + 10], [1, 0.7])} />
          {SEVEN.map((c, i) => (
            <Alive key={c.name} x={540} y={900} hit={dh + i}>
              <Shape name={c.name} at={c.slot} up={10 * flash + 14 * m.pulse(dh + i * 2, 10)} fill={flash > 0.3 ? "#8fc0ff" : CA} />
            </Alive>
          ))}
        </IndiaView>
      </View>
      <Alive x={540} y={330} hit={ba + 4}><Sign x={540} y={330} k={m.pop(ba, 10)} value={fg?.pct ?? ""} unit="और" fill={CA} /></Alive>
    </Stage>
  );
};

export default Share;
