// Slide: "उस पल नीचे कोई ट्रक हो, तो वो भी बर्फ़ में गुम।" (what-if, on the same stretch)
// From behind the cutter: "ट्रक" a loaded truck crawls along the cleared stretch under the slope and the camera pushes to
// it; "नीचे" the snow breaks off the slope above it and pours down (harm); "गुम" close: the truck is gone under the white,
// only its amber beacon glowing through; in the last half second the what-if runs back and the road is clear again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Truck, PAINTS } from "../../three/daylight/zojila";
import { A, BuriedBeacon, Mountain, SnowHeap, World, glide, k01, roadAt, view } from "./world";

const Slide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 6 + f / 30;
  const pal = m.at("पल", 17);
  const neeche = m.at("नीचे", 21);
  const truck = m.at("ट्रक", 34);
  const gum = m.at("गुम", 85);
  // the slab lets go on 'नीचे' high on the chute and reaches the road as 'बर्फ़' is said; the truck is under it on 'गुम'
  const bury = k01(f, neeche + 4, Math.max(30, gum - neeche - 14));
  // the truck rolls up the cleared road toward the cutter and stops where zojila.tsx's avalanche buries its own truck
  // (same paint and size): ours hands over to it the moment the deposit reaches the road
  const arrive = k01(f, 0, Math.max(24, neeche + 22));
  const r = roadAt(0.768 - 0.011 * (1 - arrive));
  const handed = bury > 0.18;
  const pose = glide(f, [
    { f: 0, pose: view(A.slideW!, 1) },
    { f: truck - 4, pose: view(A.slideM!, 1), len: 30 },
    { f: gum - 14, pose: view(A.slideC!, 1), len: 22 },
  ], 0.03);
  return (
    <World f={f} pose={pose} hit={gum - 6}>
      <Mountain t={t} traffic={false} bury={bury} run={1}>
        {!handed && <group position={r.p} rotation={[0, r.yaw + 0.25 * arrive, 0]}><group scale={2.6}><Truck at={[0, 0, 0]} paint={PAINTS[1]!} lights={0.4 + 0.6 * k01(f, pal, 6)} /></group></group>}
        <SnowHeap at={[r.p[0], r.p[1], r.p[2]]} yaw={r.yaw} k={k01(f, neeche + 26, Math.max(20, gum - neeche - 30))} t={t} />
        <BuriedBeacon at={[r.p[0], r.p[1] + 7.2 - 3 * bury, r.p[2]]} f={f} k={k01(f, pal, 6) * (bury > 0.5 ? 1 : 0.6)} />
      </Mountain>
    </World>
  );
};
export default Slide;
