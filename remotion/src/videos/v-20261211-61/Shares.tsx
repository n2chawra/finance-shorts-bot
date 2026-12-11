// Shares: "कर्नाटक को {ka16_pct}, और केरल को {kl16_pct}।" A glide south: Karnataka lifts with its sign and coin stack,
// the camera glides on "और", Kerala lifts with its own.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { At, BG, CoinStack, F, LL_, MapView, NORTH_C, SOUTH_C, camera, lit, nudge } from "./props";

type Params = { fig?: { ka?: string; kl?: string } };

const Shares: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const ka = m.at("karnataka", 2), dk = m.at("aur", 40), kl = m.at("kerala", 50);
  const frame = nudge(camera(m, [[0, F.centre], [ka, F.south], [dk, F.kerala]]), m, [1.5, 2.7, 3.9, 4.8], p.fps);
  return (
    <Stage p={p} bg={BG} vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.012)}>
        <MapView t={m.t} frame={frame} states={{
          ...lit(["Uttar Pradesh"], NORTH_C, { lift: 0.1 }),
          ...lit(["Bihar"], NORTH_C, { lift: 0.1 }),
          Karnataka: { fill: SOUTH_C, lift: m.lerp([ka, ka + 10], [0.1, 0.45]), trace: m.lerp([ka, ka + 20], [0, 1]) },
          Kerala: { fill: SOUTH_C, lift: m.lerp([kl, kl + 10], [0.1, 0.5]), trace: m.lerp([kl, kl + 20], [0, 1]) },
        }}>
          <At at={LL_.ka}>{(x, y) => (
            <g>
              <CoinStack x={x - 130} y={y + 20} n={4} k={m.lerp([ka, ka + 10], [0, 1])} hit={ka + 10} />
              <Sign x={x + 110} y={y + 10} text={fig.ka ?? ""} h={120} size={66} pole={170} color="#ffe9c2" k={m.pop(ka, 8)} hit={ka + 12} />
            </g>
          )}</At>
          <At at={LL_.kl}>{(x, y) => (
            <g>
              <CoinStack x={x + 130} y={y + 10} n={3} k={m.lerp([kl, kl + 10], [0, 1])} hit={kl + 10} />
              <Sign x={x - 170} y={y + 200} text={fig.kl ?? ""} h={120} size={66} pole={170} color="#ffe9c2" k={m.pop(kl, 8)} hit={kl + 12} />
            </g>
          )}</At>
        </MapView>
      </View>
    </Stage>
  );
};
export default Shares;
