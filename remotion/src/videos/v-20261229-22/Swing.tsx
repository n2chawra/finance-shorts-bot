// Swing: "its rear flaps fold in, the ship swings upright, and it settles onto the pad on its engines."
// Side-on over the landing pad against the sea, carrying on from Flip. "rear": the tail flaps stand out big against
// the flames. "fold": they fold in flat against the hull. "swings": the whole ship pivots, tail swinging down under it,
// the flames swinging with it. "upright": it hangs upright over the pad, nose to the sky, the legs dropping out of the
// skirt. "settles": it sinks onto the pad, the legs touching down in a burst of dust. "engines": the flames shrink into
// the bells and go out. Hook's first-second flash is this beat's mid-swing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, Smoke, snPoint, snWorld, TECH, type CamAnchor, type V3 } from "../../three/index";
import { FLIP_END_UP, FLIP_Y1, GIMBAL } from "./Flip";
import { camKeys, cutAt, k01, keys, Pad3D, Ship, STAND_Y } from "./props";

const Swing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rear = m.at("rear", 2);
  const fold = m.at("fold", 12);
  const swings = m.at("swings", 26);
  const upright = m.at("upright", 44);
  const settles = m.at("settles", 60);
  const engines = m.at("engines", 78);
  const up = keys(f, [[swings - 4, FLIP_END_UP + 0.05], [upright + 2, 1]]);
  const y = keys(f, [[0, FLIP_Y1], [upright, STAND_Y + 9], [settles - 2, STAND_Y + 7], [settles + 14, STAND_Y]]);
  const aft = keys(f, [[fold - 2, 0.15], [fold + 12, 1]]);
  const lit = 1 - k01(f, engines - 2, 14);
  const g = GIMBAL * (1 - c(up));
  const legs = k01(f, upright - 4, 16);
  const dust = k01(f, settles + 8, 8);
  const origin: V3 = [0, y, 0];
  const A: Record<string, CamAnchor> = {
    flaps: { look: snWorld(snPoint("aftFlap"), FLIP_END_UP, [0, FLIP_Y1, 0]), dir: [-0.5, 0.1, 1], d: 72 },
    ship: { look: [0, 30, 0], dir: [0.3, 0.12, 1], d: 72 },
    legs: { look: [0, 21, 0], dir: [0.35, 0.16, 1], d: 96 },
  };
  return (
    <Pad3D f={f}>
      <Camera3D keys={cutAt(camKeys(p, A), p.beat.events.swings ?? -1)} seed="v2922-swing" />
      <Focus at={f < swings ? A.flaps!.look : f < settles ? A.ship!.look : A.legs!.look} range={40} />
      <Ship hit={[swings, settles]} at={origin} up={up} ship={{ f, lit: [lit, lit, 0], gimbal: [g, g, 0], plume: 20 * (1 - 0.5 * k01(f, settles, 12)), aft, fore: 0.2 + 0.6 * k01(f, swings, 20), legs, hot: [0.6 * k01(f, engines, 10), 0.6 * k01(f, engines, 10), 0], detail: f > settles - 10 ? "full" : "simple", scorch: k01(f, settles, 20) }} />
      <Label3D at={A.flaps!.look} offset={[-3, 7, 3]} text="REAR FLAPS" start={rear} end={swings} px={56} color={TECH.white} dot={0.25} />
      {dust > 0.02 && <Smoke frame={f - settles - 8} at={[0, 0.5, 0]} height={8} width={34} count={30} life={80} color="#d8cdb4" opacity={0.7} seed="swdust" wind={[1.2, 0, 0.4]} />}
    </Pad3D>
  );
};
const c = (x: number) => Math.min(1, Math.max(0, x));
export default Swing;
