// Hook: "केरलम से उतने ही लोग गए, पर लौटा पैसा, कितना ज़्यादा?" Frame 0: Keralam lit big on India's official map with a small
// money stack and a towering one shaking under a '?' cloth, travellers already walking up a bright arc toward the Gulf.
// Keralam traces and a ring lands round it on "केरलम", a queue on the coast hops onto the arc on "लोग", notes fly back
// down the arc onto the small stack on "पैसा,", and the covered stack springs up taller, overshooting, on "ज़्यादा?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { Ring } from "../../flat/life";
import { At, C, CITY, Crowd, FlightArc, MapBeat, MoneyStack, NoteStream, Travellers, paramsOf } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const kr = m.at("keralam", 2), lg = m.at("log", 14), ps = m.at("paisa", 30), zy = m.at("zyada", 50);
  const up = m.pop(zy, 9, 150);
  const small = m.pop(ps + 12, 10, 160);
  return (
    <MapBeat p={p} keys={[[0, C.kerClose], ["paisa", { c: [76.2, 11.2], ppd: 112 }], ["zyada", C.kerMed]]}
      states={() => ({ Kerala: { fill: "#2fb57a", lift: 0.3 + 0.35 * m.pulse(kr + 8, 14), trace: m.lerp([kr, kr + 22], [0, 1]) } })}>
      {() => (
        <At at={CITY.Keralam!}>{(x, y) => {
          const a: [number, number] = [x - 60, y - 160], b: [number, number] = [x - 900, y - 700];
          const eq = m.pop(lg + 8, 9, 160);
          return (
            <g>
              <Ring x={x - 20} y={y + 40} r={150} ry={250} k={m.lerp([kr, kr + 14], [0, 1])} color="#ffe27a" hit={kr + 14} out={ps} />
              <FlightArc a={a} b={b} k={1} bend={-200} />
              <Travellers a={a} b={b} from={-60} t={m.t} n={4} speed={80} bend={-200} s={1.9} />
              {m.t >= lg ? <Travellers a={a} b={b} from={lg} t={m.t} n={4} speed={80} bend={-200} s={1.9} /> : null}
              <Crowd x={x - 330} y={y + 330} n={4} from={-30} t={m.t} s={1.4} gap={40} />
              <Crowd x={x + 10} y={y + 330} n={4} from={lg} t={m.t} s={1.4} gap={40} seed={1} />
              {eq > 0 ? (
                <g data-probe="skip" transform={`translate(${x - 160} ${y + 250}) scale(${1.4 * eq})`}>
                  <rect x={-24} y={-20} width={48} height={13} rx={5} fill="#ffffff" stroke={INK} strokeWidth={4} />
                  <rect x={-24} y={6} width={48} height={13} rx={5} fill="#ffffff" stroke={INK} strokeWidth={4} />
                </g>
              ) : null}
              <NoteStream a={b} b={[x - 170, y - 180]} from={ps} t={m.t} dur={50} n={12} bend={-200} s={1.6} />
              <MoneyStack x={x - 170} y={y + 70} h={130 + 50 * small} w={200} k={1} hit={ps + 12} t={m.t} />
              <MoneyStack x={x + 150} y={y + 90} h={620 + 120 * up} w={280} k={1} hit={zy + 2} cover={1} t={m.t} label={labels.q ?? "?"} />
              <Ring x={x + 140} y={y + 70 - 360 - 220 * up} r={150} ry={60} k={m.lerp([zy + 6, zy + 16], [0, 1])} color="#ffffff" hit={zy + 16} />
            </g>
          );
        }}</At>
      )}
    </MapBeat>
  );
};
export default Hook;
