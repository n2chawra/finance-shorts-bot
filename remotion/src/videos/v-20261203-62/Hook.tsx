// Hook: "मुंबई की बुलेट ट्रेन पहले समुंदर के नीचे जाएगी।" Frame 0: Mumbai on the coast, Maharashtra painted, the bullet train at
// Mumbai's pin with its lights on. On "ट्रेन" it slides out; on "पहले" the route starts north; on "समुंदर" the camera
// pushes in on Thane Creek; on "नीचे" the train dips under a waterline drawn across the creek.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Txt, View, motion } from "../../flat/kit";
import { MapPin, useAt } from "../../flat/map";
import { Board, COL, Skyline, MH, MapWith, Route, SCALE, STN, lerpF, on } from "./props";

const Creek: React.FC<{ k: number; t: number; dip: number }> = ({ k, t, dip }) => {
  const xy = useAt()([72.97, 19.1]);
  if (!xy || k <= 0) return null;
  return (
    <g opacity={Math.min(1, k)}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${xy[0] - 160} ${xy[1] + i * 26 - 20} q 40 ${-14 + Math.sin(t / 6 + i) * 5} 80 0 t 80 0 t 80 0 t 80 0`} fill="none" stroke="#cfeeff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
      ))}
      {dip > 0 ? <g transform={`translate(${xy[0] + 20} ${xy[1] + 70 * dip})`} opacity={1 - 0.6 * dip}><rect x={-90} y={-14} width={180} height={28} rx={14} fill="#1d4f73" stroke={INK} strokeWidth={3} strokeDasharray="10 8" /></g> : null}
      <Txt x={Math.max(xy[0] - 230, 150)} y={xy[1] + 150} size={56} fill="#ffffff" weight={800} stroke={INK}>समुंदर</Txt>
    </g>
  );
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mu = m.at("mumbai", 0), tr = m.at("train", 12), ph = m.at("pehle", 26), sa = m.at("samundar", 36), ne = m.at("neeche", 48);
  const f = lerpF(on(73.05, 19.25, SCALE.coast * 4.5, 100), on(73.05, 19.15, SCALE.coast * 6, 60), m.lerp([sa - 4, sa + 18], [0, 1]));
  const k = m.lerp([ph, ne + 10], [0.02, 1 / 12]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={[]} cur={{ [MH]: { fill: COL[MH]!, lift: 0.3, trace: m.lerp([mu, mu + 22], [0, 1]) } }}>
          <Creek k={1} t={m.t} dip={m.lerp([ne, ne + 14], [0, 1])} />
          <Skyline k={1} t={m.t} />
          <Route k={k} ts={1.1} t={m.t} lights={0.5 + 0.5 * m.pulse(tr + 3, 10)} />
          <MapPin at={STN[0]!.at} k={m.pop(mu, 12)} r={30} />
          <Board i={0} k={m.pop(mu + 2, 12)} />
        </MapWith>
      </View>
    </Stage>
  );
};
export default Hook;
