// Hook: "मेक्सिको और पूरा सेंट्रल अमेरिका, क्या भारत में समा जाएँगे?" Frame 0: India's official map, Mexico with its flag
// hovering over it, the seven Central American countries floating in a line over the Bay of Bengal.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateUnion, INDIA_STATES } from "../../flat/india";
import { CA, F, GOLD, IndiaView, MEX, MEX_ROT, MX, SEVEN, Shape, Tag, lerpFrame, lerpN } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mx = m.at("mexico", 2), po = m.at("aur", 12), ce = m.at("central", 20), bh = m.at("bharat", 30), sm = m.at("sama", 38);
  const frame = lerpFrame(F.wide, F.india, m.lerp([sm - 4, sm + 20], [0, 1]));
  const u = lerpN(m.t, [0, mx, mx + 12, sm, sm + 20], [110, 120, 170, 170, 120]);
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <IndiaView frame={frame} gold={0.35}>
          <g opacity={m.lerp([bh, bh + 6], [0, 1])}><StateUnion names={[...INDIA_STATES]} fill="none" trace={m.lerp([bh, bh + 24], [0, 1])} traceColor={GOLD} /></g>
          {SEVEN.map((c, i) => <Shape key={c.name} name={c.name} at={c.line} up={60 + 8 * Math.sin(m.t / 10 + i)} fill={CA} o={i === 0 ? 1 : m.lerp([po + i * 3, po + i * 3 + 6], [0.35, 1])} />)}
          <Alive x={540} y={700} hit={mx}><Shape name="Mexico" at={MEX} up={u} fill={MX} rot={MEX_ROT} /></Alive>
        </IndiaView>
      </View>
      <Alive x={720} y={1250} hit={ce + 4}><Tag x={720} y={1250} k={m.pop(ce, 9)} text="सेंट्रल अमेरिका" bg="#ffffff" /></Alive>
    </Stage>
  );
};

export default Hook;
