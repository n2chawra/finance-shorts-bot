// Share: "जो दोस्त हर मानसून दूधसागर की रील बनाता है, उसने पीछे के इंजन नहीं गिने।"
// A passenger train crawling across the viaduct in the monsoon. "दूधसागर": at an open coach door a passenger leans out
// with a phone, filming, spray drifting past. "रील": the phone goes up higher and swings round to keep the falls in
// the shot. "पीछे": the camera slides back along the coaches to the end of the train,
// where the banker engines push it, exhaust rising. "इंजन": cut to the hook's frame: close on heaped ore wagons on the
// arches with the white falls pouring behind them; its last frame is the hook's first (the loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  DOWN_LOCOS, downhill, FallsTrain, FallsWorld, FLASH_HEAD, HOOK0, HOOK0_LOOK, Spray, add, beatCam, fA, k01, layout, locos, sub, trackPoint, type Veh,
} from "./ghatset";

const pass = (film: number): Veh[] => [{ k: "loco", smoke: 0.5 }, { k: "coach" }, { k: "coach", door: true, film }, { k: "coach" }, { k: "coach" }, ...locos(3, { smoke: 0.75 })];
const PASS = pass(0);
const ORE = downhill(DOWN_LOCOS);
const S0 = 22, V = 1.3;

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const end = p.beat.frames;
  const ds = m.at("दूधसागर", 41);
  const pc = Math.max(m.at("पीछे", 89), ds + 14);
  const rl = Math.max(m.at("रील", 57), ds + 8);
  const ij = Math.max(m.at("इंजन", 105), pc + 10);
  const headAt = (ff: number) => S0 + (V * ff) / 30;
  const at = layout(headAt(f), PASS, 1);
  const door = layout(headAt(ds), PASS, 1)[2]!;
  const bank = layout(headAt(pc), PASS, 1)[6]!;
  const hookDir = sub(HOOK0.pos, HOOK0.look);
  const anchors = {
    door: fA(trackPoint(door + 9.4, -1.9, 2.3), [0.4, 0.22, 1], 7),
    // the three bankers at the tail, side-on enough to count them, exhaust rising
    bankers: fA(trackPoint(bank - 12, 0, 2), [0.75, 0.4, 1], 36),
    // exactly the hook's first frame at "close" (0.5 × d)
    hook: { look: HOOK0.look, dir: hookDir, d: 2 * Math.hypot(...hookDir) },
  };
  // the bankers stay on screen past "इंजन" (the engines he never counted), then the cut to the hook's frame
  const loop = Math.max(ij + 18, end - 13);
  const pose = beatCam(p, ["door", "bankers", "bankers"], anchors, [{ sec: loop / 30, size: "close", on: "hook", move: "cut" }]);

  if (f >= loop) {
    // the hook's frame: the ore train crawling across the arches, its front reaching the hook's first-frame place
    const head = FLASH_HEAD + (end - 1 - f) / 30;
    const oat = layout(head, ORE, -1);
    const into = k01(f, end - 16, 15);
    return (
      <FallsWorld f={f} pose={{ ...pose, fov: HOOK0.fov }} whatIf={0.6 * into} focus={HOOK0.look}>
        <FallsTrain vs={ORE} at={oat} dir={-1} travel={head - FLASH_HEAD} t={t} />
        <Spray at={add(HOOK0_LOOK, [-6, 2.5, -5])} t={t} k={0.6 + 0.4 * into} r={6} n={12} seed="hkf" />
      </FallsWorld>
    );
  }
  return (
    <FallsWorld f={f} pose={pose} mist={0.6} exposure={1.08} focus={f < pc ? anchors.door.look : null}>
      <FallsTrain vs={pass(k01(f, rl, 14))} at={at} dir={1} travel={headAt(f) - S0} t={t} hit={pc} />
      <Spray at={trackPoint(door + 8, -5, 3)} t={t} k={0.35} r={3} n={10} seed="shs" />
    </FallsWorld>
  );
};
export default Share;
