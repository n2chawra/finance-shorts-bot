// Ahmedabad (the answer): "नंबर वन अब गुजरात में! अहमदाबाद के गौतम अडानी, {fact1}, अंबानी से आगे निकले।" The camera flies
// north-west from Maharashtra as Gujarat paints in on "गुजरात", Ahmedabad's pin rings on "अहमदाबाद", Adani's photo rises on
// "गौतम" with his figure on "अडानी", Ambani's board slides in beside it on "अंबानी", Adani grows on "आगे" and the crown
// drops onto his head on "निकल".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { At, Board, C, CITY, Crown, MapBeat, Person, lit, paintOn, paramsOf } from "./props";

const Ahmedabad: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const sh = m.at("shahar", 10), ah = m.at("ahmedabad", 16), ga = m.at("gautam", 18), ad = m.at("adani", 26), am = m.at("ambani3", 60), ag = m.at("aage", 70), on = m.at("one", 100);
  const up = m.lerp([ag, ag + 12], [0, 1]);
  const drop = m.lerp([on - 10, on], [0, 1]);
  const grow = 420 + 60 * m.lerp([ag, ag + 14], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, C.mahaWide], [sh - 14, C.amd, 54], ["adani", { c: [72.8, 23.0], ppd: 132 }, 90], ["ambani3", C.amdMed, 34]]}
      states={() => ({ Maharashtra: lit("Maharashtra"), Gujarat: { ...paintOn(m, "Gujarat", sh, CITY.Ahmedabad), lift: 0.2 + 0.4 * m.pulse(on + 6, 12) + 0.4 * m.pulse(sh + 8, 14) } })}>
      {() => (
        <g>
          <At at={CITY.Ahmedabad!}>{(x, y) => (
            <g>
              <Alive x={x} y={y} k={m.pop(ah - 4, 8)} hit={ah + 4} ring="#ffffff" ringR={60}>
                <circle cx={x} cy={y} r={20} fill="#ffcd3a" stroke="#1d2433" strokeWidth={5} />
              </Alive>
              <Person photo="adani" x={x} y={y} s={grow} k={m.pop(ga - 4, 10)} hit={m.t < on - 4 ? ad + 2 : on + 2} t={m.t} dx={-80} idle={1.2} />
              <Board x={x} y={y} name={labels.adani ?? ""} fig={fig.adani} k={m.pop(ad - 2, 9)} figK={m.lerp([ad + 17, ad + 23], [0, 1])} hit={ad + 10} dx={-80} dy={70 - up * 40}
                rollAt={ad + 17} rollDur={66} coins swingAt={ad + 4} t={m.t} />
              {(() => {
                // the crown left Ambani in the hook and hangs over Gujarat; it glides over Ahmedabad on "गुजरात", circles
                // above it while Adani is named, and drops onto his head on "निकल"
                const g = m.lerp([sh - 6, sh + 30], [0, 1]);
                const hx = 230 + (x - 80 - 230) * g + Math.cos(m.t / 10) * 60 * g * (1 - drop);
                const hy = 430 + (y - grow - 230 - 430) * g + Math.sin(m.t / 10) * 18 * g * (1 - drop) + m.wave(26, 8) * (1 - g);
                const cx = hx + (x - 80 - hx) * drop, cy = hy + (y - grow - hy) * drop;
                return <Crown x={cx} y={cy} s={110 + 50 * g} rot={Math.sin(m.t / 10) * 12 * (1 - drop)} k={1} hit={m.t < on - 4 ? sh + 4 : on} t={m.t} />;
              })()}
            </g>
          )}</At>
          <At at={CITY.Mumbai!}>{(x, y) => (
            <g>
              <Person photo="ambani" x={x} y={y} s={m.lerp([am - 4, am + 10], [130, 190])} k={1} hit={am + 4} t={m.t} dx={-40} />
              <Board x={x} y={y} name={labels.ambani ?? ""} fig={fig.ambani} k={m.pop(am + 10, 9)} hit={am + 18} dx={250} dy={-250 + up * 50} size={44} tone="#e9e9ee" swingAt={am + 4} t={m.t} />
            </g>
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Ahmedabad;
