// Why: "किडनी खून छानती है। वो रुक जाए, तो ये मशीन छानती है।"
// The same chair; "किडनी": the body turns see-through and two kidneys glow at the small of the back; "छानती":
// blood beads run through them and leave clean; "रुक": they go grey, the beads stall and yellow waste piles up;
// "मशीन": the camera swings to the machine, its screen lights and the pump starts, blood running out to it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { KIDNEYS, Line } from "../../three/daylight/dialysis";
import type { V3 } from "../../three/daylight/stage";
import { random } from "remotion";
import { BODY_MED, Cam, camAt, k01, MACHINE_MED, Station, VEN, World } from "./props";

const Why: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kid = m.at("किडनी", 4);
  const filt = m.at("छानती", 22);
  const stop = m.at("रुक", 46);
  const mach = m.at("मशीन", 72);
  const pose = camAt(f, [
    { at: 0, pos: [1.2, 1.35, 1.9], look: [-0.25, 0.85, 0.3], fov: 42 },
    { at: kid, ...BODY_MED },
    { at: stop, pos: [0.25, 1.35, 1.45], look: [-0.2, 0.86, 0.05], fov: 40 },
    { at: mach, ...MACHINE_MED },
  ], 18);
  const see = k01(f, kid, 12);
  const working = 1 - k01(f, stop, 10);
  const run = k01(f, mach, 14);
  // the blood's path through each kidney: in from the body, through, out clean
  const paths: V3[][] = KIDNEYS.map((c) => [[c[0] + 0.12, c[1] + 0.06, c[2]], [c[0] + 0.02, c[1] + 0.02, c[2]], [c[0] - 0.02, c[1] - 0.03, c[2]], [c[0] - 0.12, c[1] - 0.08, c[2]]]);
  // the beads move only while the kidneys work
  const flowT = f < stop ? f : stop + (f - stop) * 0.05;
  return (
    <World f={f} look={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={stop} at={KIDNEYS[0]!} amt={0.05}>
        <Station f={f} see={see * 0.9} kidney={working} art={run} ven={run * 0.4} drain={0} pumpSpeed={0.12 * run} screenOn={run} gauge={0.05} />
      </Punch>
      {see > 0.2 && paths.map((pts, i) => <Line key={i} pts={pts} t={flowT} color={VEN} tint="#f7d9dc" r={0.009} n={10} speed={0.02} fill={k01(f, filt - 6, 14)} seed={`k${i}`} />)}
      {see > 0.2 && Array.from({ length: 22 }, (_, i) => {
        const k = k01(f, stop + i * 0.9, 10);
        if (k <= 0) return null;
        const c = KIDNEYS[i % 2]!;
        const pos: V3 = [c[0] + 0.1 - random(`w${i}`) * 0.06, c[1] + 0.05 + (random(`v${i}`) - 0.5) * 0.08, c[2] + (random(`u${i}`) - 0.5) * 0.06];
        return <mesh key={i} position={pos} scale={0.008 * k}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#f2c41f" toneMapped={false} /></mesh>;
      })}
    </World>
  );
};
export default Why;
