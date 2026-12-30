// Crew: "Its crew climbed aboard in full pressure suits under the drops, and nobody reached for a wrench."
// The same ramp from beside the nose: two crew in gold pressure suits stride in under the wing to the yellow ladder at the
// cockpit; on "climbed" the first goes up it as the second carries a helmet; on "drops" a fresh line of drops runs from a
// seam beside them; on "nobody" the camera goes close on a ground crewman at the forward puddle, who looks at the drip
// and on "wrench" walks on, hands empty (animator, round 1: the crew framed medium where they walk, not the far tail).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { WordCam } from "../../three/index";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { BoardingLadder, PressureSuit, Visitor } from "../../three/daylight/blackbirdramp";
import { camKeys, Jet, k01, lerp, onRamp, RAMP, RampStage, slow } from "./props";

/** the animator's camera (round 1), the same as params.camera */
const CAMS: WordCam[] = [{ sec: 0, size: "wide", on: "ramp" }, { at: "full", size: "medium", on: "crew2" }];

const Crew: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const crew = m.at("crew", 4);
  const climbed = m.at("climbed", 14);
  const drops = m.at("drops", 50);
  const nobody = m.at("nobody", 66);
  const wrench = m.at("wrench", 80);
  const ladderX = onRamp([3.9, 0, 0])[0];
  // the first crewman walks to the ladder, then climbs; the second follows and stops at its foot
  const w1 = k01(f, crew - 10, Math.max(12, climbed - crew + 18));
  const up = k01(f, climbed + 8, 40);
  // at the top he steps across into the cockpit and sinks into his seat: aboard
  const into = k01(f, climbed + 50, 26);
  const x1 = lerp(ladderX - 9, ladderX - 1.2, w1) + up * 0.9;
  const y1 = up * 2.4 - into * 1.0;
  const z1 = lerp(3.0, 0.6, into);
  const x2 = lerp(ladderX - 12, ladderX - 2.6, k01(f, crew, climbed - crew + 30));
  // the ground crewman stands at the forward puddle watching the drips, looks up on "nobody", then walks on, hands empty
  const gx = lerp(4.4, 1.0, k01(f, nobody + 8, 50));
  return (
    <RampStage f={f}>
      <Camera3D keys={slow(camKeys(p, RAMP, CAMS), 36)} seed="v101-crew" />
      <Focus at={f < nobody ? [ladderX - 2, 1.5, 3.6] : [gx, 1.0, 2.4]} range={12} />
      <Jet f={f + 90} at={[0, onRamp([0, 0, 0])[1], 0]} gear drips={0.7 + 0.3 * k01(f, drops, 8)} puddle={0.72} hit={[drops]} />
      <group position={[ladderX, 0, 1.6]} rotation-y={Math.PI / 2}><BoardingLadder h={2.5} /></group>
      <group position={[x1, y1, z1]} rotation-y={-0.5 + 0.5 * into}><PressureSuit walk={w1 < 1 ? f * 0.28 : 0} climb={up} /></group>
      <group position={[x2, 0, 4.2]} rotation-y={-0.4}><PressureSuit walk={x2 < ladderX - 2.7 ? f * 0.28 + 1.3 : 0} helmetInHand /></group>
      <group position={[gx, 0, 2.5]} rotation-y={lerp(Math.PI / 2 - 0.1 - 0.4 * k01(f, nobody - 6, 8), Math.PI - 0.1, k01(f, nobody + 2, 10))}><Visitor coat="#4d5b3a" walk={f > nobody + 8 ? f * 0.25 : 0} /></group>
    </RampStage>
  );
};
export default Crew;
