// Pins: "They never squeeze the steel tank. They swing shut just under two small pins near its top."
// The booster's top beside the tower, the arms around it (medium on "top"). "never": the arms swing in and stop short
// of the tank, the gap between glowing; "squeeze": the steel tank lights, untouched; "steel"/"tank": the arms ease
// back out; "swing": they swing shut under the pins, heavy, with a small settle on "shut"; "small": the camera glides
// in on a pin over its arm (close on "pin") and the booster sinks a hair; "pins": the two pins light; "top": the rail
// under them glows.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { ARM_Y, glideKeys, HANG, IllTag, k01, pulse, Pad, PIN_CAM } from "./props";

const Pins: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const never = m.at("never", 2);
  const squeeze = m.at("squeeze", 10);
  const steel = m.at("steel", 14);
  const tank = m.at("tank", 20);
  const swing = m.at("swing", 34);
  const shut = m.at("shut", 40);
  const small = m.at("small", 46);
  const pins = m.at("pins", 50);
  const top = m.at("top", 58);
  const settle = f > shut ? 0.03 * Math.exp(-(f - shut) / 8) * Math.sin((f - shut) / 3) : 0;
  const close = Math.min(1, 0.55 + 0.25 * k01(f, never, 14) - 0.12 * k01(f, steel, 12) - 0.08 * k01(f, tank, 12) + 0.4 * k01(f, swing, Math.max(10, shut - swing + 2))) + settle;
  const A: Record<string, CamAnchor> = {
    top: { look: [-0.4, ARM_Y + 0.3, 0], dir: [0.75, 0.45, 1], d: 17 },
    pin: PIN_CAM,
  };
  return (
    <Freeze frame={f}>
      <Pad f={f} at={[0, HANG + 0.5 - 0.15 * k01(f, small, 12), 0]} close={close} boosterLit={0.8 * pulse(f, squeeze + 4, 14)} pins={k01(f, pins, 8)} railLit={0.8 * pulse(f, top + 6, 16)} armLit={0.7 * pulse(f, never + 6, 14)} hit={[squeeze, pins]} towerHit={[swing, shut]} overlay={<IllTag />} dof={0.3}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 40)} seed="v1522-pins" />
        <Focus at={[0, ARM_Y + 0.5, 1.2]} range={6} />
      </Pad>
    </Freeze>
  );
};
export default Pins;
