// "Mexico's road to Brazil ends in a jungle."
// Central America from above, frame 0 already mid-drive: the highway draws south from Mexico City with a truck on its
// tip ("road"), snaps off at Panama's edge with a red cracked-road X and the truck jolts ("ends"), and the Darién's
// rainforest swells up across the gap as the camera pushes in ("jungle").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { RouteBreak } from "../../flat/momentsMore";
import { DARIEN, GAP, Jungle, LatMap, ROAD, Truck } from "./props";

const Inner: React.FC<{ m: ReturnType<typeof motion> }> = ({ m }) => {
  const st = m.at("ends", 20), ju = m.at("jungle", 36);
  const k = m.lerp([0, st], [0.3, 0.66]) + m.lerp([st, st + 12], [0, 0.06]);
  return (
    <g>
      <Jungle at={DARIEN} n={18} spread={230} h={52 + m.lerp([ju - 2, ju + 14], [0, 40])} from={-20} t={m.t} />
      <RouteBreak via={ROAD.slice(0, 9)} gapAt={GAP} k={k} hit={st} t={m.t} width={14} color="#ffffff" rest={0.4}
        mover={(x, y, a) => <Truck x={x} y={y - 10} angle={a} s={0.9} bump={-8 * m.pulse(st + 2, 4)} wheel={m.t * 20} />} />
    </g>
  );
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const st = m.at("ends", 20), ju = m.at("jungle", 36);
  // Frame 0 already holds both the truck at Mexico and the jungle wall ahead; the camera rides with the truck, settles
  // as the road snaps ("ends"), then pushes in close on the rainforest ("jungle") and holds.
  const zoom = m.lerp([0, st], [1.3, 1.38]) + m.lerp([ju - 4, ju + 18], [0, 0.37]);
  const cx = m.lerp([0, st], [560, 700]) + m.lerp([ju - 4, ju + 18], [0, 170]);
  const cy = m.lerp([0, st], [980, 1020]) + m.lerp([ju - 4, ju + 18], [0, 10]);
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={(zoom) + m.wave(97, 0.025)} cx={(cx) + m.wave(64, 22)} cy={(cy) + m.wave(81, 18, 1)}>
        <LatMap center={[-88, 13]} scale={1700} colors={{ Mexico: { fill: "#3f9a5a", flag: "Mexico" } }}>
          <Inner m={m} />
        </LatMap>
      </View>
    </Stage>
  );
};
export default Hook;
