// Hook: "The V-twenty-two Osprey takes off as a helicopter,"
// Frame 0: close on the right wingtip engine (nacelle, rotor and wingtip filling the frame, dust below), the engine
// already tipping forward: the swing the video is about. On "Osprey" it swings back up to the hover as the camera eases
// back to the whole aircraft over the pad and its tag writes on; a small dip before "takes", then it climbs straight up,
// the pad dropping away; "helicopter": both rotors' tip paths light and a "?" lands on the wing patch where a dark bar
// spins (it stays until the Shaft beat opens the wing). Turns carries this state on; Loop ends on this frame 0.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, LiftJet, SandRing, TECH, type CamAnchor } from "../../three/index";
import { anchors, Ask, BAR_Q, Dusk3D, k01, keys, onPod, patchSee, shot } from "./props";

/** The height the hook ends at (wheels above the pad) and the frame-0 lunge. */
export const HOOK_ALT = 8;

/** The hook's framing: the whole Osprey from the front right, a little above (Turns opens on the same). */
export const HOOK_SHOT = 0.86;
/** Frame 0: the wheels hang just off the pad, in the thick of its dust. */
export const HOOK_LOW = 1.1;
/** Frame 0: the right wingtip engine close (nacelle, rotor and wingtip filling the frame), already swinging forward. */
export const HOOK_TILT0 = 84;
export const hookOpen = (f: number, A: Record<string, CamAnchor>) => shot(A.nacelle!, f, 0.82, { yaw: -0.08, lift: 1.5 });
/** The hook camera sits this much higher than the anchor, so both rotor discs read as wide spinning ellipses. */
export const HOOK_LIFT = 7;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const osprey = m.at("osprey", 30);
  const takes = m.at("takes", 46);
  const heli = m.at("helicopter", 70);
  // frame 0 the right engine is already tipping forward (the flash-forward of the swing); on "osprey" it swings back
  // up to the hover as the camera eases back to the whole aircraft
  const tilt = keys(f, [[0, HOOK_TILT0], [osprey - 2, 66], [osprey + 30, 90]]);
  // from frame 0 it hangs low in its dust, bobbing; a small dip before "takes" (anticipation), then the climb
  const alt = keys(f, [[0, HOOK_LOW], [takes - 6, HOOK_LOW + 0.4], [takes, HOOK_LOW], [heli, HOOK_ALT + 0.6], [heli + 14, HOOK_ALT]]);
  const A = anchors(90);
  const hubY = onPod(1, tilt, 3.55)[1];
  const dust = 1 - 0.5 * k01(f, takes, 30);
  const patch = k01(f, osprey + 4, 12);
  // "helicopter": both rotors' tip paths light round their huge discs, then fade
  const ring = 0.9 * k01(f, heli - 2, 8) * (1 - k01(f, heli + 18, 14));
  // close on the right engine with a slight creep in, then on "osprey" one ease back to the whole aircraft, held
  const cam = [hookOpen(0, A), { ...hookOpen(osprey - 2, A), pos: shot(A.nacelle!, 0, 0.76, { yaw: -0.08, lift: 1.5 }).pos }, shot(A.whole!, osprey + 34, HOOK_SHOT, { lift: HOOK_LIFT })];
  return (
    <Dusk3D f={f} ground={{ kind: "pad", y: -alt, x: 0 }} att={{ roll: 0.015 * Math.sin(f / 11) }}
      jet={{ tilt, gear: 1, wingSee: patchSee(patch), shaft: true, shaftSpin: f * 0.45, ringR: ring, ringL: ring, ringColor: TECH.amber }} hit={[osprey, takes]}>
      <Camera3D keys={cam} seed="v2822-hook" />
      <Focus at={f < osprey + 12 ? A.nacelle!.look : A.whole!.look} range={f < osprey + 12 ? 7 : 14} />
      <SandRing at={[0, -alt + 0.05, 0]} k={dust} f={f + 40} r0={3} r1={18} n={90} />
      {([1, -1] as const).map((sd) => (
        <LiftJet key={sd} at={[onPod(sd, tilt, 3.55)[0], hubY - 0.4, sd * 7.05]} len={hubY + alt - 0.6} r={2.4} k={0.8} f={f + (sd > 0 ? 0 : 9)} seed={`dw${sd}`} />
      ))}
      <Label3D at={[6.5, 3.2, 0.9]} offset={[1.2, 3.4, 1.5]} text="V-22 OSPREY" sub="tiltrotor" start={osprey + 8} end={heli - 4} px={58} color={TECH.white} dot={0.05} />
      <Ask at={BAR_Q} start={heli + 2} px={100} />
    </Dusk3D>
  );
};
export default Hook;
