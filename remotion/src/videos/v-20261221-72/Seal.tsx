// Seal: "ये परत झड़ती नहीं, चिपककर लोहे को पानी से बंद कर देती है।"
// The whole slice with its dark layer, the pillar model behind: "परत": a knock shakes the slice and the layer stays
// whole (no flake falls, unlike the gate); "चिपककर": the layer presses down onto the iron with a glow along the seam;
// "पानी": glassy drops hit it and roll off the edges; "बंद": the iron under it lights clean grey, untouched.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DenseLayer, IronSlice, WaterOnTop } from "../../three/daylight/pillar";
import { Punch } from "../../three/daylight/howrah";
import { Placed, camAt, k01 } from "./props";

const W = 1.5, D = 0.9, H = 1.6, T = 0.1;

const Seal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const parat = m.at("परत", 2);
  const chipak = m.at("चिपककर", 35);
  const pani = m.at("पानी", 60);
  const band = m.at("बंद", 85);
  const pose = camAt(f, [
    { at: 0, pos: [0.35, 2.2, 5.6], look: [0, 1.55, 0], fov: 40 },
    { at: pani - 6, pos: [0.25, 2.25, 4.5], look: [0, 1.6, 0], fov: 40 },
  ], 36);
  // the knock: the slice shakes, the layer rides it whole
  const knock = f > parat ? Math.sin((f - parat) * 1.3) * 0.05 * Math.max(0, 1 - (f - parat) / 18) : 0;
  // the layer lifts a hair and presses down onto the iron on "चिपककर"
  const lift = 0.08 * Math.max(0, Math.min(1, (f - chipak + 10) / 8)) * (1 - k01(f, chipak, 8));
  const seam = k01(f, chipak, 6) * (1 - k01(f, chipak + 14, 14));
  return (
    <Placed where="foot" f={f} pose={pose}>
      <group position={[knock, 0, 0]} rotation-z={knock * 0.6}>
        <IronSlice w={W} h={H} d={D} specks={46} speck={1.6} rise={1} lit={0.3 + 0.7 * k01(f, band, 10)} t={f} seed="pillar" slag={22} />
        <Punch f={f} hit={chipak} at={[0, H, 0]} amt={0.1}>
          <DenseLayer at={[0, H + lift, 0]} w={W} d={D} k={1} thick={T} glowK={0.25 + 0.75 * seam} />
        </Punch>
        {/* the seam glowing as the layer locks down */}
        {seam > 0.02 && <mesh position={[0, H + 0.004, D / 2 + 0.012]}><planeGeometry args={[W, 0.03]} /><meshBasicMaterial color="#ffcf6a" toneMapped={false} transparent opacity={seam} /></mesh>}
      </group>
      <WaterOnTop at={[0, H + T, 0]} w={W} d={D} t={f} k={0} drops={k01(f, pani - 4, 8)} n={22} size={1.7} />
      {/* the clean iron under the layer brightens on "बंद" */}
      <pointLight position={[0, H - 0.3, 1.4]} intensity={4 * k01(f, band - 4, 24)} distance={4} color="#e8f2ff" />
    </Placed>
  );
};
export default Seal;
