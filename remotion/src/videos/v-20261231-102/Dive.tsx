// Dive: "Dive at the runway, and it only speeds up and runs off the end."
// An illustration on the same approach: on "dive" a pale glass ghost of the jet noses straight down at the runway; on
// "speeds" (wide) it gathers speed, air streaks lengthening over it; on "end" it floats on over the runway and past its
// far end, and the picture whitens and freezes before the fence.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { A, camKeys, IllTag, Jet, k01, lerp, PrairieStage, RUNWAY_X, Streaks } from "./props";

const Dive: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dive = m.at("dive", 2);
  const speeds = m.at("speeds", 24);
  const end = m.at("end", 50);
  const k = k01(f, dive, m.end - dive, (x) => x);
  // the ghost: down steeply, then flattening and floating long over the runway, faster and faster
  const x = lerp(0, 2100, k * k);
  const y = lerp(0, 420, Math.min(1, k * 2.2)) ;
  const nose = -0.32 * (1 - k01(f, speeds + 10, 20));
  const white = k01(f, end + 10, 10);
  const G: Record<string, CamAnchor> = { ...A, ghost: { look: [x, 4.7 - y, 0], dir: [0.4, 0.2, -0.9], d: 90 }, runway: { look: [RUNWAY_X + 2000, -440, 0], dir: [-0.3, 0.35, -0.89], d: 200 } };
  return (
    <PrairieStage f={f} alt={440} slide={RUNWAY_X - 120} overlay={<><IllTag /><div style={{ position: "absolute", inset: 0, background: "#f4f7fb", opacity: white * 0.5 }} /></>}>
      <Camera3D keys={camKeys(p, G)} seed="v102-dive" />
      <Focus at={[x, -y, 0]} range={200} />
      <Jet f={f + 600} at={[x, -y, 0]} slip={0} nose={nose} see={0.9} rat={1} cabin={false} hit={[dive, speeds]} />
      <group position={[x, -y, 0]}><Streaks f={f} k={0.3 + 0.7 * k01(f, speeds, 20)} /></group>
    </PrairieStage>
  );
};
export default Dive;
