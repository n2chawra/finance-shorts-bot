// Pune: "पुणे के साइरस पूनावाला, {fact3}।" Ambani shrinks to a pin on Mumbai and a pin drops on Pune as the camera
// slides to it on "पुणे", Poonawalla's board rises on "साइरस" and his figure rolls on "पूनावाला"
// (no freely licensed photo could be fetched: his name board, big).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, FlowArrow } from "../../flat/life";
import { useAt } from "../../flat/map";
import { At, Board, C, CITY, Crown, MapBeat, Person, Skyline, lit, paramsOf } from "./props";

const Pune: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const mh = m.at("pune", 2), pu = m.at("pune", 24), cy = m.at("cyrus", 44), po = m.at("poona", 52);
  const shrink = m.lerp([mh, mh + 14], [190, 150]);
  return (
    <MapBeat p={p} keys={[[0, C.amdMed], ["pune", C.pune], ["poona", { c: C.pune.c, ppd: 136 }, 90]]}
      states={() => ({ Gujarat: lit("Gujarat"), Maharashtra: { ...lit("Maharashtra"), lift: 0.15 + 0.35 * m.pulse(mh + 6, 12), trace: m.lerp([mh, mh + 22], [0, 1]) } })}>
      {() => (
        <g>
          <Hop k={m.lerp([mh, mh + 16], [0, 1])} out={cy + 6} />
          <At at={CITY.Ahmedabad!}>{(x, y) => <g><Person photo="adani" x={x} y={y} s={150} k={1} t={m.t} /><Crown x={x} y={y - 150} s={80} k={1} t={m.t} /></g>}</At>
          <At at={CITY.Mumbai!}>{(x, y) => <Person photo="ambani" x={x} y={y} s={shrink} k={1} t={m.t} dx={-10} />}</At>
          <At at={CITY.Pune!}>{(x, y) => (
            <g>
              <Skyline x={x + 10} y={y + 10} at={mh + 6} t={m.t} w={250} />
              <Alive x={x} y={y} k={m.pop(pu - 2, 8)} hit={pu + 6} ring="#ffffff" ringR={50}>
                <circle cx={x} cy={y} r={20} fill="#ffcd3a" stroke="#1d2433" strokeWidth={5} />
              </Alive>
              <Board x={x} y={y} name={labels.cyrus ?? ""} fig={fig.cyrus} k={m.pop(cy - 4, 9)} figK={m.lerp([po + 28, po + 34], [0, 1])} hit={po + 4} dx={200} dy={-430} size={66}
                rollAt={po + 28} rollDur={60} coins swingAt={cy + 2} t={m.t} />
            </g>
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
/** Mumbai → Pune: the next stop, drawn on "पुणे" (screen points from the map). */
const Hop: React.FC<{ k: number; out: number }> = ({ k, out }) => {
  const at = useAt();
  const a = at(CITY.Mumbai!), b = at(CITY.Pune!);
  if (!a || !b || k <= 0) return null;
  return <FlowArrow from={[a[0] + 20, a[1] - 10]} to={[b[0] - 24, b[1] - 6]} k={k} width={22} color="#ffcd3a" out={out} />;
};
export default Pune;
