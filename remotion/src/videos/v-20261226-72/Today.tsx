// Today: "बाढ़ चली गई, चट्टान नहीं गई: आज लोग उसे भीम शिला कहकर पूजते हैं।"
// The same spot behind the temple. "बाढ़": the night flood drains off the yard, the water sinking away round the rock,
// and the light turns to a clear morning: the ground cleared and paved, the temple standing, snow on the peaks behind.
// "चट्टान": the camera glides down to the rock behind the temple, sindoor on its face, marigold garlands on it. "आज":
// pilgrims in shawls come round the temple's back corner toward it. "शिला": close on the rock's face, marigolds and the
// lamp burning on its stone, the temple's back wall beyond. "पूजते": pulling back, the pilgrims stand at its railing and
// fold their hands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, k01, KedarWorld, KV, motion, SHILA } from "./props";
import { KedarSet, KN, NEAR, SHILA_SPLIT, SWEPT } from "./shots";
import { railSpot, Walking } from "./pilgrims";
import type { V3 } from "../../three/daylight/stage";

const FACE = KV.shila[2] + SHILA.frontZ;
/** where each pilgrim comes from (round the temple's west back corner, or the east one) and the frames they set off */
const PEOPLE: { from: V3; delay: number }[] = [
  { from: [-14, 0, -16], delay: 0 },
  { from: [-15, 0, -13], delay: 6 },
  { from: [13, 0, -15], delay: 3 },
  { from: [-13, 0, -10], delay: 12 },
  { from: [14, 0, -11], delay: 10 },
];

const Today: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const baadh = m.at("बाढ़", 9);
  const chattan = Math.max(m.at("चट्टान", 33), baadh + 16);
  const aaj = Math.max(m.at("आज", 55), chattan + 10);
  const shila = Math.max(m.at("शिला", 89), aaj + 20);
  const pooj = Math.max(m.at("पूजते", 105), shila + 8);
  // the flood drains on "बाढ़", then the morning comes up (a time-lapse over the same spot)
  const drain = k01(f, baadh - 4, 16);
  const swap = baadh + 14;
  const day = f >= swap;
  const night = day ? 0 : 1;
  const morning = day ? k01(f, swap, 10) : 0;
  const pose = camPath(f, [
    KN(0, [-38, 38, -40], [0, 0, 45], 46),
    // behind the temple, high: the yard and the rock
    KN(Math.max(1, baadh - 6), [24, 22, -50], [0, 2, -20], 44, 22),
    // "चट्टान": gliding down toward the rock
    KN(chattan, [12, 4.8, -15], [0, 1.7, KV.shila[2]], 42, 24),
    // "शिला": close on its face
    KN(shila - 4, [1.2, 3.3, FACE + 4.2], [0.1, 1.5, FACE], 40, 14),
    // "पूजते": back to the pilgrims at the railing
    KN(pooj, [-9, 3.2, -16], [0, 1.4, -22], 42, Math.max(14, end - pooj)),
  ], 18, 0.02, end);
  const flood = day ? null : { front: 0.62, split: null, level: 0.5 * (1 - drain) + 0.05, debris: 1 - drain, boulders: 0.6 * (1 - drain) };
  return (
    <KedarWorld f={f} look={pose.look} focus={pose.pos[1] < 8 * NEAR ? pose.look : null} night={night} s={NEAR} flash={f >= swap - 3 && f < swap + 4 ? 0.8 * (1 - Math.abs(f - swap) / 4) : 0} shadowBox={pose.pos[1] > 10 ? 18 : 6}>
      <CamNow pose={pose} />
      <KedarSet gone={day ? undefined : SWEPT} f={f + 1100} s={NEAR} night={night} rain={day ? 0 : 0.8 * (1 - drain)} flood={flood} lake={day ? 0.1 : 0.15}
        temple={{ wet: day ? 0.15 : 1 }} shila={{ wet: day ? 0.1 : 1, today: morning }} rainAt={[0, 16, -40]} rainBox={[80, 40, 100]}>
        {day && PEOPLE.map((q, i) => {
          const n = PEOPLE.length;
          return <Walking key={i} f={f} i={i} from={q.from} to={railSpot(i, n)} a={aaj - 8 + q.delay} b={aaj + 46 + q.delay} hit={pooj + (i % 3) * 3} />;
        })}
      </KedarSet>
    </KedarWorld>
  );
};
export default Today;
