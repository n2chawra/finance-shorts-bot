// Balance: "वज़न नीचे सरकता है, पुल ऊपर। मोटर बस फ़र्क खींचती है।"
// Cut wide to the whole cut-open tower beside the span's end, top to pier in view, the span a little raised (where Weight
// left it). "वज़न": the counterweight starts sliding down its guide rails with a jolt (it drops and bounces on its ropes, a
// Jolt on the lift) and the span starts to rise. "नीचे": the camera
// pushes in slowly on the whole tower, the sheave turning above. "पुल": in the same frame the span's end outside the
// column rises level by exactly as far as the weight falls (the rope keeps its length), the two passing each other.
// "मोटर": cut to the machine room from above its open side, the motor turning easily and slowly now. "फ़र्क": in to the
// brake drum as the drum winds in its small length and the brake shoes open off it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { CamNow, camPath, Jolt, k01, KS, motion, PambanWorld } from "./props";
import { seaT, TowerSea } from "./shots";

/** where Weight left the span, and where it is nearly up by the motor's close-up */
const LIFT0 = 0.11, AT_MOTOR = 0.86;
const CREEP = 0.0004, EASY = 0.0006;

const WIDE = { pos: [27, 37, 54] as V3, look: [1.5, 19.5, 4] as V3, fov: 46 };
const FALL = { pos: [21, 31, 42] as V3, look: [-0.5, 19, 6.5] as V3, fov: 46 };
/** the machine room from above its open side: the motors, the gearbox and the brake drum, whole */
const MOTOR = { pos: [6.5, 40.5, 8.5] as V3, look: [0, 35, 1.2] as V3, fov: 42 };
const DRUM = { pos: [1.7, 36.5, 1.9] as V3, look: [-0.6, 34.75, 0] as V3, fov: 38 };

const Balance: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const N = p.beat.frames;
  const t = seaT(p.beat.from, f, p.fps);
  const wazan = m.at("वज़न", 1);
  const neeche = Math.max(m.at("नीचे", Math.round(N * 0.16)), wazan + 10);
  const pul = Math.max(m.at("पुल", Math.round(N * 0.34)), neeche + 10);
  const motor = Math.max(m.at("मोटर", Math.round(N * 0.56)), pul + 14);
  const farq = Math.max(m.at("फ़र्क", Math.round(N * 0.76)), motor + 10);
  // the rise: a creep, then a smooth run from "वज़न" that slows to an easy turn by "मोटर"
  const runEnd = Math.max(wazan + 8, motor - 4);
  const bump = (g: number) => (g < wazan || g >= runEnd ? 0 : Math.sin((Math.PI * (g - wazan)) / (runEnd - wazan)) ** 2);
  let bumpSum = 0, base = 0;
  for (let g = 0; g < motor; g++) { bumpSum += bump(g); base += g < wazan ? CREEP : g < runEnd ? EASY * k01(g, wazan, 6) : EASY; }
  const A = Math.max(0, AT_MOTOR - LIFT0 - base) / Math.max(1, bumpSum);
  let lift = LIFT0;
  for (let g = 0; g < f; g++) lift += (g < wazan ? CREEP : EASY * k01(g, wazan, 6)) + A * bump(g);
  // the brake shoes lift clear of the drum on "फ़र्क"
  const brake = 0.35 + 0.65 * k01(f, farq, 10);

  const pose = camPath(f, [
    KS(0, WIDE.pos, WIDE.look, WIDE.fov),
    // one slow push on the whole tower while the weight falls and the span rises in the same frame (cause and effect)
    KS(neeche, FALL.pos, FALL.look, FALL.fov, Math.max(30, motor - neeche)),
    KS(motor, MOTOR.pos, MOTOR.look, MOTOR.fov, 1),
    KS(motor + 2, [6.0, 40.1, 7.8], [0, 35, 1.1], 42, Math.max(8, farq - motor - 2)),
    KS(farq, DRUM.pos, DRUM.look, DRUM.fov, 16),
  ], 22, 0.03, N);
  const close = f >= motor;
  return (
    <PambanWorld f={f} look={pose.look} shadowBox={close ? 8 : 40}>
      <CamNow pose={pose} />
      {/* the counterweight jolts as it starts down on "वज़न" */}
      <Jolt f={f} hit={wazan} amp={0.006}>
        {(j) => <TowerSea lift={Math.min(1, lift + j)} t={t} lock={0} brake={brake} cut />}
      </Jolt>
    </PambanWorld>
  );
};
export default Balance;
