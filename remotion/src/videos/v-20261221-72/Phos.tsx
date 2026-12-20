// Phos: "पुराने भारतीय लोहे में औसतन {fact1} प्रतिशत फ़ॉस्फ़ोरस है।"
// The whole slice on the bench with a small model of the pillar behind it: "पिलर": the slice rises onto the bench and
// a ring lights on the model's skin, callout lines running to the slice (this block is that pillar's iron); "लोहे":
// one slow push holds on its grains and slag; "में": the tag drops from above, landing with a bounce on "प्रतिशत";
// "फ़ॉस्फ़ोरस": big green specks light up all through the iron.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CutFrom, IronSlice } from "../../three/daylight/pillar";
import { WallBoard } from "../../three/daylight/metro";
import { Punch } from "../../three/daylight/howrah";
import { Bench, Cam, camAt, k01 } from "./props";

type Params = { fig?: { p?: string } };
const W = 1.4, D = 0.9, H = 1.6;

const Phos: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pct = (p.beat.params as Params).fig?.p ?? "";
  const pillar = m.at("पुराने", 2);
  const lohe = m.at("लोहे", 25);
  const mein = m.at("औसतन", 35);
  const pratishat = m.at("प्रतिशत", 70);
  const phos = m.at("फ़ॉस्फ़ोरस", 90);
  const lift = k01(f, pillar - 6, 18);
  const settle = Math.sin(clampT((f - pillar - 12) / 10) * Math.PI) * 0.04; // a small overshoot as it lands
  const pose = camAt(f, [
    { at: 0, pos: [0.15, 1.9, 6.6], look: [0.1, 1.55, 0], fov: 40 },
    { at: lohe, pos: [0.3, 1.75, 5.5], look: [0.15, 1.45, 0], fov: 40 },
  ], 40);
  // the tag falls from above on "में", lands on "प्रतिशत" with a bounce
  const fall = k01(f, mein, Math.max(12, pratishat - mein));
  const bounce = f > pratishat ? Math.sin(clampT((f - pratishat) / 12) * Math.PI) * 0.08 * (1 - clampT((f - pratishat) / 12)) : 0;
  const tagY = H + 1.05 + 1.6 * (1 - fall) + bounce;
  return (
    <Bench f={f} look={pose.look}>
      <Cam pose={pose} />
      <CutFrom kind="pillar" at={[-0.42, 1.2, -1.3]} s={0.38} to={[[-W / 2, H, -D / 2], [W / 2, H, -D / 2]]} k={k01(f, pillar, 22)} t={f} />
      <Punch f={f} hit={phos} at={[0, 0.8, 0]} amt={0.05}>
        <IronSlice at={[0, -0.7 * (1 - lift) + settle, 0]} w={W} h={H} d={D} specks={46} speck={1.6} lit={k01(f, phos - 2, 10)} t={f} seed="pillar" slag={22} skinTop={0.05} />
      </Punch>
      {f >= mein - 1 && <WallBoard at={[0.42, tagY, -0.2]} w={0.95} label="PHOSPHORUS" text={`${pct}%`} k={1} />}
    </Bench>
  );
};
const clampT = (x: number) => Math.min(1, Math.max(0, x));
export default Phos;
