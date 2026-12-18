// Air: "पर गब्बर ने पहले ही, तीन गोलियाँ लगातार हवा में चलाई थीं।"
// The ravine's rim at noon, boulders behind, a vulture circling over them. "गब्बर": a gloved hand in a khaki sleeve swings
// the revolver up until it points straight at the sky (never at anyone). "तीन": closer: the cylinder turns see-through,
// its brass rounds showing. "हवा": the first shot flashes at the sky, the gun kicks, the vulture veers off. "चलाई": two
// more shots one after the other, each pull turning the drum one hole and emptying it, three puffs of smoke rising.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { GripHand, MuzzleFlash, Revolver, Vulture } from "../../three/daylight/revolver";
import type { V3 } from "../../three/daylight/stage";
import { camAt, FULL, GUN_S, k01, pulls, RimWorld } from "./props";

const G: V3 = [0, 1.5, 0.6];
const Air: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gab = m.at("गब्बर", 14);
  const three = m.at("तीन", 46);
  const air = m.at("हवा", 75);
  const fired = m.at("चलाई", 90);
  // the raise: an arc up from a low, tipped hold, overshooting a little and settling upright
  const r = k01(f, gab - 4, 20);
  const lift = r < 1 ? 1 - Math.pow(1 - r, 3) * Math.cos(r * 2.2) : 1;
  const shots = [air - 7, fired - 7, fired + 6];
  const pp = pulls(f, shots);
  const recoil = shots.reduce((s, x) => { const u = f - (x + 7); return s + (u >= 0 && u < 10 ? Math.sin((u / 10) * Math.PI) * (1 - u / 10) : 0); }, 0);
  const tilt = 0.9 * (1 - lift) + 0.18 * recoil;
  const pos: V3 = [G[0] + 0.1 * (1 - lift), G[1] - 0.32 * (1 - lift) + 0.01 * recoil, G[2]];
  const a = Math.PI / 2 + tilt;
  const muzzle: V3 = [pos[0] - Math.sin(tilt) * 0.152, pos[1] + Math.cos(tilt) * 0.152, pos[2]];
  const loaded = FULL.map((_, i) => !(i <= 2 && f >= shots[i]! + 7));
  const pose = camAt(f, [
    { at: 0, pos: [0.42, 1.68, 1.85], look: [0.08, 1.42, 0.6], fov: 32 },
    { at: three, pos: [0.3, 1.66, 1.42], look: [0.04, 1.5, 0.6], fov: 30 },
  ], 22);
  return (
    <RimWorld f={f} pose={pose} focus={[G[0], G[1] + 0.05, G[2]]}>
      <group position={pos} rotation-z={a} scale={GUN_S}>
        <Revolver t={f} rot={-1 + pp.turn} loaded={loaded} cock={pp.cock} pull={pp.pull} cylO={1 - 0.55 * k01(f, three, 10)} hit={pp.lastFall > 0 ? pp.lastFall : undefined} />
        <GripHand arm={[-3.4, -1.6, 0.6]} squeeze={pp.pull} />
      </group>
      {shots.map((s, i) => <MuzzleFlash key={i} at={muzzle} k={f - s - 7} s={0.16} dir={[0, 1, 0]} />)}
      <Vulture t={f} at={[0.2, 2.0, -5]} r={1.6} veer={k01(f, air, 20)} />
    </RimWorld>
  );
};
export default Air;
