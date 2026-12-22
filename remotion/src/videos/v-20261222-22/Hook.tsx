// Hook: "This Canon shoots faster when you can't see through it."
// Frame 0 (flash-forward of "fold"): close on the cut-open Canon's mirror box, both mirrors already mid-swing up, the
// eyepiece dark, a "?" on the top screen. The mirrors keep slapping up and down, the eyepiece blinking with them.
// "Canon": its name writes on over the body. "faster" (medium, the whole body): the slapping quickens and the top
// screen's burst segments tick faster. "see" (close on the eyepiece): the mirror flips up and stays, the eyepiece black.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, dslrPt, Focus, Label3D, TECH } from "../../three/index";
import { A, camKeys, cycle, DslrStage, EyeView, HOOK_CYCLE, IllTag, k01 } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const canon = m.at("canon", 20);
  const faster = m.at("faster", 43);
  const see = m.at("see", 73);
  // slapping from before frame 0 (mid-swing at frame 0), quicker from "faster", parked up from "see"
  const slow = cycle(f, HOOK_CYCLE.from, HOOK_CYCLE.period);
  const quick = cycle(f, faster - 2, 16);
  const c = f < faster ? slow : quick;
  const parked = k01(f, see, 8);
  const mirror = c.mirror * (1 - parked) + parked;
  const shots = f < faster ? Math.floor((f - HOOK_CYCLE.from) / HOOK_CYCLE.period) + 1 : 2 + Math.floor((f - faster + 2) / 16);
  return (
    <DslrStage f={f} hit={[canon, faster]} overlay={<><IllTag /><EyeView view={Math.pow(1 - mirror, 1.2) * (1 - parked)} caption={f >= faster} /></>}
      cam={{
        mirror, first: c.first * (1 - parked), second: c.second * (1 - parked), expose: c.expose * (1 - parked),
        topAsk: true, topBars: Math.min(10, shots) / 10, mirrorLit: 0.25, ghost: 0.25,
        // the view in the eyepiece blinks with every slap, then goes black for good on "see"
        view: Math.pow(1 - mirror, 1.2) * (1 - parked),
      }}>
      <Camera3D keys={camKeys(p)} seed="v2222-hook" />
      <Focus at={f < faster ? A.mirror!.look : f < see ? A.body!.look : A.finder!.look} range={8} />
      <Label3D at={dslrPt(10, 58, 0)} offset={[-0.7, 0.45, 0.3]} text="CANON" sub="flagship DSLR, cut in half" start={canon} end={see + 4} px={70} color={TECH.white} />
      <Label3D at={dslrPt(-40, 32, 0)} offset={[-0.9, 0.9, 0.4]} text="EYEPIECE" start={see + 2} px={54} color={TECH.amber} />
    </DslrStage>
  );
};
export default Hook;
