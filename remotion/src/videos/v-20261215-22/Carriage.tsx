// Carriage: "The arms ride a carriage up the tower, to meet the booster at just the right height."
// Wide on the tower (wide on "towerWide"): the open arms low on the tower, the booster above coming down. "The": the
// carriage's locks release with a jolt; "arms": the arms light; "ride": the carriage starts to climb, slow then
// steady; "up"/"tower": it slides up past the floors; "booster": the flames flare as it slows; "meet": the camera
// glides in where they meet (medium on "meet") as the booster sinks to the arms' level; "right": the arms swing in a
// little; "height": the carriage settles with a small bounce, level with the booster's top.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { ARM_Y, glideKeys, HANG, IllTag, k01, pulse, Pad } from "./props";

const Carriage: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const theW = m.at("the", 0);
  const arms = m.at("arms", 2);
  const ride = m.at("ride", 8);
  const upW = m.at("up", 22);
  const boosterW = m.at("booster", 46);
  const meet = m.at("meet", 40);
  const right = m.at("right", 50);
  const height = m.at("height", 56);
  const climb = k01(f, ride, Math.max(24, height - ride), (t) => (t < 0.3 ? (t / 0.3) ** 2 * 0.3 : t < 0.8 ? t : 1 - ((1 - t) / 0.2) ** 2 * 0.2));
  const bounce = f > height ? 0.12 * Math.exp(-(f - height) / 7) * Math.sin((f - height) / 3.5) : 0;
  const armY = 8.6 + (ARM_Y - 8.6) * climb + bounce - 0.06 * pulse(f, theW + 3, 4);
  const y = HANG + 6.5 - 6 * k01(f, 0, Math.max(20, height + 4), (t) => 1 - Math.pow(1 - t, 2.4));
  const A: Record<string, CamAnchor> = {
    towerWide: { look: [-1.6, 15.5, 0], dir: [1, 0.12, 0.8], d: 17 },
    meet: { look: [-1, ARM_Y + 0.6, 0], dir: [1, 0.22, 0.85], d: 23 },
  };
  return (
    <Freeze frame={f}>
      <Pad f={f} at={[0, y, 0]} armY={armY} close={0.25 * k01(f, right, 14)} engines="centre" plume={0.8 + 0.5 * pulse(f, boosterW + 4, 12)}
        armLit={0.7 * pulse(f, arms + 4, 14) + 0.7 * pulse(f, height + 4, 14)} hit={meet} towerHit={[theW, ride, height]} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 46)} seed="v1522-carriage" />
        <Focus at={[-1.5, armY, 0]} range={14} />
      </Pad>
    </Freeze>
  );
};
export default Carriage;
