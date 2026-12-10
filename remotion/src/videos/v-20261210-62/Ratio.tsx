// "यानी पूरा भारत, मेक्सिको से {mxc_ratio} बड़ा है।" Mexico lifts off India on "यानी", India's whole border traces as the
// camera pulls back on "पूरा", Mexico slides out onto the Arabian Sea beside India on "मेक्सिको", the ratio sign stamps on
// "बड़ा"; in the last moments Mexico slides back onto India for the next beat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateUnion, INDIA_STATES } from "../../flat/india";
import { F, GOLD, IndiaView, MEX, MEX_ROT, MX, Shape, Sign, lerpFrame, mix } from "./props";

type Params = { fig?: { ratio?: string } };
const SEA: [number, number] = [62.5, 17.5];

const Ratio: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const ya = m.at("yani", 2), po = m.at("poora", 8), mx = m.at("mexico", 16), bd = m.at("bada", 28);
  const frame = lerpFrame(F.north, { center: [74, 21], scale: F.wide.scale }, m.lerp([po - 2, po + 16], [0, 1]));
  const mid = Math.round(2.5 * 30);
  const out = m.lerp([mx, mx + 14], [0, 1]) * (1 - m.lerp([m.end - 12, m.end], [0, 1]));
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(mid + 4, 10)}>
        <IndiaView frame={frame} gold={1 - 0.35 * m.pulse(mid + 4, 14)}>
          <StateUnion names={[...INDIA_STATES]} fill="none" trace={m.lerp([po, po + 22], [0, 1])} traceColor={GOLD} />
          <Alive x={540} y={800} hit={mx + 6}><Shape name="Mexico" at={mix(MEX, SEA, out)} up={m.lerp([ya, ya + 8], [0, 60]) * (1 - m.lerp([m.end - 6, m.end], [0, 1]))} fill={MX} rot={MEX_ROT * (1 - out)} /></Alive>
        </IndiaView>
      </View>
      <Alive x={560} y={330} hit={bd + 4}><Sign x={560} y={330} k={m.pop(bd, 10)} value={fg?.ratio ?? ""} unit="बड़ा" /></Alive>
    </Stage>
  );
};

export default Ratio;
