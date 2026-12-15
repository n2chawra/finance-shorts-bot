// Steer: "Swivelling, they tip the flames and push the booster sideways, into the gap between the open arms."
// Wide over the pad (wide on "scene"): the booster off to one side of the tower, the open arms waiting, both in frame.
// "Swivelling": the middle engines tilt; "tip": the flames lean away from the tower; "flames": they flare; "push":
// the booster starts to slide toward the tower, leaning into the move; "sideways": it drifts across; "gap": the gap
// between the open arms lights and the camera glides in on it (medium on "gap"); "arms": it brakes, overshoots a hair
// and settles upright between the arms, the flames straightening.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { ARM_Y, glideKeys, IllTag, k01, pulse, Pad } from "./props";

const X0 = 6.2;

const Steer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sw = m.at("swivelling", 2);
  const tip = m.at("tip", 10);
  const flames = m.at("flames", 18);
  const push = m.at("push", 26);
  const gap = m.at("gap", 50);
  const arms = m.at("arms", 62);
  // slide: speeds up from "push", glides, brakes into the gap by "arms" with a small overshoot and settle
  const s = k01(f, push, Math.max(24, arms - push + 4), (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2));
  const over = f > arms ? 0.18 * Math.exp(-(f - arms) / 8) * Math.sin((f - arms) / 5) : 0;
  const x = X0 - X0 * s - over;
  const speed = Math.max(0, Math.min(1, 4 * s * (1 - s)));
  const tilt = 0.05 * speed - 0.03 * pulse(f, arms + 4, 10);
  const lean = (0.5 * k01(f, sw, 10) + 0.5 * k01(f, tip, 10)) * (1 - k01(f, arms, 16));
  const y = 12.6 - 1.4 * k01(f, 0, m.end, (t) => 1 - (1 - t) * (1 - t));
  const A: Record<string, CamAnchor> = {
    scene: { look: [1.2, 16.5, 0], dir: [0.3, 0.12, 1], d: 18 },
    gap: { look: [0, ARM_Y + 0.5, 0], dir: [0.5, 0.35, 1], d: 27 },
  };
  return (
    <Freeze frame={f}>
      <Pad f={f} at={[x, y, 0]} tilt={tilt} close={0} engines="centre" plume={1.1 + 0.5 * pulse(f, flames + 4, 14) + 0.2 * lean} gimbal={1.5 * lean}
        centreLit={0.8 * pulse(f, sw + 4, 14)} armLit={0.9 * k01(f, gap, 8) * (1 - k01(f, arms + 10, 16))} hit={[push, arms]} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 46)} seed="v1522-steer" />
        <Focus at={[x * 0.5, 17, 0]} range={16} />
      </Pad>
    </Freeze>
  );
};
export default Steer;
