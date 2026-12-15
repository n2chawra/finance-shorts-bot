// Payoff: "The pins drop onto rails along the arms, and the whole booster hangs there, engines steaming."
// On the pin over its arm's rail (close on "pin", where Pins left off): "pins": they light; "drop": the booster drops,
// the pins land on the rails with a small bounce; "rails": the rails flash as they take its weight; "arms": the arms
// dip under the load; "whole": the camera glides back to the whole booster hanging in the tower (medium on "hang");
// "hangs": it sways once; "there": back to still; "engines": the engines glow as they cool; "steaming": steam rolls
// off them.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { ARM_Y, glideKeys, HANG, IllTag, k01, pulse, Pad, PIN_CAM, Steam } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pins = m.at("pins", 2);
  const drop = m.at("drop", 8);
  const rails = m.at("rails", 20);
  const armsW = m.at("arms", 26);
  const whole = m.at("whole", 32);
  const hangs = m.at("hangs", 44);
  const there = m.at("there", 50);
  const eng = m.at("engines", 56);
  const steaming = m.at("steaming", 60);
  const fall = k01(f, drop, 8, (t) => t * t);
  const bounce = f > drop + 8 ? 0.08 * Math.exp(-(f - drop - 8) / 5) * Math.abs(Math.sin((f - drop - 8) / 3)) : 0;
  const dip = 0.14 * pulse(f, armsW + 6, 12);
  const y = HANG + 0.35 * (1 - fall) + bounce - dip;
  const sway = 0.014 * Math.sin((f - hangs) / 7) * k01(f, hangs, 6) * (1 - k01(f, there, 16));
  const A: Record<string, CamAnchor> = {
    pin: PIN_CAM,
    hang: { look: [-0.6, 14.4, 0], dir: [1, 0.2, 0.85], d: 42 },
  };
  return (
    <Freeze frame={f}>
      <Pad f={f} armY={ARM_Y - dip} outerLit={0.55 * k01(f, eng, 10)} centreLit={0.55 * k01(f, eng, 10)} at={[0, y, 0]} tilt={sway} close={1} pins={k01(f, pins, 6) * (1 - k01(f, whole + 20, 12))} railLit={pulse(f, rails + 4, 16)} hit={[drop + 8, hangs]} towerHit={[drop + 8, rails]} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 56)} seed="v1522-payoff" />
        <Focus at={[0, ARM_Y - 3, 0]} range={14} />
        <Steam f={f} from={steaming - 8} y={y - 0.2} k={1.2} />
      </Pad>
    </Freeze>
  );
};
export default Payoff;
