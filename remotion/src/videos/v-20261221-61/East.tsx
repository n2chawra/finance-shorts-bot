// East: "बस पूरब का एक पतला किनारा, असम और मिज़ोरम की तरफ़।" The camera eases out to the whole state as Tripura's inland edge
// glows green on "पूरब"; on "पतला" the glow thins to a sharp line; on "किनारा" a door opens in that edge and the truck from
// Agartala drives across the state and through it; Assam paints in to the north-east and Mizoram to the east, each on its
// name with its tag, as the camera eases out over them, then pans south along the green edge as it pulses.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { StateTag } from "../../flat/india";
import { MapPin } from "../../flat/map";
import { AGARTALA, At, BDC, Door, EAST_GATE, EASTV, Edge, GREEN, MapBeat, SOUTHV, TRI, Truck, lit, type Cam } from "./props";

const LEFT: Cam = { c: [91.3, 23.86], ppd: 760 };
const STATE: Cam = { c: [91.72, 23.9], ppd: 560 };

const East: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pu = m.at("purab", 2), pt = m.at("patla", 14), ki = m.at("kinara", 24), as = m.at("assam", 44), mz = m.at("mizoram", 60);
  const go = m.lerp([ki - 4, as + 6], [0, 1]);
  const through = m.lerp([as + 6, mz + 10], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, LEFT], ["purab", STATE, 34], ["assam", EASTV, 34], [mz + 22, SOUTHV, 40]]}
      states={() => ({
        Tripura: lit("Tripura", { fill: TRI, lift: 0.3 }),
        Assam: lit("Assam", { paint: m.lerp([as - 2, as + 16], [0, 1]), from: [92.6, 24.6], lift: 0.4 * m.pulse(as + 10, 12), trace: m.lerp([as, as + 24], [0, 1]) }),
        Mizoram: lit("Mizoram", { paint: m.lerp([mz - 2, mz + 16], [0, 1]), from: [92.4, 23.8], lift: 0.4 * m.pulse(mz + 10, 12), trace: m.lerp([mz, mz + 24], [0, 1]) }),
      })}>
      {() => (
        <g>
          <Edge part="bd" k={1} color={BDC} width={10} glow={0.25} />
          <Edge part="inland" k={m.lerp([pu - 2, pu + 22], [0, 1])} color={GREEN} width={16 + 14 * (1 - m.lerp([pt, pt + 12], [0, 1])) + 10 * m.pulse(ki + 2, 10) + 10 * m.pulse(mz + 40, 14)} glow={1 + m.pulse(mz + 40, 14)} />
          <MapPin at={AGARTALA} k={1} color="#e8453c" r={22} />
          <At at={EAST_GATE}>{(x, y) => <Door x={x} y={y + 30} s={1.1} k={m.pop(ki - 4)} open={m.lerp([ki, ki + 14], [0, 1]) - 0.6 * m.lerp([mz + 12, mz + 26], [0, 1])} hit={ki + 6} />}</At>
          <At at={AGARTALA}>{(x0, y0) => (
            <At at={EAST_GATE}>{(x1, y1) => {
              // from where Length left it (beside Agartala, facing east), across the state, then on through the door
              const sx = x0 + 140, sy = y0 + 150, gx = x1 - 10, gy = y1 + 30;
              const tx = sx + (gx - sx) * go + 180 * through, ty = sy + (gy - sy) * go - 40 * through;
              return <Truck x={tx} y={ty} s={1.4} k={1 - m.lerp([mz + 4, mz + 18], [0, 1])} face={1} roll={go * 600 + through * 180} />;
            }}</At>
          )}</At>
          <StateTag state="Assam" text="असम" at={[92.75, 24.75]} k={m.pop(as + 4)} size={62} />
          <StateTag state="Mizoram" text="मिज़ोरम" at={[92.85, 23.55]} k={m.pop(mz + 4)} size={62} />
        </g>
      )}
    </MapBeat>
  );
};
export default East;
