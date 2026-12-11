// Loop: "और यूपी का हिस्सा थोड़ा घटा। आपकी राय क्या है? क्योंकि आज भी..." The camera sweeps north to UP, its stack dips
// with a down sign on its share, the "आपकी राय?" sign drops, and the map pulls back to the hook's opening frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { At, BG, CoinStack, F, LL_, MapView, NORTH_C, SOUTH_C, StateTag, camera, lit } from "./props";

type Params = { fig?: { after?: string } };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const after = (p.beat.params as Params).fig?.after ?? "";
  const u = m.at("up", 6), gh = m.at("ghata", 20), ap = m.at("aapki", 40), ry = m.at("raay", 50), aj = m.at("aaj", 80);
  const frame = camera(m, [[0, F.south], [u, F.up], [ry, F.hook]]);
  return (
    <Stage p={p} bg={BG} vignette={0.35}>
      <View zoom={1.02 + m.wave(70, 0.012)}>
        <MapView t={m.t} frame={frame} states={{
          ...lit(["Karnataka", "Kerala"], SOUTH_C, { lift: 0.15 }),
          "Uttar Pradesh": { fill: NORTH_C, lift: m.lerp([aj, aj + 10], [0.2, 0.35]), trace: m.lerp([u, u + 20], [0, 1]) },
        }}>
          <StateTag state="Uttar Pradesh" k={1} size={50} dy={90} />
          <At at={LL_.up}>{(x, y) => (
            <g>
              <CoinStack x={x} y={y + 10} n={14} k={m.lerp([gh, gh + 10], [1, 0.85])} hit={gh + 8} />
              <Sign x={x + 220} y={y + 30} text={`↓ ${after}`} h={110} size={56} pole={160} color="#dbe9ff" k={m.pop(gh - 2, 8)} hit={gh + 10} out={ry} />
            </g>
          )}</At>
          <StateTag state="Kerala" k={m.pop(ry, 8)} size={46} dy={-60} />
        </MapView>
      </View>
      <Sign x={540} y={760} text="आपकी राय?" h={130} size={70} pole={200} color="#f7f0dc" k={m.pop(ap - 2, 8)} hit={ry + 6} out={aj} />
    </Stage>
  );
};
export default Loop;
