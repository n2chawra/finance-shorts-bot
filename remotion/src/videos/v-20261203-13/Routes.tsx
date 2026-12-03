// "So where do they all go? They pour out by train, by plane and by boat, over every border and across every ocean."
// A question mark pops over India; the camera pulls back over Asia; people stream out; a train runs west over the
// border, a plane flies east over China, a boat sets out across the Indian Ocean; the borders flash as the streams
// cross them, and routes fan out over every ocean.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapRoute } from "../../flat/map";
import { ASIA, Boat, Crowd, INDIA_PEOPLE, Map, On, Plane, QMark, Train, mix, type LL } from "./props";

const FAN: LL[][] = [
  [[80, 12], [60, -5], [40, -15]], [[85, 15], [100, -5], [115, -25]], [[75, 10], [70, -20], [57, -20]], [[88, 20], [110, 5], [150, -5]],
  [[78, 30], [60, 40], [30, 45]], [[90, 26], [115, 35], [135, 38]],
];

const Routes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("where", 4), th = m.at("they", 30), po = m.at("pour", 36), tr = m.at("train", 50), pl = m.at("plane", 62), bo = m.at("boat", 76), bd = m.at("border", 92), oc = m.at("ocean", 110);
  const f = mix(ASIA, { center: [92, 8], scale: 330 }, m.lerp([th, pl + 20], [0, 1]));
  const ps = 10 * Math.pow(f.scale / 620, 0.5);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} india="#f6a04d">
          <Crowd pts={INDIA_PEOPLE.slice(0, 120)} s={ps} t={m.t} lit={0.05} dim={0.8} away={m.lerp([po, oc + 30], [0, 1])} spread={500} />
          <MapRoute via={[[77, 28.5], [68, 30], [55, 33], [44, 36]]} k={m.lerp([tr - 2, tr + 30], [0, 1])} color="#ffffff" width={8} mover={(x, y, a) => <Train x={x} y={y} s={120} angle={a} />} />
          <MapRoute via={[[88, 22.5], [105, 30], [121, 33], [139, 36]]} k={m.lerp([pl - 2, pl + 36], [0, 1])} color="#fff3b0" width={6} mover={(x, y, a) => <Plane x={x} y={y} s={120} angle={a} />} />
          <MapRoute via={[[80, 9], [72, -5], [55, -15], [40, -20]]} k={m.lerp([bo - 2, bo + 40], [0, 1])} color="#e8f4f2" width={6} mover={(x, y, a) => <Boat x={x} y={y} s={120} angle={a} t={m.t} />} />
          {FAN.map((v, i) => <MapRoute key={i} via={v} k={m.lerp([oc + i * 3, oc + 24 + i * 3], [0, 1])} color="#fff3b0" width={5} />)}
          <g opacity={m.pulse(bd + 4, 12)}>
            <On at={[74.5, 32]} draw={(x, y) => <circle cx={x} cy={y} r={60} fill="none" stroke="#fff3b0" strokeWidth={8} />} />
            <On at={[92, 26.5]} draw={(x, y) => <circle cx={x} cy={y} r={60} fill="none" stroke="#fff3b0" strokeWidth={8} />} />
          </g>
          <On at={[79, 34]} draw={(x, y) => <QMark x={x} y={y - 40} size={110} k={m.pop(wh, 12) * (1 - m.lerp([th, th + 10], [0, 1]))} t={m.t} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Routes;
