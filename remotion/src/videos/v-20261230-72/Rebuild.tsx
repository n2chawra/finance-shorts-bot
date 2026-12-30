// Rebuild: "पर ये रथ हर साल नई लकड़ी के {fact4} टुकड़ों से फिर बनता है," (cut: the Grand Road before the festival)
// "रथ" wide: the new chariot's bare timber frame stands on its wheels in the yard on the Grand Road, bamboo scaffold round
// it, carpenters at work; "लकड़ी" the frame rises as fresh uprights go in and the log pile shrinks; "टुकड़ों" close on the carpenters' chalk board, which carries the count
// (params.fig.pieces); the new chariot's front is still bare, no log on it yet.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Person } from "../../three/daylight/models";
import { RathYard } from "../../three/daylight/rathyard";
import { BD } from "../../three/daylight/badadanda";
import { CX, Road, Tally, Timber, World, anc, k01, onRath, shot, type V3 } from "./world";

/** the yard from the street, high at its front-right: the bare frame on its sixteen wheels inside the scaffold; then
 * closer as it rises; then the carpenters' board in front of it, whole, the frame behind */
const CAMS = {
  yardWide: anc([0, 2.5, 1.0], [0.45, 0.2, 1], 10),
  yardMid: anc([0, 2.4, 1.5], [0.55, 0.3, 1], 17),
  tallyFront: anc([4.5, 2.45, 9], [0.3, 0.06, 1], 9.6),
};

export const Carpenters: React.FC<{ f: number }> = ({ f }) => (
  <>
    {[0, 1, 2].map((i) => {
      const x = onRath(-6.5 - i * 0.9, 0, -2 + i * 3.2);
      const sw = Math.sin(f * 0.25 + i * 2) * 0.12;
      const feet: V3 = [x[0] + sw, x[1], x[2]];
      return <Person key={i} feet={feet} yaw={-Math.PI / 2} lean={0.25} crouch={0.2} shirt={["#d8cfb8", "#c9732a", "#e9e4d6"][i]}
        hands={[[feet[0] + 0.45, 1.25, feet[2] - 0.25], [feet[0] + 0.45, 1.25, feet[2] + 0.25]]} />;
    })}
  </>
);

const Rebuild: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { pieces?: string } }).fig ?? {};
  const lak = m.at("लकड़ी", 30);
  const tuk = m.at("टुकड़ों", 60);
  return (
    <World f={f} pose={shot(p, f, ["yardWide", "yardMid", "yardMid"], [0, 0, 0], 0.05, CAMS, 42)} hit={tuk}>
      <Road t={26 + f / 30} roll={0} crowd={0.15} ropes={false} pull={0} rath={false}>
        <group position={[CX, BD.groundY(CX), 0]} rotation-z={BD.tilt}>
          <RathYard t={26 + f / 30} k={0.2 + 0.75 * k01(f, lak - 6, Math.max(30, m.end - lak))} />
        </group>
        <Timber at={onRath(-2.8, 0, 10.5)} k={k01(f, lak - 8, 40)} />
        <Tally at={onRath(7.5, 0, 6)} yaw={1.4} w={1.5} label="टुकड़े" value={fig.pieces ?? ""} k={k01(f, tuk - 8, 12)} f={f} hit={tuk} />
      </Road>
    </World>
  );
};
export default Rebuild;
