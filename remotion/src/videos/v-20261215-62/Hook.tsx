// Hook: "लोंगवा में खाना म्यांमार में, नींद भारत में?" Frame 0: Nagaland painted beside Myanmar, Longwa's pin on the
// border. Nagaland traces, the pin drops and the camera pushes in on "लोंगवा"; the pot drops on the Myanmar side on
// "खाना" and Myanmar's flag waves up inside Myanmar and on a pole by the pot on "म्यांमार"; the bed drops on the India
// side on "नींद", the border between them flashes, India's flag rises by the bed and a moon bobs over it on "भारत".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { C, Longwa, MapBeat, paramsOf, type Cam } from "./props";

const CLOSER: Cam = { c: [95.05, 26.58], ppd: 345 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const lo = m.at("longwa", 4), na = lo, kh = m.at("khana", 26), my = m.at("myanmar", 36), ne = m.at("neend", 50), bh = ne + 11;
  return (
    <MapBeat p={p} keys={[[0, C.hook0], ["longwa", C.longwa], [ne, CLOSER, 40]]}
      flagK={() => 0.45 + 0.5 * m.lerp([my, my + 12], [0, 1])}
      glow={() => m.pulse(ne + 6, 14)}
      states={() => ({ Nagaland: { fill: "#2fb5a5", lift: 0.2 + 0.35 * m.pulse(na + 8, 14), trace: m.lerp([na, na + 22], [0, 1]) } })}>
      {() => <Longwa m={m} name={labels.longwa ?? ""} pinK={Math.max(0.6, m.pop(lo - 2, 8))} hit={lo + 4} s={1.35}
        potK={1} potHit={kh + 4} bedK={1} bedHit={ne + 4}
        myFlag={m.pop(my - 2, 10)} inFlag={m.pop(bh - 2, 10)} sleep={m.pop(bh + 6, 10)} />}
    </MapBeat>
  );
};
export default Hook;
