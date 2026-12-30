// Runaway: "ब्रेक ज़रा कमज़ोर हों, तो वो झरने के सामने बेकाबू हो जाए।"
// On the ghat, riding beside the loaded train's leading engine as it rolls down. "ब्रेक": close on its leading wheel:
// the brake block clamped on the tread, glowing hot as it holds. "कमज़ोर" (what-if, the light goes cool): the blocks
// let go, the wheel turns faster and faster, the train gathering speed. "झरने": the runaway pulls away from the camera,
// the freed wheels a blur. "बेकाबू": a flash cut to the falls: the loaded
// train races down across the arches in front of the white water (harm); then the what-if runs back in plain sight:
// the train rewinds up the line, the light warms, and it crawls across again, its brakes glowing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  DOWN_LOCOS, FallsTrain, FallsWorld, GhatSet, GhatTrain, GhatWorld, Spray, add, beatCam, downhill, fA, gw, k01, layout, shake, shift, trackPoint, type Veh,
} from "./ghatset";

const BASE = downhill(DOWN_LOCOS, 12);
const withBrake = (b: number): Veh[] => BASE.map((v) => (v.k === "loco" ? { ...v, brake: b, smoke: 0.15 } : v));

const Runaway: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const br = m.at("ब्रेक", 9);
  const kz = Math.max(m.at("कमज़ोर", 25), br + 10);
  const jh = Math.max(m.at("झरने", 55), kz + 10);
  const bk = Math.max(m.at("बेकाबू", 81), jh + 10);

  if (f < bk) {
    // the ghat: the loaded train rolling down, its leading engine's brakes holding, then letting go
    const runAt = (ff: number) => { const s = ff / 30, a = Math.max(0, ff - kz) / 30; return 2.2 * s + 1.6 * a * a; };
    const run = runAt(f);
    const head = 40 - run;
    const brake = 1 - k01(f, kz, 8);
    const vs = withBrake(brake);
    const at = layout(head, vs, -1);
    const cx0 = layout(40 - runAt(0), vs, -1)[0]!;
    const anchors = {
      lead: { look: gw([cx0 - 2, 2.2, 0]), dir: [0.35, 0.18, 1] as [number, number, number], d: 16 },
      // the whole leading bogie: the block on the tread, the wheel, the rail, the engine's skirt above
      shoe: { look: gw([cx0 - 6.5, 1.4, 0.84]), dir: [0.5, 0.2, 1] as [number, number, number], d: 20 },
    };
    // the camera rides with the leading wheel until "झरने", then the runaway pulls away from it
    const ride = layout(40 - runAt(Math.min(f, jh)), vs, -1)[0]! - cx0;
    const pose = shift(beatCam(p, ["lead", "shoe", "shoe"], anchors), gw([ride, 0, 0]));
    return (
      <GhatWorld f={f} pose={pose} whatIf={k01(f, kz - 4, 10)} focus={f > br - 4 && f < jh ? add(anchors.shoe.look, gw([ride, 0, 0])) : null}>
        <GhatSet t={t}>
          <GhatTrain vs={vs} at={at} dir={-1} travel={-run} t={t} hit={kz} />
          {/* "ब्रेक": the blocks hot on the treads while they hold; on "कमज़ोर" the glow dies as they let go */}
          {brake > 0.05 && [-8.45, -4.2].map((dx) => (
            <Spray key={dx} at={[at[0]! + dx, 0.35, 0.95]} t={t * 1.4} k={brake} r={1.1} n={14} seed={`rwb${dx}`} color="#ff6a10" alpha={1.8} glow />
          ))}
        </GhatSet>
      </GhatWorld>
    );
  }

  // the falls: racing across the arches, then the what-if runs back
  const u = f - bk;
  const fwd = (12 * Math.min(u, 30)) / 30;
  const back = k01(u, 32, 22);
  const crawl = (Math.max(0, u - 54) * 0.9) / 30;
  const run = fwd * (1 - back) + crawl;
  const head = -26 - run;
  const wi = 1 - k01(u, 34, 22);
  const vs = withBrake(back * 0.6);
  const at = layout(head, vs, -1);
  const flash = u < 4 ? 1 - u / 4 : 0;
  // a jolt while it races (the harm), easing out as the what-if runs back
  const pose = shake(beatCam(p, ["bridge", "bridge", "bridge"], { bridge: fA(trackPoint(-14, 0, 2), [0.2, 0.75, 1], 30) }), f, (1 - k01(u, 26, 10)), 0.025);
  return (
    <FallsWorld f={f} pose={pose} whatIf={wi} mist={0.5} exposure={1.04 * (1 + 0.4 * flash)}>
      <FallsTrain vs={vs} at={at} dir={-1} travel={-run} t={t} hit={bk + 32} />
      <Spray at={trackPoint(head + 30, -3, 4)} t={t} k={wi} r={7} n={10} seed="rw" />
      {/* racing: grit and spray thrown up off the wheels of the runaway engines */}
      {[0, 1, 2].map((i) => <Spray key={i} at={trackPoint(at[i]!, 0, 0.3)} t={t * 1.6} k={wi} r={2.2} n={8} seed={`rwr${i}`} color="#d9d4c8" alpha={0.55} />)}
    </FallsWorld>
  );
};
export default Runaway;
