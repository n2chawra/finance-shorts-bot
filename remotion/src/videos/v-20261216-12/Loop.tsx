// "Which is exactly why"
// Back up to Central America: the camera lifts north along the highway as the Darién's trees settle ("exactly"), and on
// "why" the truck is back at the start of the road, the framing landing on the hook's first frame so it plays again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { RouteBreak } from "../../flat/momentsMore";
import { DARIEN, GAP, Jungle, LatMap, ROAD, Truck } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ex = m.at("exactly", 4), wh = m.at("why", 20);
  const k = m.lerp([ex, wh + 6], [0.66, 0.3]);
  const zoom = m.lerp([0, wh + 8], [1.2, 1.08]);
  const cx = m.lerp([0, wh + 8], [760, 540]), cy = m.lerp([0, wh + 8], [1040, 900]);
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={(zoom) + m.wave(97, 0.025)} cx={(cx) + m.wave(64, 22)} cy={(cy) + m.wave(81, 18, 1)}>
        <LatMap center={[-88, 13]} scale={1700} colors={{ Mexico: { fill: "#3f9a5a", flag: "Mexico" } }}>
          <Jungle at={DARIEN} n={14} spread={190} h={46} from={-60} t={m.t} />
          <RouteBreak via={ROAD.slice(0, 9)} gapAt={GAP} k={k} t={m.t} width={14} color="#ffffff" rest={0.4}
            mover={(x, y, a) => <Truck x={x} y={y - 10} angle={a} s={0.9} wheel={-m.t * 20} />} />
        </LatMap>
      </View>
    </Stage>
  );
};
export default Loop;
