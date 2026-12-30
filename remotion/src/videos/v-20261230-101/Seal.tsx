// Seal: "hotter than an oven baking bread, so the panels swelled, pressed together, and the seams shut."
// Close under the Blackbird's own belly at speed, its pod and wing above, the cloud deck far below: on "oven" the panels
// either side of a belly joint glow brighter orange; on "bread" heat shimmer rises off them; on "swelled" the panels grow
// toward each other and the lit crack narrows; on "pressed" their edges meet, squeezing out the last beads; on "shut" the
// camera pulls back along the belly as the crack closes and the mist behind the jet stops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Dots3D, Focus, type V3 } from "../../three/index";
import { AIRSEAM, AIRSEAM_X, BellyJoint, camKeys, inAir, Jet, k01, S, SkyStage, slow } from "./props";

const Seal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const oven = m.at("oven", 4);
  const bread = m.at("bread", 16);
  const swelled = m.at("swelled", 30);
  const pressed = m.at("pressed", 44);
  const shut = m.at("shut", 66);
  const gap = 0.7 * (1 - 0.6 * k01(f, swelled, 14)) * (1 - k01(f, pressed, 10));
  const heat = 0.55 + 0.45 * k01(f, oven, 14);
  const beads = 0.7 * (1 - k01(f, pressed + 6, 14)) + 0.5 * Math.max(0, 1 - Math.abs(f - pressed) / 8);
  return (
    <SkyStage f={f} speed={2.6} deck={-60} high={1}>
      <Camera3D keys={slow(camKeys(p, AIRSEAM), 36)} seed="v101-seal" />
      <Focus at={inAir([AIRSEAM_X, -0.3, 0])} range={10} />
      {/* heat shimmer peeling off the glowing panels and streaming aft */}
      {f > bread && <Dots3D points={Array.from({ length: 70 }, (_, i): V3 => {
        const u = (((f - bread) * 0.03 + i / 70) % 1);
        return inAir([AIRSEAM_X + 0.8 - u * 3, -0.42 - u * 0.25 - ((i * 7) % 10) * 0.012, (((i * 53) % 70) / 70 - 0.5) * 0.6]);
      })} color="#ffd8b0" size={0.12} opacity={0.4 * k01(f, bread, 10)} />}
      <Jet f={f + 520} pitch={0.01} roll={0.01 * Math.sin(f / 31)} burn={1} heat={0.75} heatGlow={0.6} streaks={0.6}
        trail={0.25 * (1 - k01(f, shut, 12))} trailLen={20} hit={[swelled, pressed, shut]}>
        <group scale={S}>
          {[AIRSEAM_X, AIRSEAM_X - 1.3, AIRSEAM_X + 1.2].map((x, i) => (
            <BellyJoint key={i} f={f} x={x} gap={gap * (i ? 0.8 : 1)} heat={heat + 0.1 * Math.sin((f - bread) / 4) * k01(f, bread, 8)} beads={i ? 0 : beads * (1 - k01(f, shut, 10))} />
          ))}
        </group>
      </Jet>
    </SkyStage>
  );
};
export default Seal;
