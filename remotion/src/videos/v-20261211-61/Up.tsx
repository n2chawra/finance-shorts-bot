// Up: "यूपी को मिलता है, स्टेट्स के टैक्स हिस्से का {up16_pct}।" Close over UP: its border traces on "यूपी", coins
// pour down on "मिलता", the stack climbs on "स्टेट्स", the share sign drops into Lucknow on "हिस्से".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { At, BG, CoinStack, F, FlyCoin, LL_, MapView, NORTH_C, SOUTH_C, StateTag, camera, lit } from "./props";

type Params = { fig?: { share?: string } };

const Up: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const share = (p.beat.params as Params).fig?.share ?? "";
  const u = m.at("up", 1), ml = m.at("milta", 12), st = m.at("states", 26), hs = m.at("hisse", 40), tx = m.at("tax", 34), ka = m.at("ka", 50);
  const p0 = Math.round(3.0 * p.fps), p1 = Math.round(4.2 * p.fps), p2 = Math.round(5.3 * p.fps);
  const pan = (f: typeof F.up, dx: number): typeof F.up => ({ center: [f.center[0] + dx, f.center[1]], scale: f.scale });
  const frame = camera(m, [[0, F.north], [u, F.north], [hs, F.up], [p0, pan(F.up, -0.2)], [p1, pan(F.up, 0.5)], [p2, pan(F.up, -0.3)]]);
  return (
    <Stage p={p} bg={BG} vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.012)}>
        <MapView t={m.t} frame={frame} states={{
          ...lit(["Karnataka", "Kerala"], SOUTH_C, { lift: 0.15 }),
          "Uttar Pradesh": { fill: NORTH_C, lift: 0.45, trace: m.lerp([u, u + 20], [0, 1]) },
        }}>
          <StateTag state="Uttar Pradesh" k={m.pop(u, 6)} size={52} dy={110} />
          <At at={LL_.up}>{(x, y) => (
            <g>
              {Array.from({ length: 8 }, (_, i) => <FlyCoin key={i} a={[x - 300 + i * 70, y - 700]} b={[x - 160, y + 10]} q={m.lerp([ml + i * 3, ml + i * 3 + 16], [0, 1])} arc={40} />)}
              {Array.from({ length: 6 }, (_, i) => <FlyCoin key={`b${i}`} a={[x + 200 - i * 60, y - 700]} b={[x - 160, y - 60]} q={m.lerp([tx + i * 3, tx + i * 3 + 16], [0, 1])} arc={40} />)}
              <CoinStack x={x - 160} y={y + 10} n={18} key="s" k={m.lerp([ml, st + 10], [0.35, 0.6]) + m.lerp([tx, tx + 14], [0, 0.2]) + m.lerp([ka, ka + 10], [0, 0.2])} hit={ka + 10} />
              <Sign x={x + 120} y={y + 40} text={share} h={130} size={72} pole={200} color="#dbe9ff" k={m.pop(hs - 4, 8)} hit={p1} />
            </g>
          )}</At>
        </MapView>
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Up;
