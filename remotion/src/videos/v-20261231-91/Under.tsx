// Under: "Under that line a crack already runs straight down, where nobody walking by sees it."
// Still inside the opened edge, close: "under" a gold glint runs from the groove down the crack; "crack" the stone
// strains and the crack widens a hair; "straight down" the glint slides on to the slab's bottom; "nobody" the edge
// closes and the camera pulls back up the walk, the dog walker steps on across the cut line, the dog trotting over
// it; "sees" a faint glow pulses once under the line, where only the groove shows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, View, motion } from "../../flat/kit";
import { FrontWalk, StreetLight, jointAt, walkOpenAt } from "../../flat/home/street";
import { Actor, actorHand } from "../../flat/home/acting";
import { Dog, PEEL, SEC, cam, lp } from "./props";

const Under: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const un = m.at("under", 15), cr = m.at("crack", 38), st = m.at("straight", 76), dn = m.at("down", 83), nb = m.at("nobody", 106), wa = m.at("walking", 121), se = m.at("sees", 136);
  const peel = m.lerp([nb - 4, nb + 16], [1, 0]);
  const glow = lp(m, [0, un, cr, st, dn + 8, nb], [0.7, 1, 0.55, 0.9, 1, 0.8]);
  const strain = lp(m, [cr - 2, cr + 8, st + 4], [0, 1, 0.2]);
  const gapPx = lp(m, [cr - 2, cr + 10], [0, 5]);
  // the glint that follows the crack down: groove bottom (1127) to the slab's bottom (1300)
  const gy = lp(m, [un, cr, st, dn + 10], [1145, 1220, 1280, 1370]);
  const gk = lp(m, [un - 2, un + 4, dn + 10, dn + 20], [0, 1, 1, 0]) * peel;
  const c = cam(m, [{ f: 0, z: 1.3, cx: 580, cy: 1250 }, { f: nb, z: 1.1, cx: 560, cy: 1080 }, { f: wa, z: 1.1, cx: 680, cy: 1080 }], 30);
  const go = Math.max(0, f - nb);
  const wx = 170 + go * 3.6;
  const walking = f >= nb;
  const walker = { x: wx, y: 1190, s: 112, pose: (walking ? "walk" : "stand") as "walk" | "stand", t: walking ? f : 0, top: "#5b7fb5", pants: "#2f3a4f", face: "neutral" as const };
  const [hx, hy] = actorHand(walker);
  const [jx, jy] = jointAt(2, 0.5);
  const pulse = lp(m, [se - 4, se + 6, se + 22], [0, 1, 0]);
  return (
    <Stage p={p} bg="#f3d9c8">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <FrontWalk t={f} peel={peel} jointCrack={[[2, 1]]} peelRect={PEEL} section={{ ...SEC, crack: 1, gap: gapPx, glow, strain }} over={(
          <g>
            {pulse > 0.01 ? <Glow x={jx} y={jy} r={46} ry={130} color="#ffd36b" o={0.55 * pulse} /> : null}
            <Alive x={wx} y={1190} hit={nb} idle={0}><Actor {...walker} /></Alive>
            <Dog x={wx + 90 + 50 * m.lerp([nb, nb + 20], [0, 1])} y={1196} t={walking ? f + 7 : 0} s={0.9} leash={[hx, hy]} />
          </g>
        )} />
        {gk > 0.01 ? <g><Glow x={580} y={gy} r={70} color="#ffe08a" o={0.9 * gk} /><circle cx={580} cy={gy} r={9} fill="#fff6c8" opacity={gk} /></g> : null}
        <StreetLight dawn={1} holes={peel > 0.001 ? [walkOpenAt(PEEL, peel)] : []} />
      </View>
    </Stage>
  );
};
export default Under;
