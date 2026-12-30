// Fire: "पर पहाड़ के इतने अंदर कोई ट्रक जल उठे, तो लोग भागें कहाँ?" (what-if)
// "पहाड़" wide: the whole mountain cut open, the tube a thin line deep inside it; "जल" the camera pushes into the tube: a
// stopped truck's cab catches fire, smoke rolling along the crown both ways (harm); "भागें" people out of their cars stand in
// the long tube with the smoke ahead and behind.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Person } from "../../three/daylight/models";
import { Truck, PAINTS, ZJ } from "../../three/daylight/zojila";
import { A, Mountain, TunnelFire, World, glide, k01, view, type V3 } from "./world";

/** inside the tunnels' own drawing scale (zojila.tsx draws them ZJ.K times their size): inner metres */
export const FIRE_X = 22 / ZJ.K;
export const LANE_Z = ZJ.AX / ZJ.K + 1.2;
/** people out of their stopped cars behind the fire; on `go` frames they turn and run from it toward -x */
export const Walkers: React.FC<{ f: number; go: number }> = ({ f, go }) => (
  <>
    {[0, 1, 2, 3].map((i) => {
      const run = Math.max(0, go - i * 3);
      const x = FIRE_X - 7 - i * 1.6 - run * 0.11;
      const z = LANE_Z - 0.4 + (i % 2) * 1.2 - 0.6;
      const ph = f * (run > 0 ? 0.55 : 0.12) + i;
      const sw = Math.sin(ph) * (run > 0 ? 0.32 : 0.06);
      const bob = run > 0 ? Math.abs(Math.sin(ph)) * 0.06 : 0;
      const feet: V3 = [x, bob, z];
      return <Person key={i} feet={feet} yaw={run > 0 ? Math.PI : 0.3 * (i % 2 ? 1 : -1)} lean={run > 0 ? 0.28 : 0.05} shirt={["#7a3b2e", "#2f4f7a", "#5d6b3a", "#8a6d2e"][i]}
        hands={run > 0 ? [[x - 0.2 + sw, 1.05, z - 0.3], [x - 0.2 - sw, 1.05, z + 0.3]] : [[x + 0.15, 1.35 + 0.1 * Math.sin(f * 0.2 + i), z - 0.25], [x + 0.1, 0.95, z + 0.3]]} />;
    })}
  </>
);

const Fire: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const andar = m.at("अंदर", 30);
  const jal = m.at("जल", 68);
  const bhag = m.at("भागें", 94);
  const pose = glide(f, [
    { f: 0, pose: view(A.blockW!, 1) },
    { f: Math.max(4, andar - 16), pose: view(A.fireW!, 1), len: 34 },
    { f: jal - 4, pose: view(A.fireM!, 1), len: 26 },
    { f: bhag - 4, pose: view(A.runM!, 1), len: 24 },
  ], 0.03);
  // the engine smokes from 'अंदर', catches on 'जल'
  const smoke = k01(f, andar, 20);
  return (
    <World f={f} pose={pose} hit={jal + 2}>
      <Mountain t={16 + f / 30} cut={1} traffic={false} cutter={false}>
        <group scale={ZJ.K}>
          <Truck at={[FIRE_X, 0, LANE_Z]} yaw={0} paint={PAINTS[2]!} lights={0.5} />
          <TunnelFire at={[FIRE_X + 2.5, 0, LANE_Z]} t={f < jal ? 0.4 + (f - andar) / 90 : 0.6 + (f - jal) / 30} k={f < jal ? 0.25 * smoke : 0.25 + 0.75 * k01(f, jal, 10)} />
          {f >= andar && <Walkers f={f} go={f - bhag} />}
        </group>
      </Mountain>
    </World>
  );
};
export default Fire;
