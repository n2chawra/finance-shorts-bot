// Turntable: the Kedarnath valley, town and flood. The valley under the Kedarnath range (the Chorabari lake and glacier,
// the Mandakini west of the town and the Saraswati east of it, the land running on to the horizon) with the flood half
// way down: it has filled the floor behind the temple, parts around Bhim Shila and the temple (the other two models of
// this video, set in their places so the split reads) into two foaming streams that rejoin below, carries planks, roof
// sheets, logs, gas cylinders and tumbling boulders, and is sweeping away the houses behind the temple, while the lower
// lane is still dry. Two close-ups: the bazaar lane at dusk in the rain (shops, awnings, sign boards, poles and lit
// windows) as the front arrives; and the split seen from the front right, the two streams round the temple and the rock.
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { Flood, HOUSES, KV, KedarScale, KedarValley, floodFrontZ, kv } from "../../three/daylight/kedarvalley";
import { KedarnathTemple } from "../../three/daylight/kedarnath";
import { BhimShila } from "../../three/daylight/bhimshila";

const FRONT = 0.55;
const SPLIT = { at: [KV.shila[0], KV.shila[2]] as [number, number], width: 40 };
/** the houses the water has reached: those behind the temple go first and furthest, then some along the west side */
const gone = (front: number) => (i: number) => {
  const H = HOUSES[i]!;
  const fz = floodFrontZ(front, H.x);
  if (H.z > fz - 20) return 0;
  const behind = H.z < KV.yard.z0;
  if (!behind && random(`kvgone${i}`) > 0.35) return 0;
  return Math.min(1, ((fz - H.z) / 260) * (behind ? 1.6 : 0.9) * (0.6 + 0.6 * random(`kvg${i}`)));
};

const close1 = { look: kv([0, 5, 150]), from: kv([3, 7, 226]) };
const close2 = { look: kv([0, 4, -10]), from: kv([105, 62, 150]) };

const ModelValley: React.FC = () => {
  const f = useCurrentFrame();
  const t = 40 + f;
  const dusk = f === 4;
  const front = dusk ? 0.5 : FRONT;
  return (
    <ModelTurntable size={kv([620, 900, 760])} at={kv([0, KV.base, -60])} ground="#7d7a70" close={[close1, close2]}>
      <KedarScale>
        <KedarValley t={t} night={dusk ? 0.45 : 0} rain={dusk ? 0.9 : 0} gone={gone(front)} lake={0.15} rainAt={[0, 22, 172]} rainBox={[36, 44, 50]} />
        <group position={KV.temple} rotation-y={-Math.PI / 2}><KedarnathTemple wet={1} paving={false} /></group>
        <group position={KV.shila}><BhimShila f={t} wet={1} ground={false} /></group>
        <Flood t={t} level={6} front={front} split={SPLIT} debris={1} boulders={1} />
      </KedarScale>
    </ModelTurntable>
  );
};
export default ModelValley;
