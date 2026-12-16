// Loop: "Slowing down to land, the lift slides forward again, so the fuel runs back to the front, ready to move all
// over again."
// The hero view, the dusk coming back. "Slowing": the shock cone falls away and the clouds below slow; "land": the nose
// droops for landing; "forward": the blue lift line slides forward along the wing; "fuel": the skin turns see-through
// and the fuel races back up the belly from the tail; "front": the front tanks fill and glow; "ready": the nose comes
// back up and the pumps light; "again": the camera eases back to the hook's first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CONC, Focus, Label3D, type CamKey } from "../../three/index";
import { SIDE, IllTag, k01, LiftBar, pose, pulse, Sky } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const slow = m.at("slowing", 11);
  const land = m.at("land", 34);
  const fwd = m.at("forward", 75);
  const fuel = m.at("fuel", 111);
  const front = m.at("front", 142);
  const ready = m.at("ready", 159);
  const again = m.at("again", 194);
  const lx = CONC.liftSuper + (CONC.liftSub - CONC.liftSuper) * k01(f, fwd, 26);
  const fov = 38;
  // one move: a slight push while the lift slides, then back out to the hook's opening frame on "again"
  const keys: CamKey[] = [
    { f: 0, ...pose(SIDE.look, SIDE.dir, SIDE.d), fov },
    { f: fwd - 4, ...pose(SIDE.look, SIDE.dir, SIDE.d), fov },
    { f: fwd + 30, ...pose([0.4, -0.4, 0], SIDE.dir, SIDE.d * 0.86), fov },
    { f: again - 18, ...pose([0.4, -0.4, 0], SIDE.dir, SIDE.d * 0.86), fov },
    { f: Math.min(m.end - 1, again + 14), ...pose(SIDE.look, SIDE.dir, SIDE.d + 0.8), fov },
  ];
  const droop = k01(f, land, 18) * (1 - k01(f, ready, 20));
  return (
    <Freeze frame={f}>
      <Sky f={f} hit={[slow, land, fwd, fuel, front, ready]} runway={f * 0.35} pitch={-0.03 + 0.05 * k01(f, ready, 24)} speed={1.4 - 0.6 * k01(f, slow, 40)}
        plane={{ see: k01(f, fuel - 10, 12), shock: 0.4 * (1 - k01(f, slow, 16)), droop, flow: k01(f, fuel, 8), dir: -1, dotR: 0.12,
          front: 0.15 + 0.85 * k01(f, fuel + 10, front - fuel + 10), rear: 0.9 - 0.82 * k01(f, fuel, front - fuel + 20), frontPumps: k01(f, ready, 6) * (0.7 + 0.3 * pulse(f, ready + 6, 8)),
          rearN: f > fuel && f < ready ? 4 : 0, burn: 0.6 - 0.2 * k01(f, slow, 30) }}
        inPlane={<LiftBar x={lx} k={1 - k01(f, fuel + 6, 14)} lit={pulse(f, fwd + 10, 12)} f={f} />}
        overlay={<IllTag />}>
        <Camera3D keys={keys} seed="v1622-loop" />
        <Focus at={[0, 0, 0]} range={10} />
        <Label3D at={[(CONC.front[0] + CONC.front[1]) / 2, 0, 0.3]} offset={[0, 0.2, 2.4]} text="FRONT TANKS" start={front} end={again} px={56} color={CONC.colors.fuel} />
      </Sky>
    </Freeze>
  );
};
export default Loop;
