// "Now paint it in, from the Atlantic to the Pacific, every bit of it the union's blue." On "Now" the camera swings west over the ocean; on "paint" a
// roller starts rolling blue across Canada from east to west; on "Canada" it fills in; on "all" an area board drops
// on Canada and rolls up to its area; on "own" Canada's flag waves on its pole.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { PlantedFlag } from "../../flat/polar";
import { AMap, ATLANTIC, CANADA, EU_BLUE, On, Roller, camMix, euColors, type LL } from "./props";

const PATH: LL[] = [[-60, 52], [-75, 55], [-90, 58], [-105, 60], [-120, 58], [-130, 60]];

const Canada: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const no = m.at("now", 2), pa = m.at("paint", 12), ca = m.at("atlantic", 22), pc = m.at("pacific", 60), al = m.at("every", 80), ow = m.at("blue", 100);
  const cam = camMix(ATLANTIC, CANADA, m.lerp([no, pa + 14], [0, 1]));
  const roll = m.lerp([pa, al], [0, 1]) * (m.t < pc ? 0.8 : 1);
  const u = roll * (PATH.length - 1), i = Math.min(PATH.length - 2, Math.floor(u)), f = u - i;
  const pos: LL = [PATH[i]![0] + (PATH[i + 1]![0] - PATH[i]![0]) * f, PATH[i]![1] + (PATH[i + 1]![1] - PATH[i]![1]) * f];
  return (
    <>
      <Stage p={p} bg="#4f8fa6" vignette={0.35}>
        <View zoom={1.02 + m.wave(90, 0.01)}>
          <AMap cam={cam} colors={{ ...euColors(() => 1), Canada: { fill: EU_BLUE, k: 1, paint: m.lerp([pa, al + 6], [0, 1]), from: [-60, 52], trace: m.lerp([ow, ow + 20], [0, 1]) } }}>
            {roll > 0 && roll < 1 ? <On at={pos} draw={(x, y) => <Roller x={x} y={y} s={170} t={m.t} />} /> : null}
            <PlantedFlag at={[-75, 46]} name="Canada" k={m.pop(ow - 10)} s={1.6} t={m.t} />
            <MapLabel at={[-100, 70]} text="CANADA" size={64} k={m.pop(ca)} hit={pc} />
          </AMap>
        </View>
      </Stage>
    </>
  );
};
export default Canada;
