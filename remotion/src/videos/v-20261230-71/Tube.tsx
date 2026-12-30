// Tube: "ऐसे ढलानों से बहुत नीचे, {fact1} की सुरंग खुद चुकी है," (cut: the mountain open)
// "ढलानों" wide on the cut mountain: snow slopes on top, the pass road a thin line, deep below a dark tube; "नीचे" the camera
// pushes down through the rock beds toward it; "सुरंग" its lamps run on along the whole length, and at the portal the tunnel's
// own sign carries the length (params.fig.length). The source line shows here (the first beat with a fact).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Truck, PAINTS } from "../../three/daylight/zojila";
import { A, Mountain, Sign, World, glide, k01, view } from "./world";

const Tube: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { length?: string } }).fig ?? {};
  const neeche = m.at("नीचे", 40);
  const sur = m.at("सुरंग", 115);
  const ki = m.at("की", sur - 4);
  // wide on the cut mountain (the slopes, the pass road a thin line on top); on 'नीचे' the camera sinks down the rock beds
  // to the tube and follows it to the portal, where its lamps run on and the tunnel's own sign carries the length
  const pose = glide(f, [
    { f: 0, pose: view(A.blockW!, 1) },
    { f: neeche, pose: view(A.tubeM!, 1), len: 46 },
    { f: Math.max(neeche + 48, ki - 26), pose: view(A.tubeC!, 1), len: 34 },
  ], 0.02);
  return (
    <World f={f} pose={pose} overlay={<SourceLine p={p} y={1290} />}>
      <Mountain t={12 + f / 30} cut={1} lights={0.15 + 0.25 * k01(f, neeche + 30, 20) + 0.6 * k01(f, sur, 24)} cutter={false}>
        {f >= ki - 30 && <group scale={2.5}><Truck at={[-166 / 2.5 - 14 + (f - ki + 30) * 0.22, 0, -2.5 + 1.2]} yaw={0} paint={PAINTS[2]!} lights={0.7} /></group>}
        <Sign at={[-166, 10, -16.2]} yaw={0} w={10} kind="tunnel" label="ज़ोजिला सुरंग" value={fig.length ?? ""} k={k01(f, ki - 6, 14)} f={f} hit={ki + 8} />
      </Mountain>
    </World>
  );
};
export default Tube;
