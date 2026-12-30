// OneEngine: "आगे अकेला इंजन खींचे, तो पहिए पटरी पर फिसलते रह जाएँ।"
// The hook's own train on the viaduct, the camera where the hook left it on the leading engine. "अकेला" (what-if, the
// light goes cool): the leading engine alone throttles up, exhaust thick, its wheels starting to slip on the wet rail.
// "इंजन": close on its rear bogie. "पहिए": the wheels spin on the rail, sand pouring, sparks and spray flung back, the
// engine going nowhere (harm). "फिसलते": the whole train eases backward down the slope a little. "रह": the what-if
// runs back in plain sight: the slip stops, the light warms and the train moves forward again at its walking pace.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { FallsTrain, FallsWorld, Spray, UPHILL, UP_V, beatCam, beatStart, fA, fP, k01, layout, trackPoint, upHead } from "./ghatset";

const OneEngine: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const F0 = beatStart(p);
  const ak = m.at("अकेला", 17);
  const ph = Math.max(m.at("पहिए", 49), ak + 10);
  const fs = Math.max(m.at("फिसलते", 73), ph + 6);
  const rh = Math.max(m.at("रह", 81), fs + 6);
  // the what-if: on from "अकेला", run back from "रह"
  const wi = k01(f, ak - 4, 10) * (1 - k01(f, rh, 16));
  const slip = k01(f, ak, ph - ak) * (1 - k01(f, rh, 10));
  const slide = 1.8 * k01(f, fs, 24) * (1 - k01(f, rh, 18));
  const head0 = upHead(F0);
  // while it slips the train makes no headway; when the what-if runs back it catches up with its walking pace
  const stalled = (Math.max(0, f - ak) * UP_V / 30) * wi;
  const head = upHead(F0 + f) - stalled - slide;
  // the wheels don't follow the train while they spin: the forward roll stalls under the slip
  const travel = head - upHead(0) - 0.6 * slip;
  const lead = { ...UPHILL[0]!, slip, smoke: 0.55 + 0.45 * slip } as (typeof UPHILL)[number];
  const vs = [lead, ...UPHILL.slice(1)];
  const at = layout(head, vs, 1);
  const anchors = {
    // the lone engine whole at the head of the train, foreshortened along the arches, the empty wagons behind it
    // ahead on the line, looking back: one engine alone at the front, the long train strung out behind it
    lead: fA(trackPoint(head0 - 8, 0, 2.6), [1, 0.3, 0.32], 30),
    // the whole rear bogie, the engine's skirt above it and the wet rail under it (never cropped to shapes)
    wheels: fA(trackPoint(head0 - 15.5, 0, 1.0), [0.5, 0.14, 1], 24),
  };
  const pose = beatCam(p, ["lead", "wheels", "wheels", "lead"], anchors);
  const nip = trackPoint(at[0]! - 8.5, -0.84, 0.2);
  return (
    <FallsWorld f={f} pose={pose} forest={0.3} whatIf={wi} focus={f > ph - 10 && f < rh + 8 ? fP(trackPoint(head - 17.2, 0, 0.8)) : null}>
      <FallsTrain vs={vs} at={at} dir={1} travel={travel} t={t} hit={ph} />
      <Spray at={nip} t={t} k={slip} r={0.9} n={10} seed="oe1" hit={ph} />
      <Spray at={trackPoint(at[0]! - 4.4, -0.84, 0.2)} t={t} k={slip} r={0.9} n={10} seed="oe2" />
      {/* "पहिए": the spinning wheels throw a hot glow of sparks and grit back along the rail at each bogie */}
      {[at[0]! - 4.4, at[0]! - 8.5, at[0]! - 13.2, at[0]! - 17.3].map((s0, i) => (
        <group key={i}>
          <Spray at={trackPoint(s0 - 0.5, -0.84, 0.02)} t={t * 1.6} k={slip * k01(f, ph - 6, 8)} r={1.3} n={16} seed={`oes${i}`} color="#ff6a10" alpha={1.8} glow />
          <Spray at={trackPoint(s0 - 1.2, -0.84, 0)} t={t * 1.2} k={slip * k01(f, ph - 6, 8)} r={1.3} n={10} seed={`oew${i}`} color="#e9e3d6" alpha={0.7} />
          {/* sand pouring from the sandbox into the nip */}
          <Spray at={trackPoint(s0 + 0.6, -0.84, 0.5)} t={t * 2} k={slip} r={0.35} n={8} seed={`oesd${i}`} color="#c9a45c" alpha={0.9} />
        </group>
      ))}
    </FallsWorld>
  );
};
export default OneEngine;
