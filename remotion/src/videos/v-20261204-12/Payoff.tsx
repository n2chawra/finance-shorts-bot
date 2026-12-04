// "Within {ahead} million years, it's one giant continent, with the last of the Indian Ocean trapped in its middle."
// The counter runs to the figure; every coast of the joined land glows as one; PANGAEA PROXIMA writes across it; the
// camera turns to the Indian Ocean, its name writes on, a dashed ring closes round it and an INLAND SEA sign plants.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { At, Counter, GOLD, INDIAN, PlateMap, SEA, Sign, between } from "./props";

type Params = { fig?: { ahead?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ahead = (p.beat.params as Params).fig?.ahead ?? "";
  const yr = m.at("years", 26), oc = m.at("ocean", 86), se = m.at("sea", 120), wi = m.at("within", 2), gi = m.at("giant", 40), co = m.at("continent", 50), la = m.at("last", 66), ind = m.at("indian", 80), tr = m.at("left", 92), md = m.at("middle", 104), mi = m.at("inland", 112);
  const ring = m.lerp([tr, tr + 16], [0, 1]);
  const cam = between({ center: [30, 2], scale: 400 }, INDIAN, m.lerp([la, la + 20], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <PlateMap cam={cam} s={{ na: 1, sa: 1, af: 1, au: 1, edge: m.lerp([gi, gi + 10], [0, 1]), one: m.t >= gi ? 1 : 0 }}>
          <MapLabel at={[10, 20]} text="PANGAEA PROXIMA" size={54} k={m.pop(co)} type={m.lerp([co, co + 16], [0, 1])} fill="#ffd84a" />
          <MapLabel at={[75, -12]} text="INDIAN OCEAN" size={50} k={m.pop(ind) * (1 + 0.15 * m.pulse(oc + 4, 8))} />
          {ring > 0 ? <At ll={[75, -12]}>{(x, y) => <ellipse cx={x} cy={y} rx={230} ry={190} fill="none" stroke={GOLD} strokeWidth={12 + 6 * m.pulse(md + 4, 8)} strokeDasharray="34 18" pathLength={1} strokeDashoffset={0} opacity={ring} transform={`rotate(${(1 - ring) * -90} ${x} ${y})`} />}</At> : null}
          <At ll={[75, -6]}>{(x, y) => <Sign x={x} y={y - 120 - 20 * m.pulse(se + 4, 6)} text="INLAND SEA" k={m.pop(mi)} w={420} size={58} />}</At>
        </PlateMap>
      </View>
      <Counter value={countText(ahead, m.lerp([wi, yr], [0, 1]))} label="MILLION YEARS FROM NOW" k={1 - 0.15 * m.pulse(yr + 3, 5)} />
    </Stage>
  );
};
export default Payoff;
