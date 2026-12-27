// Hook: "IBM's Selectric typewriter has no type arms,"
// Frame 0 (the flash-forward from the Shift beat): close on the type ball inside the cut-open machine, already whirling
// in a blur where an old typewriter's fan of arms would be (the ghost fan fading round it), a finger down on a key and
// a "?" over the empty gap between the key and the ball. "IBM's": the spin brakes and the finger lifts; "Selectric": the
// tag writes on; "typewriter": the camera eases back to the ball, the keys and the gap; "no": the ghost fan flickers up
// round the ball; "arms": it fades and NO ARMS lands on the gap. The next beat (Spin) carries this state on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { keyIndex, Selectric } from "../../three/Selectric";
import { anchors, Ask, camKeys, DeskStage, Finger, GhostFan, k01, LINE0, selectricPoint, SpinBlur } from "./props";

/** The hook's frame-0 spin: radians at frame f (fast at frame 0, braking to `stop` by frame `brake`). */
export function whirl(f: number, brake: number, stop: number, speed = 0.55): number {
  const T = Math.max(1, brake);
  const t = Math.min(f, T);
  // the speed falls linearly to 0 at T
  return stop - (speed * (T - t) * (T - t)) / (2 * T);
}

/** The gap between the keyboard and the ball, where the '?' hangs (world, at the hook's carrier). */
export const GAP: V3 = [-0.2, 1.52, 0.05];
/** The ball's pose the hook leaves for Spin: band 1, turned to column 0. */
export const HOOK_END = { tilt: 1, rotate: 0 } as const;
/** Frame 0's framing: the ball big in the upper middle, the finger down on the top-row key in front of it and the "?"
 * over the gap between them (first_ten.frame0). */
export const HOOK0 = { look: [-0.19, 1.27, 0.06] as V3, dir: [-0.2, 0.9, 1] as V3, d: 4.3 };
/** The key the finger is on at frame 0 (it lifts on "IBM's"). */
export const FIRST_KEY = "5";

/** NO ARMS on the gap (Hook lands it, Spin keeps it until the ball spins). */
export const NoArms: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <Label3D at={[GAP[0], GAP[1] - 0.2, GAP[2]]} offset={[0.3, -0.02, 0.1]} text="NO ARMS" start={start} end={end} px={64} color={TECH.amber} dot={0.015} />
);

/** The camera (mirrored in script.json params.camera): the pull back starts on "Selectric" and glides for about two
 * seconds, landing on the keys and the gap as "no type arms" is said. */
const CAMS: WordCam[] = [{ sec: 0, size: "close", on: "hook0" }, { at: "selectric", size: "medium", on: "front" }];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ibm = m.at("ibm", 16);
  const selectric = m.at("selectric", 37);
  const no = m.at("no", 78);
  const arms = m.at("arms", 98);
  const A: Record<string, CamAnchor> = { ...anchors(), hook0: HOOK0 };
  const brakeEnd = ibm + 14;
  const spin = whirl(f, brakeEnd, HOOK_END.rotate);
  const blur = 1 - k01(f, ibm - 4, 16);
  const fan = (1 - k01(f, ibm, 20)) * 0.9 + Math.max(0, k01(f, no, 6) - k01(f, arms, 14)) * (0.7 + 0.3 * Math.sin(f * 0.9));
  const key = keyIndex(FIRST_KEY);
  const press = 1 - k01(f, ibm + 4, 10);
  const ball = selectricPoint("ball", { carrierX: anchorsX() });
  return (
    <DeskStage f={f}>
      <Camera3D keys={camKeys(p, A, CAMS, 38, 56)} seed="v2722-hook" />
      <Focus at={f < selectric + 10 ? HOOK0.look : A.front!.look} range={f < selectric + 10 ? 0.8 : 2.4} />
      <Selectric f={f} see={0.55} printed={LINE0} lines={3} tilt={HOOK_END.tilt} rotate={spin} pressed={key} press={press} hit={[no, arms]} />
      <SpinBlur at={ball} k={blur} />
      <GhostFan k={fan * 0.8} at={ball} f={f} r={0.85} n={22} color="#aab3bd" />
      <Finger at={selectricPoint("key", { key })} press={press} />
      <Ask at={GAP} start={-30} />
      <Label3D at={[ball[0] - 0.18, ball[1] + 0.18, ball[2]]} offset={[-0.55, 0.32, 0.1]} text="IBM SELECTRIC" sub="electric typewriter" start={selectric} end={no} px={54} color={TECH.white} dot={0.012} />
      <NoArms start={arms + 1} />
    </DeskStage>
  );
};

/** The carrier's place in the hook and the spin (over character LINE0). */
export function anchorsX(): number { return (LINE0 + 0.5) / 72; }
export default Hook;
