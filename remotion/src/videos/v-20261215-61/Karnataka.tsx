// Karnataka: "कर्नाटक के अज़ीम प्रेमजी, {fact5}।" The camera glides south; Karnataka paints in from Bengaluru on
// "कर्नाटक", Premji's photo rises on "अज़ीम" and his board with his figure drops on "प्रेमजी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, Board, C, CITY, Crown, MapBeat, Person, lit, paintOn, paramsOf } from "./props";

const Karnataka: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const ka = m.at("karnataka", 4), pr = m.at("premji", 46), az = m.at("azim", 38);
  return (
    <MapBeat p={p} keys={[[0, C.south], ["azim", C.blr]]}
      states={() => ({ Gujarat: lit("Gujarat"), Maharashtra: { ...lit("Maharashtra"), k: 0.6 }, Karnataka: paintOn(m, "Karnataka", ka, CITY.Bengaluru) })}>
      {() => (
        <g>
          <At at={CITY.Ahmedabad!}>{(x, y) => <g><Person photo="adani" x={x} y={y} s={150} k={1} t={m.t} /><Crown x={x} y={y - 150} s={80} k={1} t={m.t} /></g>}</At>
          <At at={CITY.Mumbai!}>{(x, y) => <Person photo="ambani" x={x} y={y} s={140} k={1} t={m.t} dx={-10} />}</At>
          <At at={CITY.Bengaluru!}>{(x, y) => (
            <g>
              <Person photo="premji" x={x} y={y} s={380} k={m.pop(az - 4, 10)} hit={az + 6} t={m.t} dx={-30} />
              <Board x={x} y={y} name={labels.premji ?? ""} fig={fig.premji} k={m.pop(pr - 2, 9)} figK={m.lerp([pr + 28, pr + 34], [0, 1])} hit={pr + 10} dx={10} dy={60}
                rollAt={pr + 28} rollDur={64} coins swingAt={pr + 4} t={m.t} />
            </g>
          )}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Karnataka;
