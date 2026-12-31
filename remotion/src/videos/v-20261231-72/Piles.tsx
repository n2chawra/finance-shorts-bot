// Piles: "हर खोखली टांग से, स्टील के खूंटे तली में गहरे ठोके हैं।"
// The section under the sea (match from the feet): a leg's foot on its mud mat, the seabed cut open below it, the leg
// halved so its hollow shows. "टांग": from close on the foot the camera eases back along the halved leg. "स्टील": a steel pile slides down inside
// the hollow leg to the mud. "खूंटे": close: blow after blow drives it into the seabed, mud puffing out round the foot at
// each one. "ठोके": wide: the piles under every leg run deep down through the layers, the frame pinned to the ground.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { BedWorld, CamNow, camPath, k01, KB, mb, MHB, motion, MudPuff } from "./props";
import { Bed, add, seaT } from "./shots";

const Piles: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const taang = m.at("टांग", 10);
  const steel = Math.max(m.at("स्टील", 30), taang + 8);
  const khoonte = Math.max(m.at("खूंटे", 46), steel + 8);
  const thoke = Math.max(m.at("ठोके", 90), khoonte + 20);
  // the south-east leg (7), halved on the cut: the leg the stand beat ended on
  const F = MHB.feet[7] ?? MHB.feet[0]!;
  const pose = camPath(f, [
    // close on the foot, as the stand beat ended; back out along the halved leg on "टांग"
    KB(0, add(F, [-6, 6, 40]), add(F, [-6, 3, 0]), 44),
    KB(taang, add(F, [-8, 6, 62]), add(F, [-8, -4, 0]), 44, 22),
    // close on the pile going in: the foot at the top of the frame, the cut seabed under it
    KB(khoonte, add(F, [3, 1, 30]), add(F, [0, -3, 0]), 44, 18),
    KB(thoke, [30, -106, 300], [0, -118, 0], 48, 26),
  ], 22, 0.0, p.beat.frames);
  // "स्टील": slides down inside the leg to the mud; "खूंटे": blows every 7 frames until it is home just after "ठोके"
  const blows = Math.max(1, Math.ceil((thoke + 10 - khoonte) / 7));
  const n = f < khoonte ? 0 : Math.min(blows, Math.floor((f - khoonte) / 7) + 1);
  const into = f < khoonte ? 0 : Math.min(1, (n - 1 + k01(f, khoonte + (n - 1) * 7, 3)) / blows);
  const pile = 0.06 * k01(f, steel - 2, 14) + 0.94 * into;
  const lastBlow = khoonte + (n - 1) * 7;
  const foot: V3 = mb(F);
  // each blow jolts the camera a little (a short, damped shake on the hit), so the hammering is felt
  const jolt = n > 0 ? 0.035 * Math.exp(-(f - lastBlow) / 2.5) * Math.sin((f - lastBlow) * 2.4) : 0;
  const cam = { ...pose, pos: [pose.pos[0], pose.pos[1] + jolt, pose.pos[2]] as V3 };
  return (
    <BedWorld f={f} look={pose.look}>
      <CamNow pose={cam} />
      <Bed t={t} flow={0} drill={0} pile={pile} wells={[0, 0, 0]} />
      {/* silt bursts out round the foot at every blow, light against the dark water */}
      {[0, 1, 2].map((j) => n > j && <MudPuff key={j} at={[foot[0], foot[1], foot[2] + 0.4]} f={f} hit={lastBlow - 7 * j} s={0.7} color="#d8c7a2" opacity={0.9} order={8} />)}
    </BedWorld>
  );
};
export default Piles;
