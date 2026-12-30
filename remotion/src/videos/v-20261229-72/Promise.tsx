// Promise: "तो मदद पीछे छिपी है, पर लौटते वक़्त यही ढलान दुश्मन बनती है।"
// It opens where the slip ended, on the leading engine crossing the viaduct. "पीछे": the camera runs back along the
// train, past the empty wagons, to its far end on the ledge, where three engines push it, exhaust rising (acts).
// "छिपी": the slack runs in: the bankers surge up against the last wagon and each other, couplers bunching with a jolt.
// "लौटते": the camera turns east to the tunnel mouth beyond the falls, where a loaded ore train coming down creeps out
// into the daylight, headlight burning. "ढलान": as its leading engine tips onto the slope its brakes bite, blocks
// glowing, sparks at the leading wheels.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  DD, DOWN_LOCOS, downhill, FallsTrain, FallsWorld, Spray, Sparks, UPHILL, beatCam, beatStart, fA, fP, k01, kick, layout, trackPoint, upHead,
} from "./ghatset";

const DOWN0 = downhill(DOWN_LOCOS, 8);

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const F0 = beatStart(p);
  const pc = m.at("पीछे", 19);
  const ch = Math.max(m.at("छिपी", 27), pc + 6);
  const lt = Math.max(m.at("लौटते", 51), ch + 14);
  const dl = Math.max(m.at("ढलान", 75), lt + 12);
  const head0 = upHead(F0);
  const head = upHead(F0 + f);
  // the slack: the bankers stand a little off until "छिपी", then surge in
  const slack = 0.4 * (1 - k01(f, ch, 8));
  const gap = (i: number) => (i >= 5 ? slack : 0);
  const push = kick(f, ch, 16);
  const vs = UPHILL.map((v, i) => (i >= 6 && v.k === "loco" ? { ...v, smoke: 0.6 + 0.4 * k01(f, pc, 12) + 0.3 * push } : v));
  const at = layout(head, vs, 1, gap);
  const rear = layout(upHead(F0 + pc), UPHILL, 1)[7]!;
  // the ore train coming out of the tunnel from just before "लौटते"
  const dn = Math.max(0, f - (lt - 8));
  const dHead = DD.portal + 9 - (1.6 * dn) / 30;
  // "ढलान": its brakes bite as its leading engine tips onto the slope
  const bite = k01(f, dl, 10);
  const DOWN = DOWN0.map((v) => (v.k === "loco" ? { ...v, brake: 0.25 + 0.7 * bite, smoke: 0.15 } : v));
  const dAt = layout(dHead, DOWN, -1);
  const anchors = {
    lead: fA(trackPoint(head0 - 9, 0, 1.8), [0.45, 0.8, 1], 30),
    // high over the ledge looking down on the bankers at the train's tail, above the forest's crowns (never through them)
    // from the falls side of the line, above the rails, looking out over the valley at the bankers shoving the tail
    rear: fA(trackPoint(rear, 0, 2.4), [0.25, 0.12, -1], 11),
    // from up the ledge west of the portal, along the line (the track corridor has no trees)
    tunnel: fA(trackPoint(DD.portal - 2, 0, 2.5), [-0.9, 0.3, -0.2], 20),
  };
  // cuts on "पीछे" to the tail (a glide back along the train would pass through the forest crowns)
  const pose = beatCam(p, ["lead", "rear!", "tunnel"], anchors);
  return (
    <FallsWorld f={f} pose={pose} forest={0.18} focus={f > lt ? fP(trackPoint(dHead + 8, 0, 2)) : null}>
      <group position={[0, -0.04 * push, 0]}>
        <FallsTrain vs={vs} at={at} dir={1} travel={head - upHead(0)} t={t} hit={ch} />
      </group>
      <FallsTrain vs={DOWN} at={dAt} dir={-1} travel={dHead - DD.portal} t={t} hit={dl} />
      {f > lt - 8 && <Sparks at={trackPoint(dAt[0]! - 8.5, -0.84, 0.25)} t={f} k={0.4 + 0.6 * bite} />}
      {/* "ढलान": the brakes bite: a hot glow and sparks at the leading engine's wheels on both rails */}
      {f > dl - 2 && [-8.5, -4.3, 4.3, 8.5].flatMap((dx) => [-0.84, 0.84].map((nn) => (
        <Spray key={`${dx}${nn}`} at={trackPoint(dAt[0]! + dx, nn, 0.02)} t={t * 1.5} k={bite} r={1.3} n={14} seed={`pm${dx}${nn}`} color="#ff6a10" alpha={1.9} glow />
      )))}
    </FallsWorld>
  );
};
export default Promise;
