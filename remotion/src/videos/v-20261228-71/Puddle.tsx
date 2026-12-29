// Puddle: "सड़क पर भाप को खुली हवा मिलती है, और एक चिंगारी काफ़ी है।"  On the same street, from the patch under the jet.
// "सड़क": close and low on the road: the wet patch spreads out across the tarmac toward a scooter standing a few metres off,
// its rider beside it. "हवा": a shimmer of vapour rises off the patch into the open air, wavering, leaning on the breeze
// toward the scooter's hot silencer. "चिंगारी": one tiny spark glints at the silencer's tip at the edge of the haze, and the
// camera pulls back: the car, the patch, the scooter, the people standing away down the street. No fire.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, CK, HOLE, JET_LAND, k01, lerp, ParkedCar, Person, PetrolJet, Puddle as Patch, restHands, Shimmer, SKIN_JET, Spark, StreetSet, TankWorld, type V3 } from "./tankset";

/** the scooter in the street for this beat and its silencer's tip (tankstreet's Scooter: silencer at local -0.69, 0.24, 0.23) */
const SCOOT: V3 = [-3.3, 0, 2.45];
// (2026-12-28: the scooter turned round so its hot silencer faces the patch and the spark is seen, not hidden behind it)
const SYAW = Math.PI;
const TIP: V3 = [SCOOT[0] + 0.69, 0.24, SCOOT[2] - 0.23];
const RIDER: V3 = [SCOOT[0] - 0.25, 0, SCOOT[2] - 0.62];

const Puddle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sadak = m.at("सड़क", 6);
  const hawa = Math.max(m.at("हवा", 40), sadak + 12);
  const ching = Math.max(m.at("चिंगारी", 82), hawa + 12);
  const spread = k01(f, sadak - 2, Math.max(30, ching - sadak));
  const r = lerp(0.28, 0.95, spread);
  const centre: V3 = [lerp(JET_LAND[0], JET_LAND[0] - 0.7, spread), 0, lerp(JET_LAND[2], JET_LAND[2] + 0.35, spread)];
  const haze = k01(f, hawa - 2, 16);
  // 2026-12-28: the close shots looked at bare road; now one high look down the street from beside the car, the patch
  // spreading at the foot of the frame toward the scooter at its top, held while the vapour lifts, then pulled back on "चिंगारी"
  const cam = camPath(f, [
    CK(0, [0.05, 1.35, 2.35], [-0.85, 0.02, 1.15], 40),
    // "सड़क": high over the patch looking down the street: the patch at the foot of the frame, the scooter at its top
    CK(sadak, [0.9, 2.9, 1.5], [-2.3, 0.15, 1.95], 46, 22),
    // "हवा": the same size, a small drift along with the haze toward the scooter
    CK(hawa, [0.82, 2.92, 1.58], [-2.38, 0.18, 2.0], 46, 24),
    // "चिंगारी": pulled back: the whole scene
    CK(ching + 8, [-1.5, 1.9, 5.0], [-1.6, 0.45, 1.6], 42, Math.max(20, m.end - ching - 10)),
  ], 16, 0, m.end);
  return (
    <TankWorld f={f} pose={cam} focus={f < ching ? [centre[0] - r * 0.6, 0.05, centre[2]] : null} shadowBox={f < ching ? 2.5 : 5}>
      <StreetSet t={f} scooterAt={SCOOT} scooterYaw={SYAW} scooterHot={0.5} />
      <ParkedCar f={f} hole={0.55} />
      <PetrolJet from={SKIN_JET.from} dir={SKIN_JET.dir} v={SKIN_JET.v} k={1} t={f + 90} w={0.018} />
      <Patch at={[HOLE.skin[0], 0, HOLE.skin[2] + 0.03]} r={0.32} t={f} seed="hk1" />
      <Patch at={centre} r={r} t={f} seed="hk0" stretch={[1.3, 1]} />
      <Shimmer at={centre} r={r} t={f} k={haze} reach={[TIP[0], 0.3, TIP[2]]} seed="pz" n={34} o={0.42} tint="#e9dcb8" />
      <Person feet={RIDER} yaw={-Math.PI / 2 + 0.3} hands={[[SCOOT[0] - 0.62, 1.08, SCOOT[2] - 0.3], restHands(RIDER, -Math.PI / 2 + 0.3)[1]]} lean={0.08 + 0.02 * Math.sin(f * 0.06)} shirt="#e3d9c4" />
      <Spark at={TIP} f={f} hit={ching} len={16} s={5} seed="pzs" />
    </TankWorld>
  );
};
export default Puddle;
