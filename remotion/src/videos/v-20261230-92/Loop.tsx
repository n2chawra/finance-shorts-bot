// Loop: "And upstairs, the water climbs again."
// "upstairs" the camera rises back into the bathroom at dawn; "climbs" the man in his robe turns the handle and the
// spray bursts back to full force past the curtain, the framing the hook opens on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { Bathroom, BathroomLight } from "../../flat/home/bathroom";
import { Actor } from "../../flat/home/acting";
import { Steam } from "../../flat/home/effects";
import { ShowerJet, cam } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const up = m.at("upstairs", 2), cl = m.at("climbs", 30);
  const force = m.lerp([cl - 2, cl + 12], [0.1, 1]);
  const c = cam(m, [{ f: 0, z: 0.95, cx: 540, cy: 1000 }, { f: up, z: 1.0, cx: 500, cy: 860 }, { f: cl - 14, z: 1.12, cx: 430, cy: 780 }], 30);
  return (
    <Stage p={p} bg="#cfd9dc">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bathroom t={f} curtain={0.18 + 0.06 * Math.sin(f / 3)} mirrorFog={0.7} tub={0.05} />
        <Steam x={300} y={760} t={f} h={420} k={0.3 + 0.5 * force} />
        <Alive x={540} y={1000} hit={cl}>
          <Actor x={540} y={1300} s={150} pose="reach" p={m.lerp([0, cl], [0.4, 1])} t={f} dir={-1} face="neutral" top="#e8e2d6" pants="#e8e2d6" />
        </Alive>
        <BathroomLight night={0.55} dawn={0.8} moon={0.7} lamp={0.4} />
        <ShowerJet t={f} force={force} />
      </View>
    </Stage>
  );
};
export default Loop;
