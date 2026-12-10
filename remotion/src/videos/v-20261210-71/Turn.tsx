// Turn: "पर ये मशीन, किडनी का पूरा काम नहीं कर पाती।"
// The same chair. "मशीन": the machine keeps pumping, the camera on it and the chair; "किडनी": the body turns
// see-through, the two grey kidneys; "पूरा": the screen's gauge fills toward full; "नहीं": it stops part of the way
// and waste specks still drift in the blood by the kidneys.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { random } from "remotion";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { KIDNEYS } from "../../three/daylight/dialysis";
import type { V3 } from "../../three/daylight/stage";
import { Cam, camAt, k01, Station, World } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mach = m.at("मशीन", 4);
  const kid = m.at("किडनी", 22);
  const full = m.at("पूरा", 40);
  const not = m.at("नहीं", 56);
  const pose = camAt(f, [
    { at: 0, pos: [0.2, 1.45, 2.2], look: [-0.55, 0.95, 0.2], fov: 44 },
    { at: kid, pos: [0.4, 1.5, 2.3], look: [-0.45, 0.98, 0.1], fov: 44 },
    { at: full, pos: [0.1, 1.65, 2.0], look: [-0.75, 1.25, 0.15], fov: 42 },
    { at: not, pos: [0.35, 1.45, 2.1], look: [-0.45, 1.0, 0.1], fov: 44 },
  ], 18);
  const gauge = 0.1 + 0.5 * k01(f, full, 22);
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={not} at={[MACH_SCREEN[0], MACH_SCREEN[1], MACH_SCREEN[2]]} amt={0.05}>
        <Station f={f + 60} see={0.85 * k01(f, kid, 12)} kidney={0} gauge={gauge} screenLabel="KIDNEY WORK" />
      </Punch>
      {f > not && Array.from({ length: 12 }, (_, i) => {
        const c = KIDNEYS[i % 2]!;
        const k = k01(f, not + i * 1.5, 10);
        const pos: V3 = [c[0] + 0.08 - 0.1 * ((random(`d${i}`) + (f - not) * 0.004) % 1), c[1] + (random(`e${i}`) - 0.5) * 0.12, c[2] + (random(`g${i}`) - 0.5) * 0.1];
        return <mesh key={i} position={pos} scale={0.009 * k}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#f2c41f" toneMapped={false} /></mesh>;
      })}
    </World>
  );
};
const MACH_SCREEN: V3 = [-0.95, 1.45, 0.2];
export default Turn;
