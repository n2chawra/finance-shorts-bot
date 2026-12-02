// "So far that road hasn't been built, and Peru's longest bridge ends in the jungle." Back over the finished bridge: the
// dashed road north fades; a NOT BUILT stamp lands on it and shakes; the camera pushes along the deck to its north end,
// which runs straight into a wall of trees; a parrot lands on the last lamppost.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Tag, View, motion } from "../../flat/kit";
import { Pole, Signpost } from "./props";
import { MapLabel, useAt } from "../../flat/map";
import { AMAZON, BRIDGE, City, IQUITOS, ITAYA, Map, NANAY, NORTH_ROAD, On, Parrot, PlanRoad, River, Trees, mix, on } from "./props";
import { Span } from "./Span";
import { BR } from "./Bridge";

const END = on([BRIDGE[1][0], BRIDGE[1][1] - 0.04], 80000, 240);

const Perch: React.FC<{ land: number; t: number }> = ({ land, t }) => {
  const b = useAt()(BRIDGE[1]);
  const a = useAt()(BRIDGE[0]);
  if (!a || !b) return null;
  const x = a[0] + (b[0] - a[0]) * 0.93 + 22, y = a[1] + (b[1] - a[1]) * 0.93 - 74;
  const q = Math.min(1, land);
  return <Parrot x={x + 300 * (1 - q)} y={y - 12 - 260 * (1 - q)} s={70} t={t} land={q} />;
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fa = m.at("far", 0), rd = m.at("road", 8), bu = m.at("built", 22), lo = m.at("longest", 34), en = m.at("ends", 52), ju = m.at("jungle", 64), nw = m.at("nowhere", 80), sd = m.at("stands", 40), fi = m.at("finished", 46), si = m.at("side", 60), nn = m.at("nanay", 52), pr = m.at("peru's", 30);
  const f = mix(BR, END, m.lerp([fi, si + 10], [0, 1]));
  const stamp = m.pop(rd, 9);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f}>
          <River pts={AMAZON} t={m.t} width={44} />
          <River pts={NANAY} t={m.t} width={36} />
          <River pts={ITAYA} t={m.t} width={18} />
          <On at={IQUITOS} draw={(x, y) => <City x={x} y={y} s={120} lights={1} t={m.t} />} />
          <PlanRoad pts={NORTH_ROAD} k={1} width={14} o={1 - m.lerp([fa, lo], [0, 0.8])} />
          <Span pillars={1} deck={1} lamps={m.lerp([sd - 2, sd + 14], [0, 1])} t={m.t} />
          <Trees box={[[-73.56, -3.55], [-73.42, -3.48]]} n={60} s={56} t={m.t} seed="wall" k={m.lerp([en - 6, en + 14], [0.4, 1])} />
          <MapLabel at={[-73.6, -3.665]} text="NANAY" size={58} k={m.pop(nn, 12)} type={m.lerp([nn, nn + 12], [0, 1])} />
          <On at={BRIDGE[0]} draw={(x, y) => <Pole x={x - 60} y={y + 20} flag="Peru" k={m.pop(pr, 11)} t={m.t} w={110} />} />
          <Perch land={m.lerp([ju - 10, ju + 12], [0, 1])} t={m.t} />
        </Map>
      </View>
      <Tag x={540} y={470} w={480} h={130} text="NOT BUILT" size={74} rot={-8 + 3 * m.pulse(bu + 4, 8) * Math.sin(m.t)} bg="#d6312b" fg="#ffffff" k={stamp * (1 - m.lerp([lo, lo + 10], [0, 1]))} />
      <Signpost x={540} y={560} w={420} text="NOWHERE" size={66} bg="#f2b134" fg="#1d1a2b" k={m.pop(nw, 10)} />
    </Stage>
  );
};
export default Payoff;
