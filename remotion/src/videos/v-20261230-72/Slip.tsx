// Slip: "सैकड़ों लोग पीछे से रस्सी खींचते, फिर भी ये सरकता जाता," (beat 2, bigger, on the same chariot)
// "सैकड़ों" wide from behind: hundreds of people on the ropes tied to the chariot's back; "खींचते" they lean back hard, the
// ropes go taut; "सरकता" close on their heels: the chariot keeps rolling and drags them through the sand (harm).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Road, SandSpray, World, anc, k01, onRath, shot } from "./world";

/** low behind the right-hand rope's pullers, along the rope: their backs leaning toward us, the chariot's back looming
 * over them, so the drag reads as the whole row sliding away from us */
const HEELS = { heelsRow: anc([3.9, 0.9, -12.5], [0.32, 0.2, -1], 13) };
import { rollAt } from "./Hook";

export const SLIP_T0 = 4.6;
const Slip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const roll = rollAt(SLIP_T0 + f / 30);
  const khi = m.at("खींचते", 20);
  const sar = m.at("सरकता", 50);
  const hold = 0.3 + 0.7 * k01(f, khi, 14);
  const slide = f > sar ? (f - sar) / 30 * 0.9 : 0;
  return (
    <World f={f} pose={shot(p, f, ["rear", "rear", "heelsRow"], [roll, 0, 0], 0.05, HEELS)} hit={sar}>
      <Road t={5 + f / 30} roll={roll} hold={hold} slide={slide} pull={0.6}>
        {[-8.5, -11, -13.5, -16].map((z, i) => {
          const q = onRath(3.9 + (i % 2 ? -0.3 : 0.3), 0.05, z, roll);
          return <SandSpray key={i} at={[q[0] + slide, q[1], q[2]]} t={f >= sar + i * 3 ? (f - sar - i * 3) / 30 : -1} area={[0.5, 0.08, 0.7]} count={26} push={[2.2, 1.4, 0]} seed={20 + i} />;
        })}
      </Road>
    </World>
  );
};
export default Slip;
