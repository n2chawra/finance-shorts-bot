// "How do you get in, then? The Amazon, the Nanay and the Itaya rivers close round the city." Close over Iquitos: a
// question mark pops over the city; the Amazon flows in wide past its east side, the Nanay draws in from the west to the
// north of it, the Itaya from the south; the three glow round the city and it pulses inside its ring of water.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AMAZON, CLOSE, City, IQUITOS, ITAYA, Map, NANAY, On, QMark, River, Trees, mix, on } from "./props";

const OPEN = on(IQUITOS, 26000, 220);

const Rivers: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const hw = m.at("how", 0), am = m.at("amazon", 24), na = m.at("nanay", 40), it = m.at("itaya", 54), cl = m.at("close", 66), ci = m.at("city", 80), ju = m.at("jungle", 100), mo = m.at("moat", 88), pa = m.at("past", 94);
  const f = mix(OPEN, CLOSE, m.lerp([am - 6, cl + 10], [0, 1]) - m.lerp([pa, ju + 16], [0, 0.45]));
  const glow = m.lerp([cl, cl + 10], [0, 1]) * (0.75 + 0.25 * m.wave(30, 1)) + 0.6 * m.pulse(mo + 6, 10);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f}>
          <Trees box={[[-73.6, -4.05], [-72.95, -3.45]]} n={90} s={44} t={m.t} seed="rivers" k={m.lerp([ju - 4, ju + 18], [0.3, 1])} avoid={(x, y) => Math.hypot(x - 540, y - 740) < 230 || y > 1330} />
          <River pts={AMAZON} t={m.t} width={38} k={m.lerp([am - 4, am + 18], [0, 1])} glow={glow} />
          <River pts={NANAY} t={m.t} width={24} k={m.lerp([na - 2, na + 18], [0, 1])} glow={glow} />
          <River pts={ITAYA} t={m.t} width={20} k={m.lerp([it - 2, it + 16], [0, 1])} glow={glow} />
          <On at={IQUITOS} draw={(x, y) => (
            <g>
              <City x={x} y={y} s={170 * (1 + 0.06 * m.pulse(ci + 4, 8))} lights={1} t={m.t} />
              <QMark x={x} y={y - 270} size={150} k={m.pop(hw, 11) * (1 - m.lerp([am, am + 10], [0, 1]))} t={m.t} />
            </g>
          )} />
          <MapLabel at={[-73.13, -3.93]} text="AMAZON" size={60} k={m.pop(am, 12)} type={m.lerp([am, am + 14], [0, 1])} />
          <MapLabel at={[-73.42, -3.6]} text="NANAY" size={56} k={m.pop(na, 12)} type={m.lerp([na, na + 12], [0, 1])} />
          <MapLabel at={[-73.5, -3.99]} text="ITAYA" size={54} k={m.pop(it, 12)} type={m.lerp([it, it + 12], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Rivers;
