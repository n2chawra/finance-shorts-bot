// Swap: "SIM बदलो, पर ये नंबर फ़ोन के साथ ही रहता है।"
// The glass phone close: "SIM": a red SIM slides in and the slot glows red; "बदलो,": the red one pops out and a
// green one slides in, the slot green; "नंबर": the digit line on the chip stays put and pulses; "रहता": they swap
// once more and the digits never move.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Phone } from "../../three/daylight/imei";
import { BIG, BIG_AT, camAt, k01, Lane } from "./big";

const RED = "#e0434b";
const GREEN = "#36b45a";

/** the tray goes in at a, out at b, swaps colour, in again */
function swapAt(f: number, a: number, b: number): { tray: number; sim: string } {
  if (f < b) return { tray: 1 - k01(f, a, 10), sim: RED };
  if (f < b + 9) return { tray: k01(f, b, 8), sim: RED };
  return { tray: 1 - k01(f, b + 10, 9), sim: GREEN };
}

const Swap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sim = m.at("SIM", 2);
  const change = m.at("बदलो,", 18);
  const num = m.at("नंबर", 36);
  const stay = m.at("रहता", 56);
  const s1 = swapAt(f, sim, change);
  const s = f < stay ? s1 : (f < stay + 9 ? { tray: k01(f, stay, 8), sim: GREEN } : { tray: 1 - k01(f, stay + 10, 9), sim: RED });
  const dp = Math.max(0, 1 - Math.abs(f - num - 6) / 8);
  const pose = camAt(f, [
    { at: 0, pos: [0.05, 1.27, 0.88], look: [BIG_AT[0] + 0.03, BIG_AT[1] + 0.07, BIG_AT[2]], fov: 34 },
    { at: change, pos: [0.25, 1.22, 1.15], look: [BIG_AT[0] + 0.05, BIG_AT[1] + 0.06, BIG_AT[2]], fov: 33 },
    { at: stay, pos: [0.12, 1.3, 0.85], look: [BIG_AT[0] + 0.02, BIG_AT[1] + 0.09, BIG_AT[2]], fov: 34 },
  ], 14);
  return (
    <Lane f={f} pose={pose} focus={BIG_AT}>
      <Punch f={f} hit={num} at={BIG_AT} amt={0.05}><Phone at={BIG_AT} s={BIG} see={1} glowChip={0.8} digits={1} dpulse={dp} tray={s.tray} sim={s.sim} slotGlow={s.tray < 0.2 ? 1 : 0.2} mode="home" screen={0.6} /></Punch>
    </Lane>
  );
};
export default Swap;
