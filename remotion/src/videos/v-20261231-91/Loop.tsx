// Loop: "And this morning, this new one is breaking too."
// Back at the new walk: "morning" the night light lifts to dawn over the ranch house and its new walk as the camera
// settles in; "one" the dog walker and his dog come in from the left; "breaking" a crack starts out from the slab's
// back edge with a puff of grit: the hook's opening frame, camera, light and walker in the same places.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { FrontWalk, StreetLight } from "../../flat/home/street";
import { Actor, actorHand } from "../../flat/home/acting";
import { Chips, Dog, HookCrack, cam, hookHead, lp } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mo = m.at("morning", 15), br = m.at("breaking", 46);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 400, cy: 960 }, { f: mo, z: 1.15, cx: 520, cy: 1080 }], 50);
  // the walker reaches the hook's first position (x 40) on the last frame
  const wx = 40 - 2.6 * Math.max(0, m.end - f);
  const walker = { x: wx, y: 1190, s: 112, pose: "walk" as const, t: f - m.end, top: "#5b7fb5", pants: "#2f3a4f", face: "neutral" as const };
  const [hx, hy] = actorHand(walker);
  const k = lp(m, [br - 2, m.end], [0, 0.24]);
  return (
    <Stage p={p} bg="#f3d9c8">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <g transform={`translate(560 1140) scale(${lp(m, [m.at("new", 20), m.end], [1, 1.75])}) translate(-560 -1140)`}>
        <FrontWalk t={f} over={(
          <g>
            <Alive x={580} y={1080} hit={br} idle={0}><HookCrack i={2} k={k} w={16} /></Alive>
            <Chips x={hookHead(2, 0.12)[0]} y={hookHead(2, 0.12)[1]} t={f} t0={br + 4} n={7} seed={3} />
            <Actor {...walker} />
            <Dog x={wx + 140} y={1196} t={f - m.end} s={0.9} leash={[hx, hy]} />
          </g>
        )} />
        <StreetLight dawn={lp(m, [0, mo + 20], [0.4, 1])} night={lp(m, [0, mo + 20], [0.6, 0])} lamp={lp(m, [0, mo + 20], [0.8, 0])} />
        </g>
      </View>
    </Stage>
  );
};
export default Loop;
