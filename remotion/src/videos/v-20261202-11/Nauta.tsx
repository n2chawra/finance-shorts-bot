// "Its only highway runs south through the jungle to Nauta, a town on another river, and stops." The one road lights at
// the city's edge, a bus pulls onto it and rolls south as the road draws on through the trees; NAUTA writes on at its end
// by the river; a ROAD ENDS sign stamps down and the bus stops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { AMAZON, Bus, CITY_ROAD, City, EndMark, IQUITOS, ITAYA, MARANON, Map, NANAY, NAUTA, On, REGION, River, Road, Signpost, Trees, along, mix, on, useXY } from "./props";

const START = on([-73.33, -3.95], 26000, 160);
const END = on(NAUTA, 26000, 160);

const BusOnRoad: React.FC<{ k: number; roll: number }> = ({ k, roll }) => {
  const xy = useXY(CITY_ROAD);
  if (xy.length < 2) return null;
  const [x, y, a] = along(xy, k);
  return <Bus x={x} y={y - 6} s={110} roll={roll} angle={a > 90 || a < -90 ? a + 180 : a} />;
};

const NautaTown: React.FC = () => {
  const xy = useAt()(NAUTA);
  return xy ? <City x={xy[0]} y={xy[1]} s={80} lights={0.6} t={0} /> : null;
};

const Nauta: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const on1 = m.at("only", 0), hw = m.at("highway", 8), so = m.at("south", 18), ju = m.at("jungle", 30), na = m.at("nauta", 48), ri = m.at("river", 66), st = m.at("stops", 80);
  const road = m.lerp([so - 4, na + 4], [0.05, 1]);
  const bus = m.lerp([hw, st], [0, 0.97]);
  const f = m.t < ju ? mix(START, REGION, m.lerp([so, ju], [0, 0.5])) : mix(mix(START, REGION, 0.5), END, m.lerp([ju, st + 8], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f}>
          <Trees box={[[-73.62, -4.6], [-73.15, -3.85]]} n={110} s={44} t={m.t} seed="nauta" k={m.lerp([ju - 4, ju + 20], [0.35, 1])} />
          <River pts={AMAZON} t={m.t} width={26} glow={m.pulse(ri + 6, 14)} />
          <River pts={MARANON} t={m.t} width={20} glow={m.pulse(ri + 6, 14)} />
          <River pts={NANAY} t={m.t} width={16} />
          <River pts={ITAYA} t={m.t} width={13} />
          <Road pts={CITY_ROAD} k={road} width={18} glow={m.lerp([on1, on1 + 8], [0, 1]) * (1 - m.lerp([so, so + 20], [0, 0.6]))} />
          <On at={IQUITOS} draw={(x, y) => <City x={x} y={y} s={150} lights={1} t={m.t} />} />
          <NautaTown />
          <BusOnRoad k={bus} roll={m.lerp([hw, st], [0, 8])} />
          <On at={NAUTA} draw={(x, y) => <EndMark x={x - 10} y={y + 70} s={60} k={m.pop(st, 9)} />} />
          <MapLabel at={[NAUTA[0], NAUTA[1] + 0.09]} text="NAUTA" size={62} k={m.pop(na, 12)} type={m.lerp([na, na + 12], [0, 1])} />
        </Map>
      </View>
      <Signpost x={540} y={560} w={440} text="ROAD ENDS" size={62} bg="#d6312b" fg="#ffffff" k={m.pop(st, 10)} />
    </Stage>
  );
};
export default Nauta;
