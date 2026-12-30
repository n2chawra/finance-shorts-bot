// Pure timing for the 2026-12-30 study-rule piece (Studied12.tsx, How Tech Works): functions of the frame only, so
// the same script draws the same video and the tests can pin them down. 30 fps.
import { Easing } from "remotion";
import { clamp01, cue } from "./core";

const back = Easing.out(Easing.back(1.7));

/** The failure held, then the fix (rule problem-first-mechanism-intro). From `failAt` the broken machine runs in its
 * failure for at least `hold` frames (default 75, 2.5 s): a red pulse once a second and a jitter that never settles.
 * The corrective part spawns on `fixAt`, but never before `failAt + hold`, so the viewer has watched it fail first:
 * it grows in over 12 frames with an overshoot, the red goes in 6 frames and a green flash says it works. */
export function failFixState(frame: number, failAt: number, fixAt: number, hold = 75): {
  fixFrame: number; failing: boolean; red: number; jitter: number; part: number; seen: boolean; ok: number;
} {
  const fixFrame = Math.max(fixAt, failAt + hold);
  const failing = frame >= failAt && frame < fixFrame + 6;
  const into = frame - failAt;
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin((Math.PI * into) / 30));
  const out = frame >= fixFrame ? 1 - clamp01((frame - fixFrame) / 6) : 1;
  const red = failing ? pulse * out * Math.min(1, into / 4) : 0;
  const jitter = failing ? Math.sin(into * 2.9) * 0.025 * out : 0;
  const part = frame < fixFrame ? 0 : cue(frame, fixFrame, 12, back);
  const land = frame - fixFrame - 12;
  const ok = land >= 0 && land < 16 ? 1 - land / 16 : 0;
  return { fixFrame, failing, red, jitter, part, seen: frame >= fixFrame, ok };
}
