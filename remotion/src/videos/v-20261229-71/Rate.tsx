// Rate: "तो ऐसी दो मशीनें, घंटे में {fact1} रोटियाँ उतार देती हैं,"  A plain cut back to the kitchen, wide: two roti lines
// run side by side, rotis pouring off both. "मशीनें": medium on the first line's control panel. "घंटे": the counter on its
// screen ticks up to the two machines' hourly figure (params.fig.rate). "उतार": close on the tubs: puffed rotis cascade
// off both belts into them and the heaps rise.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { COUNTER_AT, FlyRoti, LangarWorld, PanelCounter, RL, RotiLine, Tub, k01 } from "./langarset";
import { Kitchen, shot } from "./shots";

type Params = { fig?: { rate?: string } };
const Z2 = -2.6;

const Rate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 52 + f / 30;
  const lt = 90 + f / 30;
  const fig = (p.beat.params as Params).fig ?? {};
  const mash = m.at("मशीनें", 16);
  const ghante = Math.max(m.at("घंटे", 36), mash + 8);
  const utar = Math.max(m.at("उतार", 70), ghante + 16);
  const pose = shot(p, f, ["two", "panel", "tubs"]);
  const fill = 0.55 + 0.4 * k01(f, utar, Math.max(20, m.end - utar));
  // "उतार": a cascade of puffed rotis off each belt's end, one every 4 frames
  const drops = Array.from({ length: 12 }, (_, i) => utar - 4 + i * 4);
  return (
    <LangarWorld f={f} pose={pose} focus={f >= mash && f < utar ? COUNTER_AT : null}>
      <Kitchen t={t} lt={lt} rows={false} door={0} line={{ cut: 0, puff: 1, fill }}>
        <group position={[0, 0, Z2]}>
          <RotiLine t={lt + 0.5} seed={11} fill={fill} />
          {drops.map((d, i) => <FlyRoti key={i} a={[RL.outX[1] + 0.05, RL.outY + 0.03, (i % 3 - 1) * 0.3]} b={[RL.tub[0] + (i % 3 - 1) * 0.08, RL.dollyH + 0.45 * fill + 0.1, RL.tub[2] + (i % 2) * 0.06]} k={f >= d + 10 ? 0 : k01(f, d, 9)} h={0.05} puff={0.7} />)}
        </group>
        {drops.map((d, i) => <FlyRoti key={i} a={[RL.outX[1] + 0.05, RL.outY + 0.03, ((i + 1) % 3 - 1) * 0.3]} b={[RL.tub[0] + ((i + 1) % 3 - 1) * 0.08, RL.dollyH + 0.45 * fill + 0.1, RL.tub[2]]} k={f >= d + 12 ? 0 : k01(f, d + 2, 9)} h={0.05} puff={0.7} />)}
        <PanelCounter label="दो मशीनें · प्रति घंटा" value={countText(fig.rate ?? "", k01(f, ghante, 36))} f={f} hit={ghante + 36} />
        <Tub at={[6.0, 0, -1.3]} fill={0.95} seed={31} />
      </Kitchen>
    </LangarWorld>
  );
};
export default Rate;
