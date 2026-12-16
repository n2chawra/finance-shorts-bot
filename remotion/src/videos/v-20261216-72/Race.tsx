// Race: "{fact2} मीटर दूर की प्लेट तक, गोली बहुत आगे निकल जाती है।"
// The whole range. Behind the soldier at the firing point, the target board beside the lane lights with the distance ("चार") and a rangefinder strip
// slides in over the range: the rifle, the plate and its distance; a dashed line runs down the lane toward the plate
// while the camera cranes up over the firing point ("प्लेट"). "गोली": the muzzle flashes, the tracer races away down
// the lane, the camera chasing it low past the lane posts, the bang's wall of pressed air rolling out behind; on the
// strip the gold dot runs for the plate and the blue arcs follow far slower; "आगे": the dot is far down the range,
// the arcs left near the rifle, and the gap keeps growing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bullet, DashedPath, MuzzleFlash } from "../../three/daylight/baraat";
import { MuzzleSmoke, SoundDome, Streak } from "../../three/daylight/range";
import { AltBoard } from "../../three/daylight/siachen";
import type { V3 } from "../../three/daylight/stage";
import { ARRIVE, bulletX, camAt, figOf, hitFrame, k01, MUZZLE, PLATE, RaceMap, ratio, soundR, World } from "./props";

const LANE: V3[] = Array.from({ length: 96 }, (_, i) => [2 + (PLATE - 4) * (i / 95), 0.15, 0] as V3);

const Race: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const four = m.at("चार", 13);
  const plate = m.at("प्लेट", 41);
  const shot = m.at("गोली", 62);
  // the tracer is fired on "गोली" and strikes the plate on the next beat's "बज" (ARRIVE frames after the shot)
  const v = (PLATE - MUZZLE[0]) / ARRIVE;
  const bx = bulletX(f, shot, v);
  const R = soundR(f, shot, ratio(p), v);
  const pre = camAt(f, [
    { at: 0, pos: [-6.4, 2.3, 0.2], look: [4, 0.0, 1.0], fov: 44 },
    { at: plate - 6, pos: [-12, 7, 3.5], look: [40, 0, 0], fov: 42 },
  ], 26);
  // after the shot the camera chases the tracer low beside the lane, the lane posts flashing past
  const chase = { pos: [bx - 3.6, 1.35, 2.2] as V3, look: [bx + 1.2, 0.7, -0.8] as V3 };
  const kc = k01(f, shot + 1, 12);
  const L = (x: V3, y: V3, k: number): V3 => [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k];
  const pose = { pos: L(pre.pos, chase.pos, kc), look: L(pre.look, chase.look, kc), fov: 42 };
  const dist = figOf(p, "dist");
  const recoil = k01(f, shot, 4) * (1 - k01(f, shot + 6, 8));
  const hitAt = hitFrame(shot, v);
  return (
    <World f={f} pose={pose} S={shot} hit={f - hitAt} recoil={recoil}
      overlay={<RaceMap k={k01(f, four, 12)} bullet={(bx - MUZZLE[0]) / (PLATE - MUZZLE[0]) * (f >= shot ? 1 : 0)} sound={R / (PLATE - MUZZLE[0])} dist={dist} hit={k01(f, hitAt, 10)} />}>
      <AltBoard at={[4.5, 1.3, 2.5]} w={1.6} yaw={-1.35} label="TARGET" text={dist ? `${dist} m` : ""} k={k01(f, four, 8)} hit={k01(f, four, 10)} snow={false} />
      {f < shot + 3 && <DashedPath pts={LANE} k={k01(f, four + 4, Math.max(10, plate - four))} color="#ffd34d" r={0.12} gap={2} />}
      <MuzzleFlash at={MUZZLE} k={(f - shot) * 0.5} s={1.2} />
      <MuzzleSmoke at={MUZZLE} k={f - shot} />
      {f >= shot && bx < PLATE - 0.5 && (
        <group>
          <group position={[bx, 0.9, 0]} rotation-z={-Math.PI / 2}><Bullet s={14} spin={f * 0.6} glow={0.35} /></group>
          <Streak at={[bx - 0.1, 0.9, 0]} len={Math.min(8, bx)} s={0.15} far />
        </group>
      )}
      <SoundDome at={MUZZLE} r={R} wall={4} wallW={14} t={f} />
    </World>
  );
};
export default Race;
