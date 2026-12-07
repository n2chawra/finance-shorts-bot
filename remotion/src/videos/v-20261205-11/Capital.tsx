// "Now Egypt is building a whole new capital out in the desert, east of Cairo, to take the pressure off." The desert
// east of Cairo: cranes swing up on bare sand, towers grow out of it, NEW CAPITAL writes over them, dust blows past; an
// arrow flows from Cairo east to the new city and tiny people stream along it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, useAt } from "../../flat/map";
import { CAIRO, Crane, Crowd, DeltaCrowd, Dunes, EG_FILL, Green, Map, NEWCAP, On, River, Sea, SEA, Towers, VALLEY } from "./props";

const Arrow: React.FC<{ k: number; hit: number }> = ({ k, hit }) => {
  const at = useAt();
  const a = at(CAIRO), b = at(NEWCAP);
  return a && b ? <FlowArrow from={[a[0] + 40, a[1] - 40]} to={[b[0] - 60, b[1] - 40]} k={k} width={44} hit={hit} /> : null;
};

const Capital: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bu = m.at("building", 4), ne = m.at("new", 18), ca = m.at("capital", 28), de = m.at("desert", 44), ea = m.at("east", 66), pr = m.at("pressure", 94);
  const sc = m.t < ca ? 30000 : m.t < pr ? 30000 * Math.pow(36000 / 30000, m.lerp([ca, ca + 14], [0, 1])) : 36000 * Math.pow(30000 / 36000, m.lerp([pr, pr + 14], [0, 1]));
  const f = { center: [31.55 + m.lerp([bu, m.end], [0.04, -0.04]), 30.02] as [number, number], scale: sc };
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1 } }}>
          <Sea />
          <Dunes t={m.t + (m.t > de ? (m.t - de) * 3 : 0)} />
          <Green k={1} d={1} w={60} />
          <River path={VALLEY} k={1} w={14} t={m.t} />
          <DeltaCrowd n={50} k={1} t={m.t} s={14} />
          <On at={CAIRO} draw={(x, y) => <Towers x={x} y={y + 10} s={130} k={1} n={6} seed="cairo" />} />
          <On at={NEWCAP} draw={(x, y) => (
            <g>
              <Crane x={x - 110} y={y + 20} s={230} k={m.lerp([bu, bu + 12], [0, 1])} t={m.t} />
              <Crane x={x + 130} y={y + 30} s={200} k={m.lerp([bu + 6, bu + 18], [0, 1])} t={m.t} ph={2} />
              <Towers x={x} y={y + 40} s={180} k={m.lerp([ne, ne + 24], [0, 1])} n={5} seed="newcap" color="#f4f0e6" />
            </g>
          )} />
          <Arrow k={m.lerp([ea, ea + 16], [0, 1])} hit={pr} />
          <Crowd path={[CAIRO, NEWCAP]} n={18} from={0.15} to={0.8} k={m.lerp([pr, pr + 20], [0, 1])} t={m.t} s={16} spread={14} seed="move" />
          <MapPin at={CAIRO} k={1} hit={ea} />
          <MapLabel at={[CAIRO[0] - 0.05, CAIRO[1] + 0.3]} text="CAIRO" size={52} k={1} />
          <MapLabel at={[NEWCAP[0] + 0.1, NEWCAP[1] - 0.2]} text="NEW CAPITAL" size={58} type={m.lerp([ca, ca + 14], [0, 1])} hit={ca + 14} />
        </Map>
      </View>
    </Stage>
  );
};
export default Capital;
