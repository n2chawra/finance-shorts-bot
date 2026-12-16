// Payoff: "गोली अपनी ही आवाज़ से आगे भागती है, इसलिए प्लेट पहले बजती है।"
// Back at the firing point. "गोली": the soldier fires, the flash, and the bullet leaves the muzzle; "आवाज़": the bang's
// dome of pressed air spreads out behind it over the mat (the strip slides in, the gold dot already ahead of the blue
// arcs); "आगे": the camera sets off after the bullet down the lane, the dome left behind; "प्लेट": it lands at the
// plate, the view the video opened on, and on "बजती" the plate rings and swings while on the strip the arcs are still
// far back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bullet, MuzzleFlash } from "../../three/daylight/baraat";
import { MuzzleSmoke, SoundDome, Streak } from "../../three/daylight/range";
import type { V3 } from "../../three/daylight/stage";
import { camAt, FIRST, k01, MUZZLE, PLATE, RaceMap, ratio, World } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shot = m.at("गोली", 9);
  const sound = m.at("आवाज़", 30);
  const ahead = m.at("आगे", 42);
  const plate = m.at("प्लेट", 88);
  const rings = m.at("बजती", 102);
  // slow at first so the bullet is seen leaving the muzzle, then down the range to strike on "बजती"
  const v0 = 0.12;
  const slow = Math.max(0, Math.min(f, ahead) - shot) * v0;
  const x1 = MUZZLE[0] + slow;
  const v = (PLATE - x1) / Math.max(10, rings - ahead);
  const bx = Math.min(PLATE, x1 + Math.max(0, f - ahead) * v);
  // the sound: always the true share of the bullet's distance, so it is always behind it
  const R = f < shot ? 0 : Math.max(0, bx - MUZZLE[0]) * ratio(p);
  const pre = camAt(f, [
    { at: 0, pos: [-4.6, 1.4, 2.0], look: [1.2, 0.35, 0], fov: 40 },
    { at: sound - 4, pos: [-4.4, 2.6, 4.2], look: [2.5, 0.2, 0], fov: 42 },
  ], 20);
  const chase = { pos: [bx - 3.6, 1.35, 2.2] as V3, look: [bx + 1.2, 0.7, -0.8] as V3 };
  const kc = k01(f, ahead, 14), kl = k01(f, plate - 6, 18);
  const L = (x: V3, y: V3, k: number): V3 => [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k];
  const pose = { pos: L(L(pre.pos, chase.pos, kc), FIRST.pos, kl), look: L(L(pre.look, chase.look, kc), FIRST.look, kl), fov: 40 };
  const recoil = k01(f, shot, 4) * (1 - k01(f, shot + 6, 8));
  const hitAt = ahead + (PLATE - x1) / v;
  return (
    <World f={f} pose={pose} S={shot} hit={f - hitAt} recoil={recoil}
      overlay={<RaceMap k={k01(f, sound, 10) * (1 - k01(f, rings + 14, 10))} bullet={(bx - MUZZLE[0]) / (PLATE - MUZZLE[0])} sound={R / (PLATE - MUZZLE[0])} hit={k01(f, hitAt, 10)} />}>
      <MuzzleFlash at={[MUZZLE[0] + 0.04, MUZZLE[1], 0]} k={(f - shot) * 0.5} s={0.3} />
      <MuzzleSmoke at={MUZZLE} k={f - shot} />
      {f >= shot && bx < PLATE - 0.3 && (
        <group>
          <group position={[bx, MUZZLE[1], 0]} rotation-z={-Math.PI / 2}><Bullet s={12} spin={f * 0.6} glow={0.35} /></group>
          {bx > 3 && <Streak at={[bx - 0.1, MUZZLE[1], 0]} len={Math.min(8, bx - 1)} s={0.15} far />}
        </group>
      )}
      <SoundDome at={MUZZLE} r={R} wall={R > 6 ? 5 : 0} wallW={16} t={f} />
    </World>
  );
};
export default Payoff;
