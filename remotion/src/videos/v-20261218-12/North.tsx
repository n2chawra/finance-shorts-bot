// Build: "So when a new kingdom of Italy rose in the north, the Pope's land was in its way. It took all but Rome." Italy
// wide: the new kingdom's colours spread down from the north, its flag rises at Turin, the band stands in the way like
// a wall, then cracks and fills in the kingdom's colours, leaving only the patch round Rome yellow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Area, EDGE_N, LAZIO, Line, Map, On, PAPAL, PAPAL_Y, PapalFlag, ROME, SEA, TURIN, mix, type Frame, type LL } from "./props";
import { FlowArrow, ImpactRing } from "../../flat/life";

const A: Frame = { center: [11.2, 43.6], scale: 3600 };
const B: Frame = { center: [12.4, 42.8], scale: 4800 };

const CRACKS: LL[][] = [
  [[12.0, 44.3], [12.3, 44.0], [12.2, 43.8], [12.6, 43.5]],
  [[12.3, 43.3], [12.7, 43.1], [12.6, 42.9], [13.1, 42.8]],
  [[11.9, 42.7], [12.2, 42.6], [12.15, 42.45], [12.6, 42.35]],
];

const North: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ki = m.at("kingdom", 4), ro = m.at("rose", 16), no = m.at("north", 26), wa = m.at("way", 50), to = m.at("took", 64), rm = m.at("rome", 84), ld = m.at("land", 40);
  const f = mix(A, B, m.lerp([to - 4, to + 22], [0, 1]));
  // the kingdom's colour paints down from Turin and stops at the band; on "took" it sweeps on over it
  const spread = m.lerp([ki, wa], [0, 0.62]) + m.lerp([to, to + 20], [0, 0.38]);
  const crack = m.lerp([to - 2, to + 8], [0, 1]);
  const took = m.lerp([to + 6, to + 22], [0, 1]);
  const shake = m.pulse(wa + 2, 6) * 6 * Math.sin(m.t * 2.2) + m.pulse(to, 6) * 8 * Math.sin(m.t * 2.7);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ Italy: { fill: "#4f9a5a", k: 0.95, paint: spread, from: TURIN } }}>
          <g transform={`translate(${shake} 0)`}>
            <Area ring={PAPAL} fill={PAPAL_Y} k={1} o={1 - took} glow={m.pulse(ld, 14) + m.pulse(wa, 14)} sw={8} />
            {CRACKS.map((c, i) => <Line key={i} via={c} k={m.lerp([to - 2 + i * 3, to + 8 + i * 3], [0, 1])} color="#ffffff" width={9} o={1 - took} />)}
          </g>
          <Line via={EDGE_N} k={1} color="#c0302a" width={14} glow={m.pulse(wa, 12)} o={m.lerp([ld, ld + 8], [0, 1]) * (1 - crack)} />
          <Area ring={LAZIO} fill={PAPAL_Y} k={1} o={took} glow={m.pulse(rm, 14)} sw={8} />
          <On at={TURIN} draw={(x, y) => <g><ImpactRing x={x} y={y} r={50} p={m.lerp([ro + 5, ro + 20], [0, 1], (q) => q)} color="#ffffff" flat={0.4} width={8} /><PapalFlag x={x} y={y} k={m.pop(ro)} s={1.35} t={m.t} name="Italy" /></g>} />
          <On at={[9.6, 44.9]} draw={(x0, y0) => <On at={[11.0, 43.95]} draw={(x1, y1) => <FlowArrow from={[x0, y0]} to={[x1, y1]} k={m.lerp([no, wa], [0, 1])} width={60} color="#e8453c" hit={wa} out={to + 10} />} />} />
          <MapLabel at={[9.9, 46.2]} text="KINGDOM OF ITALY" size={54} k={m.pop(no - 2)} hit={to} />
          <MapPin at={ROME} k={1} r={28} hit={rm} />
          <MapLabel at={[12.5, 41.6]} text="ROME" size={56} k={1} hit={rm} />
        </Map>
      </View>
    </Stage>
  );
};
export default North;
