// Payoff: "और केरल का हिस्सा? {kl15_pct} से बढ़कर {kl16_pct}।" South India close: Kerala lifts and traces on "केरल", its
// share board drops in on its old share on "हिस्सा" and rolls up to the new one on "बढ़कर" as the coin stack jumps.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Ticker } from "../../flat/life";
import { At, BG, CoinStack, F, LL_, MapView, SOUTH_C, camera, lit, nudge } from "./props";

type Params = { fig?: { kl0?: string; kl1?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const kl = m.at("kerala", 8), hs = m.at("hissa", 24), bk = m.at("badha", 70);
  const frame = nudge(camera(m, [[0, F.south], [kl, F.kerala]]), m, [2.3, 3.3, 4.6, 5.5], p.fps);
  return (
    <Stage p={p} bg={BG} vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.012)}>
        <MapView t={m.t} frame={frame} states={{
          ...lit(["Karnataka"], SOUTH_C, { lift: 0.15 }),
          Kerala: { fill: SOUTH_C, lift: m.lerp([kl, kl + 10], [0.15, 0.6]), trace: m.lerp([kl, kl + 20], [0, 1]) },
        }}>
          <At at={LL_.kl}>{(x, y) => <CoinStack x={x + 60} y={y + 40} n={8} k={m.lerp([kl, kl + 12], [0.3, 0.6]) + m.lerp([bk, bk + 10], [0, 0.4])} hit={bk + 10} />}</At>
        </MapView>
      </View>
      <Ticker x={280} y={420} w={520} h={210} label="केरल" from={fig.kl0} value={fig.kl1 ?? ""} at={bk} color="#ffd27a" k={m.pop(hs - 2, 8)} hit={bk + 10} />
    </Stage>
  );
};
export default Payoff;
