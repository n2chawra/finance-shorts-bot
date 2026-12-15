// Hook: "The British Empire was ruled from one small island." Close on Great Britain in its Union Jack from frame 0,
// red sea lanes already running out of it to the edges of the frame and Ireland already red. "British": the United
// Kingdom traces round; "Empire": the red races out along the lanes and lands on Canada, the Caribbean and West Africa;
// "ruled": the camera pulls back (eased, one move) so the red world dwarfs the island; "small": a gold ring circles
// Britain and the camera holds; "island": an ISLAND tag drops beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ImpactRing, Ring, Stage, Tag, View, motion } from "../../flat/kit";
import { MapRoute } from "../../flat/map";
import { BRITAIN, EMap, Empire, HOOK_END, HOOK_SPREAD, LANES, On, RED, SEA, UK, camMix } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const br = m.at("british", 18), em = m.at("empire", 29), ru = m.at("ruled", 51), sm = m.at("small", 75), is = m.at("island", 87);
  const cam = camMix(BRITAIN, HOOK_END, m.lerp([ru - 6, sm + 6], [0, 1]));
  // the red is already out on the lanes at frame 0, races along them on "empire" and lands as the camera pulls back
  // each lane runs on from "empire", a few frames apart (overlap), and lands with a ring where it reaches land
  const land = (i: number) => sm - 8 + i * 4;
  const lane = (i: number) => m.lerp([0, em], [0.22, 0.4]) + m.lerp([em + i * 3, land(i)], [0, 0.6]);
  const spread = 0.05 + m.lerp([em, sm + 4], [0, HOOK_SPREAD - 0.05]);
  const zoom = 1.03 + m.lerp([0, 24], [0.04, 0]) + 0.025 * m.pulse(is + 3, 7) + m.wave(90, 0.006);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={zoom}>
        <EMap cam={cam} colors={{ [UK]: { fill: "#2d4f9e", k: 1, flag: "United Kingdom", trace: m.lerp([br, br + 18], [0, 1]), lift: m.lerp([sm, sm + 10], [0, 0.6]) } }}>
          {LANES.map((via, i) => <MapRoute key={i} via={via} k={Math.min(1, lane(i))} color={RED} width={18} dash />)}
          {LANES.map((via, i) => <On key={`l${i}`} at={via[via.length - 1]!} draw={(x, y) => m.t >= land(i)
            ? <ImpactRing x={x} y={y} r={70} p={Math.min(1, (m.t - land(i)) / 16)} flat={0.5} color="#ffd84a" width={8} /> : null} />)}
          <Empire k={spread} except={[UK]} hit={em} />
          <On at={[-2.5, 54]} draw={(x, y) => {
            const r = Math.max(110, 300 * cam.scale / 2600);
            return <>
              <Ring x={x} y={y} r={r} k={m.lerp([sm, sm + 12], [0, 1])} hit={is} />
              <Tag x={x - r - 330} y={y - r - 40} w={300} h={100} text="ISLAND" size={60} rot={-6} k={m.pop(is)} hit={is + 10} />
            </>;
          }} />
        </EMap>
      </View>
    </Stage>
  );
};
export default Hook;
