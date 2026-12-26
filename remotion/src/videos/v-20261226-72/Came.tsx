// Came: "पर जिसने बाढ़ को बाँटा, वो उसी बाढ़ में बहकर पहाड़ से आया था।"
// A cut up the valley above the town, the same night. "जिसने": the camera rises backward up the flooded valley floor,
// away from the temple, the brown water pouring past under it toward the town. "बाँटा": looking back down the valley,
// the '?' still hangs over the parting point behind the far temple. "बहकर": down close over the water: rocks of every
// size tumble in it, rolling end over end down the slope toward the camera. "पहाड़": the camera tilts up the valley to
// the dark mountain where the water and the rocks come from, the glacier and the burst lake below the peaks, lightning
// behind them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, flashAt, floorBase, FlowArrows, k01, KedarWorld, Lightning, motion, Query, Spray, SprayVeil } from "./props";
import { frontFor, KedarSet, KW, SHILA_SPLIT, sweep, Tumbler, WIDE } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const PART_AT: V3 = [0, 4, -30];
const FLOOD = { front: frontFor(720), split: SHILA_SPLIT, level: 6, debris: 1, boulders: 1 };
const at = (x: number, h: number, z: number): V3 => [x, floorBase(z) + h, z];
/** the rocks in the water upstream of the camera at "बहकर" (seed, size, where across, where they start) */
const ROCKS = [
  { seed: "c1", size: 5.2, x: -9, z: -500, v: 0.85, drift: 0.03 },
  { seed: "c2", size: 4.6, x: 2, z: -512, v: 0.95, drift: -0.02 },
  { seed: "c3", size: 8.5, x: -4, z: -545, v: 0.8, drift: 0.01 },
  { seed: "c4", size: 4.0, x: -14, z: -490, v: 1.05, drift: 0.03 },
  { seed: "c5", size: 4.2, x: 6, z: -528, v: 0.9, drift: -0.03 },
  { seed: "c6", size: 3.6, x: 1, z: -495, v: 1.1, drift: 0 },
];

const Came: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const jisne = m.at("जिसने", 11);
  const banta = Math.max(m.at("बाँटा", 35), jisne + 12);
  const bahkar = Math.max(m.at("बहकर", 75), banta + 14);
  const pahad = Math.max(m.at("पहाड़", 83), bahkar + 6);
  const pose = camPath(f, [
    // just up the valley from the temple, low over the water, looking back down at it
    KW(0, at(-30, 45, -150), [0, 12, -10], 44),
    // rising backward up the valley, the water pouring toward the town under the camera
    KW(jisne, at(-40, 120, -330), [0, 10, -40], 44, Math.max(20, banta - jisne + 6)),
    // down close over the water, looking up the slope at the rocks coming
    KW(bahkar - 6, at(-14, 11, -452), at(-4, 2, -515), 44, 12),
    // the tilt up to the mountain the water comes from
    KW(pahad - 2, at(-40, 520, 160), [0, 200, -1050], 50, Math.max(24, end - pahad - 6)),
  ], 22, 0.02, end);
  const camM: V3 = [pose.pos[0] / WIDE, pose.pos[1] / WIDE, pose.pos[2] / WIDE];
  const dist = Math.hypot(camM[0] - PART_AT[0], camM[1] - PART_AT[1], camM[2] - PART_AT[2]);
  const bolts = [pahad + 8];
  // the rocks come into the close view as the camera drops to the water
  const tr = bahkar - 22;
  return (
    <KedarWorld f={f} look={pose.look} night={1} s={WIDE} flash={flashAt(f, bolts)} shadowBox={10}>
      <CamNow pose={pose} />
      <KedarSet f={f + 290} s={WIDE} night={1} rain={0.85} flood={FLOOD} gone={sweep(SHILA_SPLIT, -400, -300)(f)} rainAt={[0, floorBase(-400) + 40, -400]} rainBox={[300, 120, 400]}>
        <SprayVeil t={f + 241} at={PART_AT} k={1} s={24} />
        {/* "बाँटा": the '?' over the parting point, seen from up the valley */}
        <Query at={[PART_AT[0], PART_AT[1] + 26 + 0.04 * dist, PART_AT[2]]} k={1 - k01(f, bahkar - 10, 10)} s={0.07 * dist * (1 + 0.3 * k01(f, banta, 8))} t={f} hit={banta} />
        {/* "बहकर": the same '?' rides on the biggest rock coming down the flood: the thing that will split it */}
        {(() => {
          const r = ROCKS[2]!, d = f - tr, x = r.x + r.drift * d, z = r.z + r.v * d;
          const qd = Math.hypot(camM[0] - x, camM[1] - (floorBase(z) + 10), camM[2] - z);
          return <Query at={[x, floorBase(z) + 6 + r.size * 1.3, z]} k={k01(f, bahkar - 6, 8) * (1 - k01(f, pahad + 10, 10))} s={0.12 * qd} t={f} hit={bahkar} />;
        })()}
        {/* the way the water runs: chevrons streaming down the valley from the mountain toward the far temple */}
        {[-26, 0, 26].map((x, j) => (
          <FlowArrows key={x} f={f + j * 11} path={[-680, -560, -440, -320, -200, -90].map((z) => [x * (1 + z / -900), floorBase(z) + 6.5, z] as V3)}
            k={k01(f, jisne - 4, 20)} n={9} s={10} speed={0.01} lift={1} />
        ))}
        {/* each rock slams back into the water as it tumbles: a brown splash on its way down the slope */}
        {ROCKS.flatMap((r, j) => [0, 1].map((n) => {
          const h = bahkar - 14 + j * 4 + n * 16, d = h - tr;
          return <Spray key={`${r.seed}${n}`} f={f} at={[r.x + r.drift * d, floorBase(r.z + r.v * d) + 6, r.z + r.v * d]} hit={h} s={r.size * 0.1} len={26} color="#5e4f40" />;
        }))}
        {ROCKS.map((r) => <Tumbler key={r.seed} f={f} seed={r.seed} size={r.size} x0={r.x} z0={r.z} t0={tr} v={r.v} drift={r.drift} flood={FLOOD} />)}
        <Lightning f={f} hits={bolts} at={[-120, 1150, -1380]} len={780} width={8} seed="came" />
      </KedarSet>
    </KedarWorld>
  );
};
export default Came;
