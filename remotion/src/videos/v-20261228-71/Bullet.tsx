// Bullet: "और गोली? आम गोली में कोई लौ ही नहीं होती,"  On the same tank, slow motion. "गोली": close on the tank's right
// wall low down, below the petrol line: an ordinary copper bullet comes in from the right, very slowly, turning, and its
// nose meets the wall. "लौ": extreme close on the bullet pressing into the wall: plain cold metal, no flame, no spark
// round it, the wall stretching white round its nose.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirSpecks, Bullet as Slug, camPath, CK, k01, lerp, LiftedTank, SHOT_IN, TankWorld, Vapour as Haze, vapourBox, type V3 } from "./tankset";

const Bullet: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gol = m.at("गोली", 6);
  const lau = Math.max(m.at("लौ", 62), gol + 18);
  // the bullet's nose: from 30 cm out to the wall (slow motion), then 4 mm into it by the end
  const into = k01(f, lau - 4, Math.max(10, m.end - lau + 4));
  const x = f < lau - 4 ? lerp(SHOT_IN[0] + 0.32, SHOT_IN[0] + 0.002, k01(f, gol - 4, lau - gol)) : SHOT_IN[0] + 0.002 - 0.004 * into;
  const nose: V3 = [x, SHOT_IN[1], SHOT_IN[2]];
  const cam = camPath(f, [
    CK(0, [-0.8, 0.62, 2.78], [-0.84, 0.17, 1.7], 38),
    // "गोली": close on the right wall where it will strike, the bullet coming in
    // (2026-12-28: wider, so the tank's cut end and its petrol are in frame as the bullet comes in, not a dark slab)
    CK(gol - 2, [SHOT_IN[0] + 0.42, SHOT_IN[1] + 0.22, SHOT_IN[2] + 0.62], [SHOT_IN[0] + 0.02, SHOT_IN[1] + 0.02, SHOT_IN[2] - 0.04], 38, 16),
    // "लौ": extreme close on the nose at the wall
    // "लौ": close on the nose at the wall, from the cut side so the petrol behind the wall is in frame (not a dark slab)
    CK(lau - 2, [SHOT_IN[0] + 0.16, SHOT_IN[1] + 0.1, SHOT_IN[2] + 0.4], [SHOT_IN[0] - 0.03, SHOT_IN[1], SHOT_IN[2]], 34, 14),
  ], 16, 0, m.end);
  return (
    <TankWorld f={f} pose={cam} focus={nose} shadowBox={0.8}>
      <LiftedTank f={f} vapour={1} air={0.1} hole={0.08 * into} hit={lau}>
        <Haze box={vapourBox(0.6)} k={1} rise={1} t={f + 500} n={36} seed="vp1" />
        <Haze box={vapourBox(0.6)} k={1} rise={1} t={f + 150} n={40} seed="vp2" tint="#c9a866" />
        <AirSpecks box={vapourBox(0.6)} n={5} k={1} t={f} squeeze={1} seed="as1" s={1.2} />
        {/* nose first along -x: the bullet's axis is +y, turned onto -x */}
        <group position={nose} rotation-z={Math.PI / 2}>
          <group position={[0, -0.031, 0]}>
            <Slug s={1} spin={f * 0.04} glow={0} />
          </group>
        </group>
      </LiftedTank>
    </TankWorld>
  );
};
export default Bullet;
