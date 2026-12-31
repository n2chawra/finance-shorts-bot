// Straight: "So a few feet up he kicks it straight, the nose wheel folds, and it scrapes along on its nose,"
// At the runway beside the jet: on "feet" the wheels hang just above the concrete; on "kicks" the rudder swings back;
// on "straight" the jet snaps straight with the runway; on "folds" (close on the nose gear) the main wheels hit and the
// nose wheel folds back into its bay; on "scrapes" (wide) the nose drops onto the concrete, sparks and dust streaming behind.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { Glow } from "../../three/daylight/ejection";
import { B767 } from "../../three/daylight/b767";
import { A, camKeys, IllTag, Jet, jetPt, k01, lerp, PrairieStage, RUNWAY_X } from "./props";
import type { CamAnchor } from "../../three/index";

const Straight: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kicks = m.at("kicks", 16);
  const straight = m.at("straight", 26);
  const folds = m.at("folds", 46);
  const scrapes = m.at("scrapes", 70);
  const slip = 1 - k01(f, straight, 12);
  const alt = lerp(1.2, 0, k01(f, folds - 8, 10));
  // the nose and its folding leg from ahead and to the left, the whole front of the jet in frame (it is straight by then)
  const S: Record<string, CamAnchor> = {
    ...A,
    jet: { look: [0, B767.bodyY - 3, 0], dir: [0.7, 0.22, -0.68], d: 96 },
    nosegear: { look: jetPt([B767.cockpit[0] - 5, 2.2, 0], 0), dir: [0.78, 0.14, -0.61], d: 72 },
  };
  return (
    <PrairieStage f={f} alt={alt} slide={RUNWAY_X + 880 + f * 1.4 * (1 - 0.4 * k01(f, scrapes, 60))} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, S)} seed="v102-straight" />
      <Focus at={[B767.cockpit[0] - 3, 1, 0]} range={30} />
      <Jet f={f + 900} slip={slip} rudder={slip - 0.6 * k01(f, kicks, 8) * (1 - k01(f, straight, 10))} noseGear={1 - k01(f, folds, 12)} hit={[kicks, folds, scrapes]} />
      {f >= scrapes && Array.from({ length: 10 }, (_, i) => (
        <Glow key={i} at={[B767.cockpit[0] - 3 - i * 1.6 - ((f * 3 + i * 7) % 9), 0.3 + (i % 3) * 0.2, (i % 2 ? 1 : -1) * 0.6]} s={0.8} color="#ffc26a" o={0.8 * k01(f, scrapes, 6)} />
      ))}
      {f >= scrapes && Array.from({ length: 12 }, (_, i) => (
        <mesh key={`d${i}`} position={[B767.cockpit[0] - 8 - i * 4, 0.8 + i * 0.25, (i % 2 ? 1 : -1) * 1.5]}>
          <sphereGeometry args={[1 + i * 0.3, 10, 8]} />
          <meshStandardMaterial color="#c2b79f" roughness={1} transparent opacity={0.5 * k01(f, scrapes, 14) * (1 - i / 12)} depthWrite={false} />
        </mesh>
      ))}
    </PrairieStage>
  );
};
export default Straight;
