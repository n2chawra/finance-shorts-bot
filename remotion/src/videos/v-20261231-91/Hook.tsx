// Hook: "This sidewalk is breaking where it was told to."
// The new walk in front of a ranch house at dawn, close enough that the slab fills the frame: frame 0 a crack is
// already running in from the slab's back edge, grit kicking up at its head; "breaking" it races into the cut line and
// runs along it, the dog walker pulls up short and the dog hops back off it; "where" the walk's front edge peels down
// at that line (the camera pushes in) and shows the crack diving straight down through the stone under the groove;
// "told" it lights gold as it hits the bottom with a puff of grey dust.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { FrontWalk, StreetLight, walkOpenAt } from "../../flat/home/street";
import { Actor, actorHand } from "../../flat/home/acting";
import { Steam } from "../../flat/home/effects";
import { Chips, Dog, HookCrack, PEEL, SEC, cam, hookHead, lp } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sw = m.at("sidewalk", 22), br = m.at("breaking", 44), ex = m.at("where", 56), to = m.at("told", 70);
  const crack = lp(m, [0, sw, br, br + 12], [0.24, 0.42, 0.78, 1]);
  const peel = lp(m, [ex - 8, ex + 28], [0, 1]);
  const down = lp(m, [ex + 2, to, to + 6], [0.12, 0.85, 1]);
  const glow = lp(m, [to - 2, to + 6, to + 40], [0, 1, 0.7]);
  const c = cam(m, [{ f: 0, z: 1.15, cx: 520, cy: 1080 }, { f: br + 2, z: 1.3, cx: 570, cy: 1240 }], 36);
  // the walker strolls in and pulls up short as the crack runs ahead of him; the dog hops back off it
  const wx = lp(m, [0, br - 2, br + 10], [40, 160, 170]);
  const walking = f < br + 4;
  const walker = { x: wx, y: 1190, s: 112, pose: (walking ? "walk" : "stand") as "walk" | "stand", t: walking ? f : br + 4, top: "#5b7fb5", pants: "#2f3a4f", face: "neutral" as const };
  const [hx, hy] = actorHand(walker);
  const hop = m.lerp([br - 2, br + 10], [0, 1]);
  const dogX = wx + 140 - 50 * hop, dogY = 1196 - 46 * Math.sin(Math.PI * hop);
  return (
    <Stage p={p} bg="#f3d9c8">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        {/* drawn big from frame 0: the slab and its running crack fill the lower half, then ease back for the peel */}
        <g transform={`translate(560 1140) scale(${lp(m, [0, br, ex + 10], [1.75, 1.6, 1.2])}) translate(-560 -1140)`}>
        <FrontWalk t={f} peel={peel} peelRect={PEEL} section={{ ...SEC, crack: down, glow, strain: lp(m, [ex, ex + 8, to + 6], [0, 0.8, 0]) }} over={(
          <g>
            <Alive x={580} y={1140} hit={br} idle={0}><HookCrack i={2} k={crack} w={16} /></Alive>
            <Chips x={hookHead(2, 0.3)[0]} y={hookHead(2, 0.3)[1]} t={f} t0={-6} n={7} seed={3} />
            <Chips x={hookHead(2, 0.42)[0]} y={hookHead(2, 0.42)[1]} t={f} t0={sw} n={8} seed={5} />
            <Chips x={hookHead(2, 0.78)[0]} y={hookHead(2, 0.78)[1]} t={f} t0={br} n={10} seed={8} />
            <Actor {...walker} />
            <Dog x={dogX} y={dogY} t={hop > 0 && hop < 1 ? br : f} s={0.9} leash={[hx, hy]} />
          </g>
        )} />
        {to < m.end ? <Steam x={580} y={1370} t={Math.max(0, f - to)} h={170} k={lp(m, [to, to + 6, to + 40], [0, 0.9, 0])} color="#d8d2c4" /> : null}
        <Chips x={580} y={1366} t={f} t0={to} n={10} seed={11} s={1.2} />
        <StreetLight dawn={1} holes={peel > 0.001 ? [walkOpenAt(PEEL, peel)] : []} />
        </g>
      </View>
    </Stage>
  );
};
export default Hook;
