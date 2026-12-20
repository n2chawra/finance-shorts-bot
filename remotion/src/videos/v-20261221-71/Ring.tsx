// Ring: "पीछे-पीछे, कंक्रीट के {fact3} टुकड़े जुड़कर एक रिंग बनते।"
// Inside the machine's tail: "पीछे-पीछे": the camera slides back and turns up to the wall where the new ring is built,
// the old ring beside it; "कंक्रीट": the red erector arm swings the first curved segment up; "टुकड़े":
// segment after segment swings round the circle, each one glowing as it lands, the board above the hub counting;
// "रिंग": the small key segment pushes in at the crown, the ring jolts closed and the camera holds.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Erector, SEGMENTS, SegmentRing, TailInside, WallBoard } from "../../three/daylight/metro";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, MT, Under } from "./props";

type Params = { fig?: { n?: string } };
const X = 0; // the new ring's near face

const Ring: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const n = (p.beat.params as Params).fig?.n ?? "";
  const peeche = m.at("पीछे-पीछे", 9);
  const conc = m.at("कंक्रीट", 29);
  const tukde = m.at("टुकड़े", 55);
  const ring = m.at("रिंग", 83);
  // segments placed: the first on "कंक्रीट", four more by "रिंग", the key on "रिंग"
  const placed = f < conc ? 0 : f < tukde ? k01(f, conc, Math.max(8, tukde - conc)) : f < ring - 6 ? 1 + 4 * (f - tukde) / Math.max(8, ring - 6 - tukde) : f < ring ? 5 : 5 + k01(f, ring, 10);
  const idx = Math.min(5, Math.floor(placed));
  const seg = SEGMENTS[idx]!;
  const target = seg[0] + seg[1] / 2;
  const part = placed - Math.floor(placed);
  const ang = -Math.PI / 2 + (target + Math.PI / 2) * part;
  const pose = camAt(f, [
    { at: 0, pos: [-6.5, MT.axis + 0.2, 1.0], look: [6, MT.axis + 0.6, -0.4], fov: 60 },
    // sliding back and turning up to the upper wall, where the segments land beside the old ring
    { at: peeche, pos: [-4.2, MT.axis - 0.5, 1.3], look: [1.2, MT.axis + 1.0, -0.9], fov: 60 },
  ], 36);
  const count = Math.min(6, Math.max(1, Math.ceil(placed)));
  return (
    <Under f={f} look={pose.look}>
      <Cam pose={pose} />
      <TailInside builtTo={X} f={f} />
      <pointLight position={[X - 2, MT.axis + 1.2, 1.2]} intensity={26} distance={14} color="#ffe7c2" />
      <Punch f={f} hit={ring + 6} at={[X, MT.axis, 0]} amt={0.04}><SegmentRing x={X} n={Math.min(6, placed)} hi={1 - k01(f, ring + 20, 12)} fresh={1} /></Punch>
      <Erector x={X + 2.6} ang={ang} reach={0.4 + 0.6 * part} />
      <WallBoard at={[X + 7.8, MT.axis - 1.0, 1.7]} yaw={-Math.PI / 2} w={1.8} label="RING" text={`${count} / ${n}`} k={k01(f, tukde - 8, 10)} />
    </Under>
  );
};
export default Ring;
