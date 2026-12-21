// Loop: "आपका स्टेट कितनी रियासतों से बना? क्योंकि," Today's coloured India; every state pulses once on "आपका"; from "स्टेट"
// one long eased dive into Rajasthan; on "कितनी" the other states fade back to paper and the crowns drop back onto
// Rajasthan's capitals; on "क्योंकि" the frame settles on the hook's first view, into frame 0.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { INDIA_STATES, stateColours, type StateFx } from "../../flat/india";
import { At, C, CROWN_S, Crown, MapBeat, RIYASAT, raj } from "./props";

const UTS = ["Andaman and Nicobar", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"];
const PAL = ["#e8a23c", "#3d8bd9", "#2fb5a5", "#e86a9a", "#9b6ad9", "#5fbf5a", "#f0c03c", "#e8653c"];
const COL = stateColours(PAL, INDIA_STATES.filter((n) => !UTS.includes(n)));

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aapka", 9), st = m.at("state", 32), ki = m.at("kitni2", 44), ky = m.at("kyunki", 92);
  const fade = m.lerp([ki + 8, ki + 40], [0, 1]);
  const states = (): Record<string, StateFx> => {
    const out: Record<string, StateFx> = {};
    INDIA_STATES.forEach((n, i) => {
      if (n !== "Rajasthan" && fade >= 1) return;
      out[n] = n === "Rajasthan" ? raj({ lift: 0.3 + 0.3 * m.pulse(ky + 6, 12) })
        : UTS.includes(n) ? { fill: "#cfd8e6", draw: 1 - fade } : { fill: COL[n] ?? "#3d8bd9", draw: 1 - fade, lift: 0.4 * m.pulse(ap + 4 + (i % 10), 10) * (1 - fade) };
    });
    return out;
  };
  return (
    <MapBeat p={p} keys={[[0, { c: [79.5, 23.5], ppd: 52 }], ["state", C.raj, 70]]} states={states}>
      {() => (
        <g>
          {RIYASAT.map((rs, i) => (
            <At key={rs.n} at={rs.at}>{(x, y) => <Crown x={x} y={y - 0.3 * 16} s={CROWN_S[i]! * 1.25} k={m.pop(ki + (i % 9) * 2)} drop={80} seed={i} hit={ky + (i % 10)} />}</At>
          ))}
        </g>
      )}
    </MapBeat>
  );
};
export default Loop;
