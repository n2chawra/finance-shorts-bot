// Hook: "Titanic's middle propeller had no steam of its own."
// Frame 0 (flash-forward): close behind the middle propeller, already spinning fast. "Titanic's" (flash, cut): the stern
// from astern and below, the middle propeller behind the rudder, the two big wing propellers either side, the name writing
// on; "middle": the middle propeller lights gold, blurs and spins faster than the two beside it; "steam" (one slow glide):
// the hull turns see-through, the middle shaft lights gold forward from the propeller and ends at nothing, a "?" on its
// empty end; "own": the wing propellers keep turning slowly, the camera holds.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, TITANIC, type CamKey } from "../../three/index";
import { A, AskChip, Flash, IllTag, k01, poseAt, props, Sea, SHAFT_END, STERN_AT } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const name = m.at("titanic", 12);
  const middle = m.at("middle", 24);
  const steam = m.at("steam", 50);
  const flash = f < name;
  const fast = flash ? 1 : k01(f, middle, 14);
  const pr = props(f, fast);
  const see = flash ? 0 : k01(f, steam, 16);
  const open = poseAt(A.mid, 0.5), wide = poseAt(A.stern3q, 1), run = poseAt(A.shaftRun, 1);
  const keys: CamKey[] = [
    { f: 0, ...open, fov: 40 },
    { f: name - 1, pos: [open.pos[0] - 0.6, open.pos[1], open.pos[2] - 0.8], look: open.look, fov: 40 },
    { f: name, ...wide, fov: 40, cut: true },
    { f: Math.max(name + 8, steam - 2), pos: [wide.pos[0] + 1.2, wide.pos[1] + 0.5, wide.pos[2]], look: wide.look, fov: 40 },
    { f: Math.min(m.end - 4, steam + 30), ...run, fov: 40, ease: Easing.inOut(Easing.sin) },
  ];
  return (
    <Freeze frame={f}>
      <Sea f={f} hit={[name, middle, steam]} stern={{ wing: pr.wing, mid: pr.mid, midLit: flash ? 0.5 : 0.9 * k01(f, middle, 8), midBlur: 0.6 * fast, wingLit: 0.15, ghost: 0.7 * see, midShaft: flash ? 0.4 : k01(f, steam + 4, 14), hit: [name, middle] }}
        overlay={<><IllTag /><AskChip f={f} /><Flash f={f} at={name} /></>}>
        <Camera3D keys={keys} seed="v0221-hook" />
        <Focus at={flash ? A.mid.look : f < steam ? A.stern3q.look : A.shaftRun.look} range={24} />
        <Label3D at={[STERN_AT[0] + 14, 10, 6]} offset={[0, 2.0, 0]} text="TITANIC" start={name} end={steam} px={80} color={TECH.white} />
        <Label3D at={SHAFT_END} offset={[0.5, 2.6, 0]} text="?" start={steam + 14} px={120} color={TITANIC.colors.gold} />
      </Sea>
    </Freeze>
  );
};
export default Hook;
