// Escape: "इसलिए बगल में दूसरी सुरंग है, सिर्फ़ बचकर निकलने को।"
// "बगल" at the right face, where the cut shows the main tube: the cross-passage door in its wall, smoke drifting past;
// "दूसरी" the camera pulls back through the rock: a second, smaller tube runs right beside the main one; "बचकर" close on the
// passage as the people walk through it into the clean air of the escape tube; then the smoke thins away.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Person } from "../../three/daylight/models";
import { ZJ } from "../../three/daylight/zojila";
import { A, Mountain, TunnelFire, World, glide, k01, view, type V3 } from "./world";

const Escape: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bagal = m.at("बगल", 16);
  const doosri = m.at("दूसरी", 36);
  const bach = m.at("बचकर", 71);
  const clear = k01(f, m.end - 18, 16);
  // the door swings open on 'बगल'; the people walk through the passage from 'दूसरी' on, one after another
  const door = k01(f, bagal - 4, 14);
  const go = (i: number) => k01(f, doosri + 14 + i * 10, 50);
  // the cross passage at the right face runs from the main tunnel (z = AX - 5) to the escape tube (z = EXZ + 2.75)
  const K = ZJ.K;
  const z0 = ZJ.AX / K - 4.2, z1 = ZJ.EXZ / K + 1.2;
  const pose = glide(f, [
    { f: 0, pose: view(A.door!, 1) },
    { f: doosri - 4, pose: view(A.face!, 1.9), len: 30 },
    { f: bach - 6, pose: view(A.face!, 1.05), len: 26 },
  ], 0.02);
  void door;
  return (
    <World f={f} pose={pose} hit={bach}>
      <Mountain t={18 + f / 30} cut={1} traffic={false} cutter={false}>
        <group scale={K}>
          <TunnelFire at={[ZJ.X / K - 30, 0, ZJ.AX / K + 1.2]} t={2 + f / 30} k={1 - clear} />
          {[0, 1, 2].map((i) => {
            const k = go(i);
            const walking = k > 0 && k < 1;
            const ph = f * 0.5 + i * 2;
            const sw = walking ? Math.sin(ph) * 0.28 : 0.04 * Math.sin(f * 0.1 + i);
            const feet: V3 = [ZJ.CP / K + 1.4 + i * 0.75, walking ? Math.abs(Math.sin(ph)) * 0.04 : 0, z0 + 0.4 - i * 0.2 + (z1 - z0) * k];
            return <Person key={i} feet={feet} yaw={-Math.PI / 2} lean={walking ? 0.2 : 0.06} shirt={["#7a3b2e", "#2f4f7a", "#5d6b3a"][i]}
              hands={[[feet[0] + 0.3, 1.0, feet[2] - 0.2 + sw], [feet[0] - 0.3, 1.0, feet[2] - 0.2 - sw]]} />;
          })}
        </group>
      </Mountain>
    </World>
  );
};
export default Escape;
