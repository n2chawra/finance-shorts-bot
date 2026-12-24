// Lift: "फिर यही हवा पाइप के बाहर से ऊपर भागती है, चूरा साथ लिए।"
// Close at the bit, the heap of chips round it and the pile beat's ? over it. "हवा": the ? lifts away as the blue air
// fills the hammer and runs down to the bit; "बाहर": the used air spills out of the bit's flushing holes into the gap
// outside, kicking the loose chips off the floor; "ऊपर": it turns and races up the gap past the hammer, the camera rising with it; "चूरा": the heap is swept up,
// chips tumbling up the gap with the air; "साथ": the camera rides up the long hole with the stream of chips toward the
// speck of daylight.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Cracks, DeepWorld, DTH_SCALE, faceYaw, K, k01, motion, PackedGrit, QFace, RockFace, Shaft, ChipBurst, ChipHeap } from "./props";
import { Bottom, pistonAt } from "./shots";

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hava = m.at("हवा", 23);
  const bahar = m.at("बाहर", 41);
  const oopar = m.at("ऊपर", 52);
  const choora = m.at("चूरा", 81);
  const saath = m.at("साथ", 88);
  const end = p.beat.frames;
  const spin = 0.11 * (f + 262);
  const airIn = 0.5 + 0.5 * k01(f, hava - 2, 10);
  const airOut = k01(f, bahar - 3, 10);
  const chips = k01(f, choora - 3, 10);
  // one continuous crane: close at the bit, then up the gap beside the stream, riding with it, tilting up at the end
  const pose = camPath(f, [
    K(0, [1.4, 2.2, 5.6], [0, 0.9, 0], 42),
    K(hava - 2, [1.6, 1.1, 4.2], [0, 0.45, 0], 40, 18),
    K(oopar - 2, [2.0, 4.0, 7.4], [0, 3.8, 0], 44, Math.max(16, choora - oopar)),
    K(choora - 2, [1.8, 10.5, 7.8], [0, 10.8, 0], 44, Math.max(14, saath - choora + 12)),
    K(saath + 10, [1.6, 17.5, 7.8], [0, 18.5, 0], 44, Math.max(10, end - saath - 10)),
  ], 22, 0, 114);
  const qAt: [number, number, number] = [0, 3.3 + 3 * k01(f, hava, 14), 1.3];
  return (
    <DeepWorld f={f} look={pose.look} shadowBox={10}>
      <CamNow pose={pose} />
      <group scale={DTH_SCALE}>
        <RockFace />
        {/* the used air and the chips racing up the gap from the bit, drawn big so a phone reads them */}
        <Shaft spin={spin} y1={6} y0={0.02} air={k01(f, oopar - 6, 10)} chips={k01(f, bahar + 6, 12)} t={f / 30} speed={1.6} size={3.4} dense={7} chipCol="#5a524b" />
        <Cracks k={1} />
        <PackedGrit heap={1 - k01(f, choora - 2, 14)} fill={0.14 * (1 - k01(f, choora - 4, 10))} s={2.0} col="#6e655b" />
      </group>
      <ChipHeap k={1} lift={k01(f, bahar + 2, 24)} t={f / 30} />
      <Bottom piston={pistonAt(f, -4, 13)} spin={spin} air={airIn} out={airOut} chips={chips} t={f / 30} />
      {/* the air blasts out of the flushing holes and kicks the loose chips off the floor */}
      {[0, 1, 2, 3].map((i) => <ChipBurst key={i} f={f} at={[(i % 2 ? 1 : -1) * 0.8, 0.1, 0.25]} hit={bahar - 2 + i * 5} s={0.85} n={16} len={20} />)}
      <QFace at={qAt} yaw={faceYaw(qAt, pose.pos)} k={1 - k01(f, hava - 2, 14)} s={1.7} t={f + 111} />
    </DeepWorld>
  );
};

export default Lift;
