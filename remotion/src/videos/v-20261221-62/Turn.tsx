// Turn: "तो आखिर, आज का राजस्थान कितनी रियासतों को मिलाकर बना?" Today's Rajasthan, one colour, its great crown in the middle.
// On "तो" the crown rises and hovers; on "आज" the state's outline traces bright; on "कितनी" a blank counter board with a
// question mark drops in and the old kingdoms' lines come back as white dashed ghosts, drawing in from the middle; on
// "मिलाकर" the ghost lines pulse and the crown rocks, asking.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, Board, Crown, HEART, KCOL, MapBeat, Patchwork, RAJ, RIYASAT, mix, raj } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t0 = m.at("to", 9), aj = m.at("aaj", 23), ki = m.at("kitni", 51), mi = m.at("milakar", 78);
  const hover = m.lerp([t0, t0 + 18], [0, 1]);
  const lf = 0.25;
  return (
    <MapBeat p={p} approx={(m) => m.lerp([m.at("kitni", 40), m.at("kitni", 40) + 8], [0, 1])} keys={[[0, { c: [74.0, 26.3], ppd: 136 }], ["kitni", { c: [74.0, 26.5], ppd: 118 }, 26]]}
      states={() => ({ Rajasthan: raj({ lift: lf, trace: m.lerp([aj, aj + 24], [0, 1]) }) })}
      over={() => <Board x={540} y={350} label="कितनी रियासतें?" value="?" k={m.pop(ki)} hit={mi + 4} w={600} />}>
      {() => (
        <g>
          <Patchwork dy={-lf * 16} fx={(i) => {
            const r = RIYASAT[i]!.at, c = ki + 4 + Math.hypot(r[0] - HEART[0], r[1] - HEART[1]) * 4;
            return { fill: mix(RAJ, KCOL[i]!, 0.45 * m.pulse(mi + 4 + (i % 7) * 3, 8)), ghost: m.lerp([c, c + 10], [0, 0.9]) * (1 + 0.3 * m.pulse(mi + 6, 10)) };
          }} />
          <At at={HEART}>{(x, y) => (
            <Crown x={x} y={y - lf * 16 - hover * 26 + m.wave(36, 6) * hover} s={4} k={1} hit={mi + 2} tilt={8 * Math.sin((m.t - mi) / 4) * m.lerp([mi, mi + 6], [0, 1]) * (1 - m.lerp([mi + 20, mi + 34], [0, 1]))}
              glow={0.5 + 0.5 * m.pulse(aj + 10, 12)} />
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Turn;
