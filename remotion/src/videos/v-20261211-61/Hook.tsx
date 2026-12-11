// Hook: "यूपी को सबसे बड़ा हिस्सा मिलता है, पर नियम बदल गया।" Frame 0: India's official map at night, UP painted blue
// and lifted under a coin pile, Karnataka and Kerala lit amber. UP traces on its name, the pile grows on "बड़ा", the
// rule sheet drops on "नियम", a stamp slams on "बदल" as the camera pushes toward UP.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { At, BG, CoinStack, F, HangSheet, LL_, MapView, NORTH_C, SOUTH_C, StateTag, camera, lit } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const u = m.at("up", 2), bd = m.at("bada", 14), nm = m.at("niyam", 30), bl = m.at("badal", 40);
  const frame = camera(m, [[0, F.hook], [bl, F.north]]);
  return (
    <Stage p={p} bg={BG} vignette={0.35}>
      <View zoom={1.02 + m.wave(70, 0.012)}>
        <MapView t={m.t} frame={frame} states={{
          ...lit(["Karnataka", "Kerala"], SOUTH_C, { lift: 0.15 }),
          "Uttar Pradesh": { fill: NORTH_C, lift: 0.35 + 0.4 * m.pulse(u + 4, 14), trace: m.lerp([u, u + 22], [0.2, 1]) },
        }}>
          <StateTag state="Uttar Pradesh" k={1 + 0.2 * m.pulse(u + 2, 8)} size={50} dy={90} />
          <At at={LL_.up}>{(x, y) => <CoinStack x={x} y={y + 10} n={14} k={m.lerp([bd - 10, bd + 10], [0.5, 1])} hit={bd} />}</At>
          <StateTag state="Kerala" k={1} size={46} dy={-60} />
        </MapView>
      </View>
      <HangSheet x={540} y={420} k={m.pop(nm - 4, 10)} text="नियम" hit={bl} />
      {m.t >= bl - 2 ? <Stamp x={700} y={500} text="बदला!" size={64} k={m.pop(bl - 2, 6)} hit={bl + 4} /> : null}
    </Stage>
  );
};
export default Hook;
