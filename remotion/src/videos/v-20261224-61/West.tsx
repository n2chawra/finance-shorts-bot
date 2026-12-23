// West: "दिल्ली का वैट {fact7}, गुजरात का बस {fact8}। और कोलकाता? उसका खेल सबसे अलग है।" Delhi's '?' board flips and Delhi paints on
// "दिल्ली", its board rolls up its VAT rate with a gauge bar on "वैट", the camera rides south-west as Gujarat paints and its
// shorter bar fills on "गुजरात", and the camera pulls wide to Kolkata's pump, the only '?' left, a padlock on it, on "कोलकाता".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, CITY, MapBeat, Station, before, paintOn, paramsOf, pctOf } from "./props";

const West: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const de = m.at("delhi", 2), va = m.at("vat", 12), gu = m.at("gujarat", 34), ko = m.at("kolkata", 60), kh = m.at("khel", 72), bs = m.at("bas", 44), au = m.at("aur", 54), al = m.at("alag", 82);
  const sc = 1 - 0.22 * m.lerp([au - 6, au + 40], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, { c: [77.6, 27.2], ppd: 84 }], ["vat", { c: [77.2, 26.9], ppd: 84 }], ["gujarat", { c: [74.0, 24.6], ppd: 66 }, 54], [au - 6, { c: [80.8, 24.4], ppd: 43 }, 60], ["alag", { c: [81.8, 24.2], ppd: 43 }, 40]]}
      states={() => ({ ...before(2), Delhi: paintOn(m, "Delhi", de), Gujarat: paintOn(m, "Gujarat", gu, CITY.Ahmedabad), "West Bengal": { fill: "#e07a3a", trace: m.lerp([al, al + 18], [0, 1]), traceColor: "#ff6f91", lift: 0.3 * m.pulse(al + 6, 14) } })}>
      {() => (
        <g>
          <At at={CITY.Delhi!}>{(x, y) => <Station x={x + 20 + 90 * (1 - sc) / 0.22} y={y + 230} t={m.t} at={va} name={labels.delhi ?? ""} fig={fig.delhi} pct={pctOf(fig.delhi)} s={0.8 * sc} dx={-20} size={46} />}</At>
          <At at={CITY.Ahmedabad!}>{(x, y) => <Station x={x + 40} y={y + 220} t={m.t} at={gu} name={labels.gujarat ?? ""} fig={fig.gujarat} pct={pctOf(fig.gujarat)} s={0.8 * sc} dx={40} k={m.pop(gu - 8, 8)} hit={bs} />}</At>
          <At at={CITY.Kolkata!}>{(x, y) => <Station x={x - 50} y={y + 160} t={m.t} at={1e6} name={labels.kolkata ?? ""} q={labels.q} s={0.72} dx={-70} gauge={false} lock={m.pop(ko + 6, 9)} hit={kh} />}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default West;
