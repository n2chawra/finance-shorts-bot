// Money (the turn): "तो घर आया पैसा? पूरे {fact3}! यानी पहले का {growth_ratio}!" The camera swings down the arc to Keralam and
// the covered stack rattles on "तो", the cloth flies off and the towering stack springs up on "पैसा?", its board slams on with
// the figure rolling while notes rain onto it on "पूरे", and the old small stack slides in beside it with a gold ratio badge
// stamped between them on "पहले".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { At, Board, C, CITY, MapBeat, MoneyStack, NoteStream, UaeFlag, lit, paramsOf } from "./props";

const Money: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const to = m.at("to", 2), ps = m.at("paisa2", 14), pr = m.at("poore", 30), ph = m.at("pehle", 120);
  const off = m.lerp([ps - 2, ps + 16], [1, 0]);
  const up = m.pop(ps, 9, 140);
  const hNew = 260 + 220 * up;
  // the old stack is the new one's height over the ratio the code computed (only reads the figure string it made)
  const r = parseFloat((fig.ratio ?? "").replace(/[^0-9.]/g, ""));
  const hOld = Number.isFinite(r) && r > 0 ? 480 / r : 190;
  const cmp = m.lerp([ph + 8, ph + 24], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, C.kerMed], ["paisa2", { c: [76.3, 11.4], ppd: 96 }], ["poore", { c: [76.6, 12.0], ppd: 100 }], ["pehle", C.kerMed]]}
      states={() => ({ Kerala: { fill: "#2fb57a", lift: 0.2 + 0.3 * m.pulse(ps + 6, 14) } })}>
      {() => (
        <At at={CITY.Keralam!}>{(x, y) => (
          <g>
            <NoteStream a={[x - 700, y - 700]} b={[x + 60, y - 420]} from={pr} t={m.t} dur={70} n={16} bend={-160} s={1.5} />
            <MoneyStack x={x + 60} y={y + 60} h={hNew} w={200} k={1} hit={m.t < ps ? to + 2 : ps + 4} cover={off} t={m.t} />
            <MoneyStack x={x - 260 + 120 * (1 - m.lerp([ph - 4, ph + 10], [0, 1]))} y={y + 60} h={hOld} w={150} k={m.lerp([ph - 6, ph], [0, 1])} hit={ph + 4} t={m.t} />
            {cmp > 0 ? (
              <g data-probe="skip" opacity={Math.min(1, cmp * 2)}>
                <line x1={x - 220} y1={y + 60 - hOld} x2={x - 220 + 420 * cmp} y2={y + 60 - hOld} stroke="#ffffff" strokeWidth={9} strokeDasharray="22 12" />
                <line x1={x + 190} y1={y + 60 - hOld} x2={x + 190} y2={y + 60 - hOld - (480 - hOld) * cmp} stroke="#ffe27a" strokeWidth={16} strokeLinecap="round" />
                <path d={`M${x + 170} ${y + 80 - 480 * cmp - hOld * (1 - cmp)} l20 -30 l20 30 Z`} fill="#ffe27a" stroke={INK} strokeWidth={3} />
              </g>
            ) : null}
            <UaeFlag x={x + 60 + 63} y={y + 60 - hNew - 27 - 120} w={110} k={m.pop(ps + 10, 9)} hit={pr + 4} t={m.t} />
            <Board x={x + 60} y={y + 60} name={labels.money ?? ""} fig={fig.money} k={m.pop(pr - 2, 9)} hit={pr + 6} dx={0} dy={60} size={48} rollAt={pr + 6} rollDur={50} coins swingAt={pr} t={m.t} />
            <Stamp x={x - 100} y={y - 360} text={fig.ratio ?? ""} size={72} color="#b8860b" bg="#fff3b0" k={m.pop(ph + 4, 6)} />
          </g>
        )}</At>
      )}
    </MapBeat>
  );
};
export default Money;
