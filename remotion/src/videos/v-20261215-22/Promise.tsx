// Promise: "Its launch tower reaches out and catches it, with two giant arms."
// Opens on the hook's last framing (medium on "low"). "launch": the two arms start to swing in, heavy and slow;
// "tower": its beacon flashes, the arms light; "reaches": the camera glides up and over to the arms (close on "arms",
// seen from above so the swing reads) as they swing further; "catches": the booster settles between them as they
// close round it, a little overshoot and settle; "giant": shut, its flames out.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { ARM_Y, glideKeys, HANG, HERO, HERO_LOW, IllTag, k01, pulse, Pad } from "./props";

const settle = (f: number, a: number) => (f < a ? 0 : Math.exp(-(f - a) / 9) * Math.sin((f - a) / 4));

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const launch = m.at("launch", 2);
  const tower = m.at("tower", 8);
  const reaches = m.at("reaches", 16);
  const catches = m.at("catches", 26);
  const giant = m.at("giant", 40);
  const close = Math.min(1.04, 0.3 * k01(f, launch, 26) + 0.35 * k01(f, reaches, 22) + 0.35 * k01(f, catches, Math.max(14, giant - catches + 6))) + 0.03 * settle(f, giant + 6);
  const y = 11.4 - (11.4 - (HANG + 0.5)) * k01(f, 0, Math.max(16, giant + 2), (t) => 1 - Math.pow(1 - t, 2.2)) - 0.08 * settle(f, giant + 4);
  const A: Record<string, CamAnchor> = {
    hero: HERO,
    low: HERO_LOW,
    arms: { look: [-0.3, ARM_Y + 0.8, 0], dir: [0.85, 0.6, 1], d: 35 },
  };
  return (
    <Freeze frame={f}>
      <Pad f={f} at={[0, y, 0]} close={close} engines={f < giant + 8 ? "centre" : "none"} plume={1 - 0.9 * k01(f, catches, 30)} hit={catches} towerHit={[tower, giant]} armLit={0.8 * pulse(f, tower + 6, 14) + 0.6 * pulse(f, giant + 4, 12)} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 50)} seed="v1522-promise" />
        <Focus at={[0, ARM_Y, 0]} range={14} />
      </Pad>
    </Freeze>
  );
};
export default Promise;
