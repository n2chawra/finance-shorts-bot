// Turntable: the Zojila block cut open (cut = 1), turned a little so the right face (both tunnels and the cross passage in
// section) faces the front cameras, the slab breaking up half way down its chute with its debris already reaching the road,
// trucks in the tunnel and on the pass. Close-ups: inside the main tunnel (lining segments, lamps, a jet fan pair, a
// cross-passage door, the road markings, a truck), then the right face where the cut shows the main tunnel, the cross
// passage with its door and the escape tunnel side by side in the rock.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import type { V3 } from "../../three/daylight/stage";
import { ZojilaMountain, ZJ, zj } from "../../three/daylight/zojila";

const YAW = -0.6;
const turn = (p: V3): V3 => [p[0] * Math.cos(YAW) + p[2] * Math.sin(YAW), p[1], -p[0] * Math.sin(YAW) + p[2] * Math.cos(YAW)];
const K = ZJ.K;

const ModelZojilaMountain: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <ModelTurntable size={[ZJ.size[0] * 0.62, ZJ.size[1] * 0.62, ZJ.size[2] * 0.8]} at={turn(zj([75, ZJ.base, -85]))}
      close={[{ look: turn(zj([62, 4 * K, -5 * K])), from: turn(zj([26, 7 * K, 15 * K])) }, { look: turn(zj([ZJ.X, 3 * K, -12 * K])), from: turn(zj([ZJ.X + 26 * K, 11 * K, 8 * K])) }]}>
      <group rotation-y={YAW}>
        <ZojilaMountain t={2 + f / fps} cut={1} slide={0.45} trucks={4 + f / fps} lights={1} />
      </group>
    </ModelTurntable>
  );
};
export default ModelZojilaMountain;
