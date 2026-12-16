// "The highway quits in Panama, at the Darién Gap. So, a thought experiment: if Mexico and Brazil ever fought, the
// map decides."
// Close on the road's broken end at the jungle's edge: the stub pulses red ("highway"), Panama traces and fills with
// its flag ("Panama"), a DARIÉN GAP sign drops into the trees ("Darién"), a THOUGHT EXPERIMENT stamp slams on the corner
// ("thought"), the camera pulls out as Mexico ("Mexico") and Brazil ("Brazil") fill with their flags, and the whole
// stretch between them shows with the jungle glowing in the middle ("decides").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapRoute } from "../../flat/map";
import { Ring, Sign, Stamp } from "../../flat/life";
import { Alive } from "../../flat/life";
import { DARIEN, GAP, Jungle, LatMap, ROAD, useXY } from "./props";

const Inner: React.FC<{ m: ReturnType<typeof motion> }> = ({ m }) => {
  const wy = m.at("why", 2), hw = m.at("highway", 12), da = m.at("darin", 40), de = m.at("decides", 150);
  const d = useXY(DARIEN);
  const end = useXY(ROAD[GAP]!);
  const red = m.pulse(hw + 4, 8) + m.pulse(hw + 20, 8);
  const glow = m.lerp([de, de + 10], [0, 1]);
  return (
    <g>
      {glow > 0 ? <circle cx={d[0]} cy={d[1] - 20} r={150 + 20 * Math.sin(m.t / 6)} fill="#ffd84a" opacity={0.35 * glow} /> : null}
      <MapRoute via={ROAD.slice(0, GAP + 1)} k={1} width={14} color="#ffffff" />
      <circle cx={end[0]} cy={end[1]} r={22 + 14 * red} fill="#d9483b" opacity={0.5 + 0.5 * red} />
      {/* "highway": a red ring snaps round the stub; "Panama": a second ring marks the country it dies in */}
      <Ring x={end[0]} y={end[1]} r={70} k={m.pop(hw)} hit={hw} out={m.at("panama", 30) + 4} color="#d9483b" seed="stub" />
      <Ring x={end[0] - 40} y={end[1] - 10} r={130} ry={80} k={m.pop(m.at("panama", 30))} hit={m.at("panama", 30)} out={da + 2} seed="pan" />
      <Jungle at={DARIEN} n={16} spread={200} h={70} from={-30} t={m.t} swell={1 + 0.15 * m.pulse(de + 6, 10)} />
      <Alive x={d[0] - 160} y={d[1] - 60} k={m.pop(wy) * (1 - m.lerp([hw + 30, hw + 40], [0, 1]))} idle={0.8} seed="q2">
        <text x={d[0] - 160} y={d[1] - 60} fontFamily="Poppins" fontWeight={900} fontSize={230} textAnchor="middle" dominantBaseline="central" fill="#ffd84a" stroke="#1d2233" strokeWidth={12} paintOrder="stroke">?</text>
      </Alive>
      <Sign x={d[0] + 40} y={d[1] - 150} text="DARIÉN GAP" h={112} pole={130} k={m.pop(da)} out={m.at("thought", 70) + 4} />
    </g>
  );
};

const Gap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pa = m.at("panama", 30), th = m.at("thought", 70), mx = m.at("mexico", 110), br = m.at("brazil", 125), de = m.at("decides", 150);
  const zoom = m.lerp([0, th], [1.3, 1.26]) - m.lerp([th, th + 16], [0, 0.18]) - m.lerp([de - 2, de + 20], [0, 0.46]);
  const cx = m.lerp([0, th], [760, 740]) - m.lerp([th, th + 16], [0, 200]) + m.lerp([de - 2, de + 20], [0, 360]);
  const cy = m.lerp([0, th], [1040, 1060]) - m.lerp([th, th + 16], [0, 80]) + m.lerp([de - 2, de + 20], [0, 60]);
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={(zoom) + m.wave(97, 0.025)} cx={(cx) + m.wave(64, 22)} cy={(cy) + m.wave(81, 18, 1)}>
        <LatMap center={[-88, 13]} scale={1700} colors={{
          Panama: { fill: "#d9483b", flag: "Panama", trace: m.lerp([pa - 2, pa + 16], [0, 1]), k: m.lerp([pa, pa + 12], [0, 1]) },
          Mexico: { fill: "#3f9a5a", flag: "Mexico", k: m.lerp([mx, mx + 10], [0, 1]), trace: m.lerp([mx, mx + 16], [0, 1]) },
          Brazil: { fill: "#2f9a48", flag: "Brazil", k: m.lerp([br, br + 10], [0, 1]), trace: m.lerp([br, br + 16], [0, 1]) },
        }}>
          <Inner m={m} />
        </LatMap>
      </View>
      <Stamp x={540} y={420} text="THOUGHT EXPERIMENT" size={58} k={m.pop(th)} rot={-6} hit={m.at("decides", 150)} />
    </Stage>
  );
};
export default Gap;
