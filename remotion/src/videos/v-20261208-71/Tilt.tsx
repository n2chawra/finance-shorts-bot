// Tilt: "पर ढलान पर पैर टेढ़े रहते हैं, तो सीढ़ी सीधी कैसे बने?"
// Down to the sloping belt ("ढलान"), close on a pair of shoes on the slats as the belt carries them ("पैर"), a red tilt
// arc between the sole and a level line ("टेढ़े"), a level ghost step slides in under the shoes ("सीढ़ी"), the shoes
// settle flat on it and the arc turns green ("सीधी").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Shoe, TiltArc } from "../../three/daylight/escalator";
import { Punch } from "../../three/daylight/howrah";
import { Cam, k01, PierSet, rampPoint, rideCam, travelAt } from "./props";
import type { V3 } from "./props";

const A = (25 * Math.PI) / 180;

const Tilt: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const g = p.beat.from + f;
  const pair = m.at("पैर", 16);
  const tedhe = m.at("टेढ़े", 30);
  const seedhi = m.at("सीढ़ी", 50);
  const sidhi = m.at("सीधी", 62);
  // the shoes ride up the belt with it
  const u = 0.8 + (travelAt(g) - travelAt(p.beat.from)) * 0.8;
  const base = rampPoint(u, 0.35);
  const lev = k01(f, sidhi - 6, 12);
  const pitch = A * (1 - lev);
  const lift = 0.06 * lev;
  const shoe: V3 = [base[0], base[1] + lift, base[2]];
  const pose = rideCam(f, shoe, [
    { at: 0, pos: [-1.2, 1.1, 2.4], look: [0.1, 0.1, 0], fov: 42 },
    { at: pair, pos: [-0.25, 0.32, 1.05], look: [0.02, 0.08, 0], fov: 40 },
    { at: tedhe, pos: [-0.1, 0.26, 0.95], look: [0.02, 0.06, 0], fov: 40 },
    { at: sidhi, pos: [-0.5, 0.45, 1.4], look: [0.05, 0.1, 0], fov: 42 },
  ], 14);
  const ghost = k01(f, seedhi - 4, 14);
  return (
    <PierSet g={g} look={pose.look} riders={2}>
      <Cam pose={pose} />
      <Shoe at={shoe} pitch={pitch} side={-1} />
      <Shoe at={[shoe[0] + 0.05, shoe[1] + 0.02, shoe[2]]} pitch={pitch} side={1} />
      <Punch f={f} hit={tedhe + 4} at={[shoe[0] - 0.14, shoe[1] - 0.06, shoe[2] + 0.2]} amt={0.12}>
        <TiltArc at={[shoe[0] - 0.14, shoe[1] - 0.06, shoe[2] + 0.2]} tilt={pitch} k={k01(f, tedhe - 4, 10)} ok={lev} />
      </Punch>
      {ghost > 0.01 && (
        <mesh position={[shoe[0] - 0.6 * (1 - ghost), shoe[1] - 0.04, shoe[2]]}>
          <boxGeometry args={[0.42, 0.06, 0.4]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.55 * ghost} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </PierSet>
  );
};
export default Tilt;
