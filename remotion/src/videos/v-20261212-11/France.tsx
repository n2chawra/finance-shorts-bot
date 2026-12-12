// Payoff: "And the one in Europe touching Brazil? It's France: French Guiana, its piece of South America, shares
// Brazil's border." The Atlantic wide, the question mark over Europe bouncing; France traces in its flag and the mark
// pops into a tick; a dashed route flies from France to South America and the camera follows it in close to French
// Guiana beside Brazil, a FRANCE label lands on it and its long border with Brazil glows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { NbMap, On, QMark, SEA, Tick, camMix, dataOf } from "./props";

const WIDE = { center: [-24, 22] as [number, number], scale: 300 };
const GUIANA = { center: [-53.2, 2.2] as [number, number], scale: 7000 };

const France: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const eu = m.at("europe", 10), fr = m.at("france", 40), fg = m.at("french", 56), pi = m.at("piece", 80), sh = m.at("shares", 110);
  // the camera rides the route across the Atlantic and lands close on French Guiana before "piece", then holds
  const cam = camMix(WIDE, GUIANA, m.lerp([fr + 8, fg + 60], [0, 1]));
  const close = cam.scale > 900;
  const W = p.tl.width, H = p.tl.height;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <NbMap w={W} h={H} center={cam.center} scale={cam.scale} data={d}
          flagged={{
            France: { flag: "France", trace: m.lerp([fr, fr + 20], [0, 1]), lift: 0.3 + 0.3 * m.pulse(pi, 14) },
            // Brazil's flag on the wide shot; on the close shot Brazil is its green, so its flag doesn't fill the frame
            Brazil: close ? { fill: "#009c3b", flag: undefined, trace: 1, lift: 0.15 } : { flag: "Brazil", trace: 1, lift: 0.15 },
            "French Guiana": { flag: "France", fill: "#0055a4", k: m.lerp([fg + 30, fg + 42], [0, 1]), trace: m.lerp([fg + 34, fg + 56], [0, 1]), lift: 0.3 + 0.35 * m.pulse(pi, 14) },
          }}>
          <MapRoute via={[[2, 46], [-15, 33], [-35, 16], [-52.5, 4.5]]} k={m.lerp([fr + 8, fg + 44], [0, 1])} color="#ffd84a" width={12} dash />
          <MapRoute via={[[-51.6, 4.2], [-51.9, 3.6], [-52.4, 3.0], [-53.0, 2.3], [-54.1, 2.2], [-54.6, 2.4]]} k={m.lerp([sh, sh + 22], [0, 1])} color="#ffd84a" width={26} />
          <MapLabel at={[-53.2, 5.9]} text="FRANCE" size={72} k={m.pop(pi)} hit={sh} />
          <MapLabel at={[-54.5, -0.6]} text="BRAZIL" size={72} k={m.pop(pi + 8)} hit={sh + 6} />
          <On at={[8, 52]} draw={(x, y) => <QMark x={Math.min(Math.max(x, 220), 860)} y={Math.max(y - 40, 330)} size={200} k={1} out={fr + 2} hit={eu} t={m.t} />} />
          <On at={[8, 52]} draw={(x, y) => <Tick x={Math.min(Math.max(x, 220), 860)} y={Math.max(y - 80, 300)} size={150} k={m.pop(fr + 4)} />} />
        </NbMap>
      </View>
    </Stage>
  );
};
export default France;
