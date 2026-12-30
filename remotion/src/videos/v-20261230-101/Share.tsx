// Share: "That uncle who still talks about the Blackbird at the Smithsonian stood under a jet that only sealed itself when hot."
// A museum hall with its doors open to daylight, the Blackbird parked on its gear behind rope stanchions: on "uncle" a
// grey-haired man walks in under the wing with a child, pointing up at the belly; on "Smithsonian" sunlight from the open
// doors runs along the jet; on "sealed" the camera is close on the belly seam above them, a thin dark line between panels;
// on "hot" for a moment the seam glows orange, as it did in flight, then fades.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { WordCam } from "../../three/index";
import { BBR } from "../../three/daylight/blackbirdramp";
import { BB } from "../../three/Blackbird";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { Visitor } from "../../three/daylight/blackbirdramp";
import { camKeys, HALL, HallStage, Jet, k01, lerp, onRamp, pulse, S, slow } from "./props";

/** the animator's camera (round 4): the hall, then low in front of the uncle and the child under the jet, then the
 * seam above them */
const CAMS: WordCam[] = [{ sec: 0, size: "wide", on: "hall" }, { at: "uncle", size: "medium", on: "under" }, { at: "sealed", size: "close", on: "seam0" }];

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const uncle = m.at("uncle", 6);
  const talks = m.at("talks", 12);
  const bb = m.at("blackbird", 22);
  const smith = m.at("smithsonian", 34);
  const stood = m.at("stood", 52);
  const sealed = m.at("sealed", 70);
  const hot = m.at("hot", 90);
  const walk = k01(f, uncle - 6, Math.max(20, stood - uncle + 6));
  const x = lerp(-12, -4.6, walk);
  const glowK = Math.max(pulse(f, hot + 8, 18), 0);
  return (
    <HallStage f={f}>
      <Camera3D keys={slow(camKeys(p, HALL, CAMS), 40)} seed="v101-share" />
      <Focus at={f < sealed ? [x + 0.3, 1.5, 6.6] : onRamp([BBR.seams[0]![0], -0.32, BBR.seams[0]![2]])} range={12} />
      <Jet f={f + 400} at={[0, onRamp([0, 0, 0])[1], 0]} gear hit={[stood, hot]} />
      <group position={[x, 0, 6.3]} rotation-y={-0.2}><Visitor coat="#6b4a3a" walk={walk < 1 ? f * 0.24 : 0} point={0.45 * k01(f, talks, 8) * (1 - k01(f, bb - 2, 4)) + k01(f, bb, 10)} /></group>
      <group position={[x + 0.7, 0, 7.1]} rotation-y={-0.2 + 0.9 * k01(f, bb + 4, 12)}><Visitor coat="#d0533a" kid walk={walk < 1 ? f * 0.3 : 0} point={k01(f, sealed, 14) * 0.6} /></group>
      {/* the sunlight from the doors sweeping along the jet */}
      <spotLight position={[lerp(-30, 20, k01(f, smith, 40)), 18, 40]} target-position={[0, 2, 0]} angle={0.4} penumbra={0.8} intensity={400 * k01(f, smith - 4, 12)} color="#ffe9c8" />
      {/* the forward belly seam above them: a fine dark joint round the body; on "hot" it glows orange for a moment, as
          it did in flight, then fades */}
      <group position={onRamp([BBR.seams[0]![0], 0.05, 0])}>
        {[1, -1].map((sg) => (
          <mesh key={sg} position={[sg * 0.012 * S, 0, 0]} rotation={[0, Math.PI / 2, Math.PI]}>
            <torusGeometry args={[(BB.r + 0.012) * S, 0.004 * S, 6, 40, Math.PI]} />
            <meshBasicMaterial color={glowK > 0.05 ? "#ff7a1a" : "#2a2d33"} toneMapped={false} transparent opacity={0.4 + 0.6 * Math.max(glowK, k01(f, sealed, 10) * 0.5)} />
          </mesh>
        ))}
      </group>
    </HallStage>
  );
};
export default Share;
