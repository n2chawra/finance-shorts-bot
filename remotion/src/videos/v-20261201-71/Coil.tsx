// Coil: "उन्होंने एक तार लिया, और बीच में उसे गोल लपेटा।"
// "उन्होंने" (medium): a straight wire slides off the coil onto the bench by the pliers; "तार": it lies straight;
// "बीच": a glint runs to its middle; "गोल" (close): the middle starts turning round on itself; "लपेटा": it winds
// into a tight coil of turns, both ends swinging round.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt, k01 } from "../../three/daylight/rack";
import { Pliers, SafetyPin } from "../../three/daylight/pin";
import { BS, BUILD, Bench } from "./props";

type Params = { fig?: { year?: string } };

const Coil: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const unhone = m.at("उन्होंने", 0);
  const beech = m.at("बीच", 40);
  const gol = m.at("गोल", 55);
  const lapet = m.at("लपेटा", 70);
  const arrive = k01(f, unhone, 16);
  const coil = 0.25 * k01(f, gol, 14) + 0.75 * k01(f, lapet - 4, 24);
  const glint = Math.max(0, 1 - Math.abs(f - beech - 6) / 10);
  const pose = camAt(f, [
    { at: 0, pos: [2, 30, 42], look: [2, 0, 8], fov: 38 },
    { at: beech, pos: [2, 18, 26], look: [2, 0, 10], fov: 36 },
    { at: gol, pos: [3, 11, 18], look: [2, 0, 10], fov: 34 },
    { at: lapet + 10, pos: [-1, 9, 17], look: [2, 0, 10], fov: 34 },
  ], 20);
  return (
    <Freeze frame={f}>
      <Bench f={f} year={(p.beat.params as Params).fig?.year ?? ""} pose={pose}>
        <group position={[BUILD[0] - (1 - arrive) * 30, BUILD[1], BUILD[2]]} rotation-x={-Math.PI / 2} rotation-z={coil * 0.4} scale={BS}>
          <SafetyPin coil={coil} fold={0} open={0} point={0} cap={0} />
        </group>
        {glint > 0 && (
          <mesh position={[BUILD[0], 0.6, BUILD[2]]} scale={0.6 + glint}>
            <sphereGeometry args={[0.35, 12, 10]} />
            <meshBasicMaterial color="#fff6d8" toneMapped={false} transparent opacity={glint} />
          </mesh>
        )}
        <Pliers at={[BUILD[0] - 14 - (1 - arrive) * 30, 0, BUILD[2] + 1]} yaw={0.1} open={0.1 + 0.15 * Math.sin(f * 0.2)} />
      </Bench>
    </Freeze>
  );
};
export default Coil;
