// Loop: "आप इसे क्या कहेंगे, टापू या दरवाज़ा? क्योंकि नक्शे पर," From the whole road the camera eases back in to Tripura on
// "आप"; on "टापू" the sea rolls back in from the bay over Bangladesh, rings rippling round the state; the green door on the
// eastern edge swings on "दरवाज़ा"; on "नक्शे" the door folds away and the camera settles on the hook's framing with Tripura
// lifted in its sea, into frame 0.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, BDC, C, Door, EAST_GATE, Edge, GREEN, MapBeat, ROUTEV, Rings, TRI, WHOLE, lit } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const aa = m.at("aap", 2), ta = m.at("tapu2", 24), dw = m.at("darwaza2", 40), na = m.at("nakshe", 60);
  const settle = m.lerp([na, na + 20], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, ROUTEV], ["aap", WHOLE, 40], ["nakshe", C.hook, 26]]} sea={() => m.lerp([ta - 4, ta + 30], [0, 1])}
      states={() => ({ Tripura: lit("Tripura", { fill: TRI, lift: 0.45 + 0.3 * m.pulse(ta + 10, 12) }) })}>
      {() => (
        <g>
          <Rings m={m} from={0} k={0.85 * m.lerp([ta + 4, ta + 20], [0, 1])} n={4} color="#dff4ff" />
          <Edge part="bd" k={1} color={BDC} width={12} glow={0.4} />
          <Edge part="inland" k={1 - settle} color={GREEN} width={16 + 8 * m.pulse(dw + 4, 10)} />
          <At at={EAST_GATE}>{(x, y) => <Door x={x} y={y + 30} s={1} k={m.pop(aa) * (1 - settle)} open={0.5 + 0.5 * Math.sin(Math.max(0, m.t - dw) / 7)} hit={dw + 4} />}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Loop;
