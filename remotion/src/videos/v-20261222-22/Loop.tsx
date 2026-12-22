// Loop: "Mirror or screen: which would you shoot through? Every blink in that eyepiece is the reason. That's why"
// The whole cut-open camera, mirror parked up. "Mirror": it drops back down and the light runs up into the prism.
// "screen": the back screen glows. "blink": the eyepiece blinks dark and bright as the mirror flicks. "eyepiece" (close):
// the camera goes to the eyepiece. "reason": the mirror twitches on its hinge. "why" (close on the mirror): it starts to
// slap up again, landing on the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, dslrPt, Focus, Label3D, TECH } from "../../three/index";
import { A, camKeys, cycle, DslrStage, EyeView, HOOK_CYCLE, IllTag, k01, pulse } from "./props";

/** The camera, as in script.json (on "blink" to the eyepiece, on "reason" to the hook's first framing, so it has
 * landed on the hook's frame 0 before the last frame). */
const CAMS = [{ sec: 0, size: "medium", on: "body" }, { at: "blink", size: "close", on: "finder" }, { at: "reason", size: "close", on: "mirror" }];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mirrorW = m.at("Mirror", m.at("mirror", 10));
  const screen = m.at("screen", 25);
  const shoot = m.at("shoot", 50);
  const through = m.at("through", 64);
  const blink = m.at("blink", 86);
  const eyepiece = m.at("eyepiece", 101);
  const reason = m.at("reason", 119);
  const why = m.at("why", 144);
  const blinkC = f >= blink && f < blink + 16 ? cycle(f, blink, 16).mirror : 0;
  const one = f >= shoot && f < shoot + 18 ? cycle(f, shoot, 18) : { mirror: 0, first: 0, second: 0, expose: 0 };
  const twitch = 0.07 * pulse(f, reason + 4, 6);
  // from "why" the mirror starts up again, easing in, so the last frame is clearly mid-swing, just under the hook's
  // frame-0 angle (the hook's frame 0 is the next step of the same swing)
  const h0 = cycle(0, HOOK_CYCLE.from, HOOK_CYCLE.period).mirror;
  const s0 = Math.min(why + 2, m.end - 12);
  const again = f < s0 ? 0 : h0 * Math.pow(Math.min(1, (f - s0) / Math.max(1, m.end - s0)), 2);
  const toHook = k01(f, s0, Math.max(6, m.end - 1 - s0));
  const mirror = f < mirrorW ? 1 : Math.max(1 - k01(f, mirrorW, 10), blinkC, one.mirror, twitch, again);
  return (
    <DslrStage f={f} hit={[mirrorW, shoot, blink, why]} overlay={<><IllTag /><EyeView view={Math.pow(1 - mirror, 1.2)} k={k01(f, blink, 8)} caption={f < why} /></>}
      cam={{
        mirror, backMode: "live", focus: 1, backGlow: 0.3 + 0.7 * pulse(f, screen + 6, 14), topAsk: true, topBars: 0.3 - 0.2 * toHook,
        mirrorLit: 0.25, ghost: 0.25 * toHook, first: one.first, second: one.second, expose: one.expose, sensorLit: 0.6 * one.expose,
      }}>
      <Camera3D keys={camKeys({ ...p, beat: { ...p.beat, params: { ...p.beat.params, camera: CAMS } } })} seed="v2222-loop" />
      <Label3D at={dslrPt(-40, 32, 0)} offset={[-0.5, 0.8, 0.4]} text="EYEPIECE" start={through} end={why} px={54} color={TECH.amber} />
      <Focus at={f < eyepiece ? A.body!.look : f < why ? A.finder!.look : A.mirror!.look} range={8} />
    </DslrStage>
  );
};
export default Loop;
