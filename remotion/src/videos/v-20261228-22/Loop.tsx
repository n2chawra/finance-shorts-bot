// Loop: "Swing the engines back up, and it hovers again."
// Low over the desert landing pad at dusk, the same place as the first frame. "swing": both nacelles swing up to point
// at the sky as it slows; "back": the rotors bite, the nose flares and it stops in the air right over the pad; "hovers":
// dust whips up under it as it hangs in the hover; "again": the camera pushes onto the right wingtip engine as it
// sinks low and starts tipping forward: the video's first frame (Hook's hookOpen, HOOK_TILT0).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, LiftJet, SandRing } from "../../three/index";
import { HOOK_ALT, HOOK_LIFT, HOOK_LOW, HOOK_SHOT, HOOK_TILT0, hookOpen } from "./Hook";
import { anchors, Dusk3D, k01, keys, onPod, shot } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const swing = m.at("swing", 2);
  const back = m.at("back", 24);
  const hovers = m.at("hovers", 40);
  const again = m.at("again", 56);
  const tilt = keys(f, [[swing - 2, 0], [back + 6, 90], [again - 2, 90], [p.beat.frames - 1, HOOK_TILT0]]);
  // the pad comes in from ahead and stops under it on "back"
  const padX = keys(f, [[0, 36], [back + 4, 0]]);
  const flare = 0.08 * k01(f, back - 10, 10) * (1 - k01(f, back + 6, 14));
  const A = anchors(90);
  // on "again" it sinks back down to the hook's frame-0 height over the pad
  const alt = keys(f, [[again - 4, HOOK_ALT], [p.beat.frames - 1, HOOK_LOW]]);
  const hubY = onPod(1, 90, 3.55)[1];
  const dust = k01(f, hovers - 4, 12);
  return (
    <Dusk3D f={f} ground={{ kind: "pad", y: -alt, x: padX }} att={{ pitch: flare }}
      jet={{ tilt, gear: 1 }} hit={[back, hovers]}>
      {/* the hook's framing, held while it converts and stops over the pad; on "again" it eases onto the hook's frame 0
          as the Osprey sinks low into its dust, so the last frame is the first */}
      <Camera3D keys={[shot(A.whole!, 0, HOOK_SHOT, { lift: HOOK_LIFT }), shot(A.whole!, Math.min(again - 4, hovers + 8), HOOK_SHOT, { lift: HOOK_LIFT }), hookOpen(p.beat.frames - 1, A)]} seed="v2822-loop" />
      <Focus at={f < again ? A.whole!.look : A.nacelle!.look} range={f < again ? 14 : 7} />
      <SandRing at={[padX, -alt + 0.05, 0]} k={0.9 * dust} f={f} r0={3} r1={18} n={90} />
      {([1, -1] as const).map((sd) => (
        <LiftJet key={sd} at={[onPod(sd, tilt, 3.55)[0], hubY - 0.4, sd * 7.05]} len={hubY + alt - 0.6} r={2.4} k={0.8 * k01(f, back - 2, 12)} f={f} seed={`dw${sd}`} />
      ))}
    </Dusk3D>
  );
};
export default Loop;
