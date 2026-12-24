// Hammer: "सबसे नीचे, वही हवा एक हथौड़ा चलाती है, जो पत्थर पर बार-बार मारता है।"
// At the bottom of the hole, the DTH hammer cut open in its rock. "सबसे": the blue air comes down the pipe into the
// hammer, through the check valve into its chambers; "हथौड़ा": close on the gold piston: the air drives it up and it
// slams down on the bit's shank; "चलाती": it rises again and drops, the bit jolting; "पत्थर": down at the bit face the
// carbide buttons crack the rock floor and chips burst out; "बार-बार": closer, the piston hammering again and again,
// faster, while the bit turns, chips flying at every strike.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Cracks, DeepWorld, DTH_SCALE, K, k01, motion, PackedGrit, RockFace, Shaft, ChipBurst, ChipHeap } from "./props";
import { Bottom, pistonAt, sinceStrike, strikes } from "./shots";

const Hammer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sabse = m.at("सबसे", 11);
  const hathoda = m.at("हथौड़ा", 51);
  const patthar = m.at("पत्थर", 90);
  const barbar = m.at("बार-बार", 112);
  const end = p.beat.frames;
  // slow strikes from "हथौड़ा" (shown slowed down), faster from "बार-बार"
  const P1 = 13, P2 = 7;
  const s1 = hathoda - P1;                                        // the first strike lands on "हथौड़ा"
  const fast = s1 + Math.ceil((barbar - s1) / P1) * P1;           // the strike on or just after "बार-बार"
  const piston = f < fast ? pistonAt(f, s1, P1) : pistonAt(f, fast, P2);
  const since = f < fast ? sinceStrike(f, s1, P1) : sinceStrike(f, fast, P2);
  // the bit kicks off the floor a hair after each strike and is pushed back down
  const lift = f >= hathoda && since < 6 ? 0.0025 * Math.sin((since / 6) * Math.PI) : 0;
  const spin = 0.11 * f;
  const hits = [...strikes(hathoda, P1, fast - 1), ...strikes(fast, P2, end)].filter((h) => h >= patthar - 2);
  const pose = camPath(f, [
    // one push from the air coming down to the piston, then a crane down the same size to the bit, then a slow orbit
    K(0, [5.6, 9.6, 14.2], [0, 7.6, 0], 42),
    K(sabse, [3.0, 4.6, 7.4], [0, 3.9, 0], 41, Math.max(24, hathoda - sabse - 2)),
    K(patthar - 4, [3.2, 2.2, 7.2], [0, 1.7, 0], 41, 18),
    K(barbar - 2, [-1.2, 2.0, 7.4], [0, 1.6, 0], 41, Math.max(20, end - barbar)),
  ], 22, 0, 151);
  return (
    <DeepWorld f={f} look={pose.look}>
      <CamNow pose={pose} />
      <group scale={DTH_SCALE}>
        <RockFace />
        <Shaft spin={spin} />
        <Cracks k={k01(f, patthar - 2, 24)} />
        <PackedGrit heap={0.5 * k01(f, patthar, 30)} s={2.0} col="#6e655b" />
      </group>
      <ChipHeap k={0.35 * k01(f, patthar - 2, 30)} />
      <Bottom piston={piston} spin={spin} air={k01(f, sabse - 6, 16)} t={f / 30} lift={lift} />
      {hits.filter((h) => f >= h && f < h + 26).map((h) => <group key={h}>{[-1, 1].map((sd) => <ChipBurst key={sd} f={f} at={[sd * 0.78, 0.1, 0.25]} hit={h} s={0.85} n={16} len={20} />)}</group>)}
    </DeepWorld>
  );
};
export default Hammer;
