// Delhi: "दिल्ली-एनसीआर में, एचसीएल वाली रोशनी नादर मल्होत्रा, {fact4}।" The camera sweeps north up the map and lands on
// Delhi as it paints on "दिल्ली-एनसीआर", the HCL board drops on "एचसीएल", Roshni Nadar Malhotra rises with her figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Ring } from "../../flat/life";
import { At, Board, C, CITY, Crown, MapBeat, Person, Skyline, lit, paintOn, paramsOf } from "./props";

const Delhi: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const de = m.at("delhi", 4), hc = m.at("hcl", 30), ro = m.at("roshni", 46), na = m.at("nadar", 54), ma = m.at("malhotra", 62);
  return (
    <MapBeat p={p} keys={[[0, C.delhi], ["roshni", C.delhiClose, 32]]}
      states={() => ({ Gujarat: lit("Gujarat"), Maharashtra: lit("Maharashtra"), Karnataka: lit("Karnataka"), "NCT of Delhi": paintOn(m, "NCT of Delhi", de), Delhi: paintOn(m, "Delhi", de) })}>
      {() => (
        <g>
          <At at={CITY.Ahmedabad!}>{(x, y) => <g><Person photo="adani" x={x} y={y} s={150} k={1} t={m.t} /><Crown x={x} y={y - 150} s={80} k={1} t={m.t} /></g>}</At>
          <At at={CITY.Mumbai!}>{(x, y) => <Person photo="ambani" x={x} y={y} s={120} k={1} t={m.t} />}</At>
          <At at={CITY.Bengaluru!}>{(x, y) => <Person photo="premji" x={x} y={y} s={120} k={1} t={m.t} />}</At>
          <At at={CITY.Delhi!}>{(x, y) => (
            <g>
              <Ring x={x} y={y} r={78} k={m.lerp([de + 4, de + 16], [0, 1])} hit={hc} out={ro - 2} />
              <g opacity={1 - m.lerp([ro + 2, ro + 12], [0, 0.55])}><Skyline x={x + 120} y={y + 30} at={hc - 8} t={m.t} w={240} tint="#4f6fa8" seed={5} /></g>
              <Board x={x} y={y} name={labels.hcl ?? ""} k={m.pop(hc - 2, 8)} hit={hc + 6} out={ro + 4} dx={250} dy={-320} size={52} tone="#e9f2ff" />
              <Person photo="roshni-nadar" head x={x} y={y} s={360} k={m.pop(ro - 6, 10)} hit={ro + 6} t={m.t} dx={-20} />
              <Board x={x} y={y} name={labels.roshni ?? ""} fig={fig.roshni} k={m.pop(na - 2, 9)} figK={m.lerp([ma + 24, ma + 30], [0, 1])} hit={ma + 8} dx={0} dy={60} size={46}
                rollAt={ma + 24} rollDur={54} coins swingAt={na + 4} t={m.t} />
            </g>
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Delhi;
