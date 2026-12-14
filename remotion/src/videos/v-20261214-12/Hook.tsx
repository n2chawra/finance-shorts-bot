// "Once, the United States stopped at a river."
// Frame 0 already shows the odd thing big: only the eastern strip of the US in its flag, the Mississippi standing as a
// wall of light, a road sign planted on its west bank, the rest of today's country a pale ghost, and a covered wagon
// already rolling west across the strip. The strip's border lights gold on "United"; on "stopped" the wagon pulls up
// hard at the bank, pitching forward and settling, the wall surges and the sign thuds (the camera gives a kick); a bright
// pulse runs down the river from source to mouth on "river". The camera eases in on the river and holds.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { Realm } from "../../flat/history";
import { GrowMap, RING, River, SEA, US, Wagon, type LL } from "./props";

const SignAt: React.FC<{ at: LL; k: number; hit: number }> = ({ at, k, hit }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <Sign x={xy[0]} y={xy[1]} text="USA ENDS" h={96} pole={150} k={k} hit={hit} tilt={-4} color="#ffd84a" seed="ends" />;
};

// the wagon rolls west along the Ohio country and pulls up on the river's east bank
const WagonOn: React.FC<{ from: LL; to: LL; k: number; rock: number }> = ({ from, to, k, rock }) => {
  const at = useAt();
  const a = at(from), b = at(to);
  if (!a || !b) return null;
  const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
  return <Wagon x={x} y={y} s={0.9} dir={-1} roll={Math.hypot(b[0] - a[0], b[1] - a[1]) * k} rock={rock} />;
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const un = m.at("united", 32), st = m.at("stopped", 50), ri = m.at("river", 77);
  const wall = 0.55 + 0.45 * m.lerp([st - 2, st + 10], [0, 1]);
  const kick = 0.035 * m.pulse(st + 3, 8);
  // rolling from frame 0, braking into the bank on "stopped": eased out, then a forward pitch that settles
  const go = m.lerp([0, st + 2], [0, 1], (x) => 1 - Math.pow(1 - x, 2.2));
  const since = m.t - (st + 2);
  const rock = since > 0 ? -9 * Math.exp(-since / 6) * Math.cos(since / 2.2) : 0;
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={m.lerp([0, m.end], [1.08, 1.2]) + kick} cx={m.lerp([0, m.end], [540, 470])} cy={m.lerp([0, m.end], [960, 990])}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={{ center: [-86, 38], scale: 1500 }} held={{}}>
          <Realm names={[US]} within={RING.east} fill="none" edge="#ffd84a" opacity={m.lerp([un - 2, un + 8], [0, 1])} hit={un} />
          <River k={1} wall={wall} run={m.lerp([ri - 8, ri + 14], [0, 1])} t={m.t} />
          <SignAt at={[-95.5, 35.2]} k={1} hit={st} />
          <WagonOn from={[-82.5, 37.6]} to={[-87.6, 36.9]} k={go} rock={rock} />
          <MapLabel at={[-79.5, 41]} text="USA" size={70} k={m.pop(un)} hit={st} />
        </GrowMap>
      </View>
    </Stage>
  );
};
export default Hook;
