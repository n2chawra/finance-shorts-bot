// Promise: "तो रोटी मशीन बनाती है, पर फुलाती है आटे में छिपी एक चीज़।"  The same kitchen (match), the line running.
// From wide on the whole line, "मशीन": the camera glides along it from the dough end to the oven, belts moving.
// "फुलाती": the oven's three gull-wing doors lift, showing the blue flames under the moving plates. "छिपी": close on the
// oven's exit and the puffing mesh: a roti there only starts to swell as the beat ends (first_ten.on_screen, unanswered).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { HeatGlow, LangarWorld, k01 } from "./langarset";
import { A, Kitchen, shot } from "./shots";

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 9 + f / 30;
  const fula = m.at("फुलाती", 40);
  const chhi = Math.max(m.at("छिपी", 66), fula + 10);
  const pose = shot(p, f, ["line", "oven", "exit"]);
  // the oven's doors lift as the camera arrives on it ("मशीन"), so the flames are already showing on "फुलाती"
  const cut = k01(f, Math.min(fula, m.at("मशीन", 20) + 8), 22);
  // the swelling starts on "छिपी" and is still small when the beat ends
  const puff = 0.05 + 0.3 * k01(f, chhi, Math.max(20, m.end - chhi));
  return (
    <LangarWorld f={f} pose={pose} focus={f >= chhi ? A.exit!.look : null}>
      <Kitchen t={t} lt={t + 13} line={{ cut, puff, fill: 0.85 }}>
        {/* "फुलाती": heat rolls out of the opened oven, the flames lighting the plates */}
        <HeatGlow at={[0.4, 1.0, 0.75]} f={f} hit={fula} k={cut * 0.5} />
      </Kitchen>
    </LangarWorld>
  );
};
export default Promise;
