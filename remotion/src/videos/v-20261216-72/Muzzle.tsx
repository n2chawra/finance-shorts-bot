// Muzzle: "पर इंसास की गोली नली से {fact1} मीटर प्रति सेकंड से निकलती है।"
// At the firing point. From behind the soldier lying on the mat (his whole length, the rifle, the chronograph ahead);
// "इंसास": the camera glides in over his shoulder down to the muzzle; "गोली": his shoulder settles into the stock; "नली": the muzzle
// flashes and the copper bullet leaves the barrel, slowed right down, the camera riding beside it to the chronograph;
// it crosses the two sky screens (each blinks), and on the figure ("नौ") the camera eases back to the readout, which
// lights with the speed while the bullet hangs in bullet time beside it; "निकलती": slow motion lets go and the bullet
// streaks out of frame down the lane.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bullet, MuzzleFlash, Trail } from "../../three/daylight/baraat";
import { Chronograph, Streak } from "../../three/daylight/range";
import type { V3 } from "../../three/daylight/stage";
import { figOf, k01, MUZZLE, World } from "./props";

/** the chronograph sits low so the bullet passes between its body and its sky screens */
const CHRONO: V3 = [1.3, -0.2, 0];
const SCREENS = [CHRONO[0] - 0.2, CHRONO[0] + 0.2];
const L = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

const Muzzle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const insas = m.at("इंसास", 15);
  const steady = m.at("गोली", 29);
  const fire = m.at("नली", 38);
  const nine = m.at("नौ", 57);
  const out = m.at("निकलती", 111);
  // slow motion: the bullet reaches the second screen just before the figure is spoken, then hangs in bullet time
  // beside the readout while the figure is read; on "निकलती" it lets go and streaks off
  const pass = nine - 3;
  const v = (SCREENS[1]! + 0.05 - MUZZLE[0]) / Math.max(8, pass - fire);
  const slow = MUZZLE[0] + 0.03 + Math.max(0, Math.min(f, pass) - fire) * v + Math.max(0, Math.min(f, out) - pass) * 0.0012;
  const go = Math.max(0, f - out);
  const bx = slow + 0.05 * go * go;
  const by = MUZZLE[1];
  const blink = SCREENS.some((x) => Math.abs(bx - x) < 0.06) ? 1 : 0;
  // the camera: behind the soldier, gliding in over his shoulder to ride beside the bullet, then back onto the readout
  const start = { pos: [-5.4, 1.5, 0.9] as V3, look: [-0.4, 0.2, 0.3] as V3 };
  const rideX = Math.min(bx, SCREENS[1]! + 0.1);
  const ride = { pos: [rideX - 0.3, 0.55, 1.2] as V3, look: [rideX + 0.1, 0.33, -0.1] as V3 };
  const readout = { pos: [0.6, 1.1, 3.6] as V3, look: [1.6, 0.35, 0.2] as V3 };
  const kRide = k01(f, 4, Math.max(20, fire - 6)), kRead = k01(f, nine - 2, 22);
  const drift = k01(f, nine + 20, 90) * 0.5;
  const pos = L(L(start.pos, ride.pos, kRide), readout.pos, kRead);
  const look = L(L(start.look, ride.look, kRide), readout.look, kRead);
  pos[2] -= drift;
  const fov = 40 - 2 * kRide + 2 * kRead;
  const sway = Math.sin(f * 0.05) * 0.02;
  const speed = figOf(p, "speed");
  // his shoulder takes the rifle on "गोली": a small settle, then the recoil on "नली"
  const settle = k01(f, steady, 8) * (1 - k01(f, steady + 8, 10)) * 0.4;
  const recoil = Math.max(settle, k01(f, fire, 4) * (1 - k01(f, fire + 5, 10)));
  return (
    <World f={f} pose={{ pos: [pos[0] + sway, pos[1], pos[2]], look, fov }} S={fire} recoil={recoil} focus={f >= fire && f < out ? [bx, by, 0] : null}>
      <MuzzleFlash at={[MUZZLE[0] + 0.04, by, 0]} k={(f - fire) * 0.5} s={0.12} />
      {f >= fire && bx < 60 && (
        <group>
          <group position={[bx, by, 0]} rotation-z={-Math.PI / 2}><Bullet s={6} spin={f * 0.5} glow={go > 0 ? 0.6 : 0} /></group>
          <Trail at={[bx, by, 0]} dir={[1, 0, 0]} len={Math.min(0.5, bx - MUZZLE[0])} width={0.005} hot={0.2} o={0.6} />
          {go > 0 && <Streak at={[bx + 0.09, by, 0]} len={Math.min(6, go * 0.6)} s={0.15 + go * 0.03} />}
        </group>
      )}
      <Chronograph at={CHRONO} text={speed} unit="m/s" k={k01(f, nine, 6)} blink={blink} hit={k01(f, nine, 12)} readoutAt={[0.6, 0.6, 0.5]} readoutYaw={-0.35} />
    </World>
  );
};
export default Muzzle;
