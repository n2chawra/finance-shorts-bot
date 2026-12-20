// Payoff: "त्रिपुरा की सीमा का {fact2}, बांग्लादेश से लगता है। और भारत से, बस ये छोटा सा टुकड़ा!" On "सीमा" the camera eases out to
// the whole state and a thick white dashed ring draws round its whole boundary; on "बांग्लादेश" the north, west and south dashes
// fill red one after another round the state and the share (params.fig) lands on a badge in its middle; on "भारत" the state
// dims and the camera eases to the eastern edge, where the few dashes left glow green; "छोटा" lifts that green stretch,
// "टुकड़ा" drops a "भारत" tag on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ShareBadge } from "../../flat/studied";
import { At, DOORV, EAST_GATE, Edge, GREEN, MapBeat, Pill, TRI, WHOLE, lit, paramsOf, type Cam } from "./props";

const EDGEV: Cam = { c: [92.05, 24.05], ppd: 720 };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig } = paramsOf(p);
  const se = m.at("seema2", 6), bd = m.at("bangladesh2", 34), bh = m.at("bharat2", 66), ch = m.at("chhota", 84), tu = m.at("tukda", 96);
  const dim = m.lerp([bh, bh + 14], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, DOORV], ["seema2", WHOLE, 36], ["bharat2", EDGEV, 34]]}
      states={() => ({ Tripura: lit("Tripura", { fill: TRI, lift: 0.3 + 0.3 * m.pulse(bd + 10, 14), k: 1 - 0.45 * dim }) })}>
      {() => (
        <g>
          <Edge part="bd" k={m.lerp([se - 2, se + 26], [0, 1])} color="#ffffff" width={20} dash={26} glow={0} />
          <Edge part="inland" k={m.lerp([se - 2, se + 26], [0, 1])} color="#ffffff" width={20} dash={26} glow={0} />
          <Edge part="bd" k={m.lerp([bd - 2, bd + 30], [0, 1])} color="#e8453c" width={26 + 8 * m.pulse(bd + 32, 10)} dash={26} glow={0.8} />
          <Edge part="inland" k={m.lerp([bh - 2, bh + 14], [0, 1])} color={GREEN} width={28 + 14 * m.pulse(ch + 4, 12)} dash={26} glow={1.2 + m.pulse(ch + 4, 12)} />
          <At at={[91.62, 23.75]}>{(ax, ay) => (
            <ShareBadge at={[ax, ay]} to={[ax, ay - 260]} text={fig.bd ?? ""} label="बांग्लादेश" start={bd + 6} size={170} line="#e8453c" out={bh + 4} />
          )}</At>
          <At at={EAST_GATE}>{(x, y) => <Pill x={x - 20} y={y - 60} text="भारत" k={m.pop(tu)} hit={tu + 8} bg={GREEN} fg="#ffffff" fs={80} stem={80} />}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Payoff;
