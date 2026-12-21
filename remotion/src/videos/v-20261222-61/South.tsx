// South: "पारले, {fact7}। बेंगलुरु में, जंग में अटके चंदन से, मैसूर सैंडल सोप, {fact5}।" The biscuit packet on Mumbai gets
// its board on "पारले,", the camera flies south as Karnataka paints on "बेंगलुरु", off the coast a cargo ship turns back under
// an 'export band' sign on "जंग", the stuck sandalwood logs roll inland into a soap shed on "चंदन", and a sandal soap bar
// pops out, bubbling, with its board on "सोप,".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, BiscuitPacket, Board, C, CITY, CargoShip, Logs, MapBeat, Shed, SoapBar, lit, paintOn, paramsOf } from "./props";
import { Sign } from "../../flat/life";

const South: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const pa = m.at("parle2", 2), bl = m.at("bengaluru", 40), jg = m.at("jung", 80), ch = m.at("chandan", 92), so = m.at("soap", 120);
  const turn = m.lerp([jg + 6, jg + 26], [0, 1]);
  const sail = m.lerp([jg - 8, jg + 8], [0, 1]) * 90 - m.lerp([jg + 20, jg + 70], [0, 1]) * 170;
  return (
    <MapBeat p={p} keys={[[0, { c: [74.2, 17.6], ppd: 88 }], ["bengaluru", { c: [76.2, 13.6], ppd: 84 }, 52], ["soap", { c: [77.2, 13.2], ppd: 98 }, 34]]}
      states={() => ({ Maharashtra: lit("Maharashtra"), Gujarat: lit("Gujarat"), Rajasthan: lit("Rajasthan"), Jharkhand: lit("Jharkhand"), Karnataka: paintOn(m, "Karnataka", bl, CITY.Bengaluru) })}>
      {() => (
        <g>
          <At at={CITY.Mumbai!}>{(x, y) => (
            <g>
              <BiscuitPacket x={x + 30} y={y} s={1.15} k={1} hit={pa + 2} t={m.t} />
              <Board x={x} y={y} name={labels.parle ?? ""} fig={fig.parle} k={m.pop(pa, 9)} hit={pa + 8} dx={220} dy={60} rollAt={pa + 12} rollDur={36} swingAt={pa + 2} t={m.t} />
            </g>
          )}</At>
          <At at={CITY.Bengaluru!}>{(x, y) => (
            <g>
              <CargoShip x={x - 470 + sail} y={y + 60} s={1.05} k={m.lerp([jg - 8, jg], [0, 1])} hit={jg + 4} t={m.t} face={(turn < 0.5 ? 1 : -1) * Math.max(0.08, Math.abs(Math.cos(Math.PI * turn)))} />
              <Sign x={x - 430} y={y + 270} text={labels.ban ?? ""} h={110} pole={60} color="#ffd9d4" k={m.pop(jg + 2, 8)} hit={jg + 8} out={ch + 10} />
              <Logs x={x - 380} y={y + 10} tx={x + 200} ty={y - 40} roll={m.lerp([ch, ch + 26], [0, 1])} k={m.lerp([jg + 4, jg + 10], [0, 1])} />
              <Shed x={x + 220} y={y + 40} s={0.9} k={m.pop(ch - 2, 8)} hit={so} t={m.t} />
              <SoapBar x={x + 220} y={y - 120 - 40 * m.lerp([so - 6, so + 4], [0, 1])} s={1.3} k={m.lerp([so - 8, so], [0, 1])} hit={so + 4} t={m.t} />
              <Board x={x + 220} y={y - 160} name={labels.soap ?? ""} fig={fig.soap} k={m.pop(so + 2, 9)} hit={so + 10} dx={0} dy={-360} size={44} tone="#f3e3c0" rollAt={so + 12} rollDur={34} swingAt={so + 4} t={m.t} />
            </g>
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default South;
