// Reveal: "तीन क्लिक, तीन किस्मत नहीं थे, किस्मत बस एक थी, ड्रम कहाँ रुका।"
// Back on the rock: the whole revolver from over its grip, three brass coins standing on edge in a row beside it and a
// fourth further up. "क्लिक": the hammer clicks on an empty hole. "किस्मत": the three coins tip over one after another
// and clatter flat. "नहीं": the fourth starts spinning on its edge. "बस": the camera slides up the rock to it. "कहाँ": it
// wobbles down and settles flat in the sun, the revolver beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Coin, Revolver } from "../../three/daylight/revolver";
import type { V3 } from "../../three/daylight/stage";
import { AFTER, BARREL_DIR, camAt, GUN_S, gunMid, ON_ROCK, over, pulls, RavineWorld, YAW } from "./props";

const LEFT: V3 = [-Math.sin(YAW), 0, -Math.cos(YAW)];
const along = (c: V3, side: number, fwd: number): V3 => [c[0] + LEFT[0] * side + BARREL_DIR[0] * fwd, ON_ROCK[1], c[2] + LEFT[2] * side + BARREL_DIR[2] * fwd];

const Reveal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const click = m.at("क्लिक", 15);
  const luck = m.at("किस्मत", 32);
  const no = m.at("नहीं", 42);
  const just = m.at("बस", 72);
  const where = m.at("कहाँ", 101);
  const mid = gunMid(ON_ROCK);
  const coins = [0, 1, 2].map((i) => along(mid, 0.1, -0.075 + i * 0.045));
  const lone = along(mid, 0.085, 0.1);
  const row: V3 = [(mid[0] + coins[1]![0]) / 2, ON_ROCK[1], (mid[2] + coins[1]![2]) / 2];
  const pose = camAt(f, [
    { at: 0, ...over(along(mid, 0.05, 0.0), 0.78, 1.05, 0.26, 24) },
    { at: just - 4, ...over(along(mid, 0.07, 0.07), 0.52, 1.0, 0.28, 24) },
    { at: where + 8, ...over(along(mid, 0.05, 0.03), 1.1, 0.6, 0.25, 30) },
  ], 34);
  const pp = pulls(f, [click - 7]);
  const faceYaw = Math.atan2(-BARREL_DIR[0], -BARREL_DIR[2]);
  return (
    <RavineWorld f={f} pose={pose} focus={f < just ? row : lone}>
      <group position={ON_ROCK} rotation-y={YAW}><group rotation-x={-Math.PI / 2} scale={GUN_S}>
        <Revolver t={f} rot={2 + pp.turn} loaded={AFTER} cock={pp.cock} pull={pp.pull} hit={pp.lastFall > 0 ? pp.lastFall : undefined} />
      </group></group>
      {coins.map((c, i) => <Coin key={i} at={c} t={f} fall={f - luck - i * 6} s={0.42} yaw={faceYaw + (i - 1) * 0.15} />)}
      <Coin at={lone} t={f} spin={f >= no ? f - no : -1} settle={f >= where ? f - where : -1} s={0.55} yaw={faceYaw} />
    </RavineWorld>
  );
};
export default Reveal;
