// Payoff: "ऊपर {fact3} घंटे से ज़्यादा का सफ़र, अंदर बस {fact4} मिनट का होगा।"
// "ऊपर" wide on the pass: trucks crawl up the hairpins between the snow walls; "सफ़र" a road sign by the pass road carries the
// hours (params.fig.hours); "अंदर" cut inside the lit tube, a truck running straight through; "बस" close: the blue tunnel sign
// over the lane carries the minutes (params.fig.minutes) as the truck passes under it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { PAINTS, Truck, ZJ, groundAt } from "../../three/daylight/zojila";
import { A, Mountain, Sign, World, glide, k01, view } from "./world";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { hours?: string; minutes?: string } }).fig ?? {};
  const safar = m.at("सफ़र", 48);
  const andar = m.at("अंदर", 62);
  const bas = m.at("बस", 70);
  const inside = f >= andar;
  // the hairpins from the front, trucks crawling up them; on 'सफ़र' the pass's road sign carries the hours; cut on 'अंदर' to
  // the lit tube, a truck running straight; on 'बस' the blue sign over the lane carries the minutes as the truck passes
  const pose = inside
    ? glide(f, [{ f: andar, pose: view(A.signIn!, 1) }, { f: bas - 2, pose: view(A.signInC!, 1), len: 26 }], 0.02)
    : glide(f, [{ f: 0, pose: view(A.hairW!, 1) }, { f: safar - 22, pose: view(A.hairM!, 1), len: 24 }], 0.02);
  const sx = -136, sz = -22;
  return (
    <World f={f} pose={pose}>
      <Mountain t={20 + f / 30} cut={inside ? 1 : 0} trucks={8 + f / 30} cutter={!inside} run={0.6} traffic>
        {!inside && <Sign at={[sx, groundAt(sx, sz) + 4.5, sz]} yaw={0.08} w={16} kind="road" label="ज़ोजिला दर्रा" value={fig.hours ?? ""} k={k01(f, safar - 6, 12)} f={f} hit={safar + 4} />}
        {inside && <group scale={ZJ.K}><Truck at={[10 / ZJ.K - 12 + (f - andar) * 0.3, 0, ZJ.AX / ZJ.K + 1.2]} yaw={0} paint={PAINTS[0]!} lights={0.6} /></group>}
        {inside && <Sign at={[10, 4.4 * ZJ.K, ZJ.AX]} yaw={-0.62} w={5.5 * ZJ.K} kind="tunnel" label="सुरंग से" value={fig.minutes ?? ""} k={k01(f, bas - 6, 10)} f={f} hit={bas + 2} />}
      </Mountain>
    </World>
  );
};
export default Payoff;
