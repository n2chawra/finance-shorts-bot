// Tail: "A gun alone would leave it in the tail's path,"
// Behind and above the speeding jet. "gun": the seat slows at the top of its throw, hanging just over the cockpit.
// "alone": the camera comes in behind the jet, the tall fin big on the left and the hanging seat beyond it. "tail's": the
// seat drifts back over the fin as the jet races on under it. "tail's": a red dashed line draws from the seat straight
// into the fin's leading edge, which glows red on "path".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Fighter, Glow, SeatRails } from "../../three/daylight/ejection";
import { GlowLine } from "../../three/Aero";
import { InnerBarrel, JET_AT, SEAT0, Sea, SeatAndPilot, camFlow, jw, k01 } from "./props";
import type { V3 } from "./props";

/** where the seat hangs at the top of the gun's throw, and how far back it has drifted toward the fin from `tails` on
 * (jet frame; the drift is what a gun alone would do: the rocket beat starts from the undrifted point) */
export function hangAt(f: number, gun: number, tails: number): V3 {
  const rise = 2.2 + 0.25 * k01(f, 0, Math.max(6, gun));
  const x = SEAT0[0] - 0.5 * k01(f, 0, 70) - 3.4 * k01(f, tails, 52);
  return [x, SEAT0[1] + rise, 0];
}
/** the fin's leading edge at the seat's height (jet frame) */
export const FIN_HIT: V3 = [-4.15, 4.25, 0];

const Tail: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gun = m.at("gun", 16);
  const alone = m.at("alone", 24);
  const tails = m.at("tail's", 70);
  const path = m.at("path", 78);
  // the drift starts on "would leave it", so the seat is sliding back toward the fin all through the line
  const s = hangAt(f, gun, alone + 6);
  // from behind the jet, high on its left: the whole tail end with the tall fin big on the left of the frame and the
  // hanging seat beyond it on the right; as the seat drifts back it closes on the fin's leading edge
  const pose = camFlow(f, [
    { at: 0, pos: jw([-16.2, 9.0, 13.6]), look: jw([-0.8, 3.7, 0]), fov: 44 },
    { at: alone, pos: jw([-11.6, 6.8, 10.2]), look: jw([-1.4, 4.0, 0]), fov: 40, glide: 42 },
    { at: path, pos: jw([-11.0, 6.7, 9.8]), look: jw([-1.7, 4.1, 0]), fov: 40, glide: 20 },
  ], 22, 0.1);
  const line: V3[] = Array.from({ length: 14 }, (_, i) => { const u = i / 13; return [s[0] - 0.3 + (FIN_HIT[0] - s[0] + 0.3) * u, s[1] + 0.7 + (FIN_HIT[1] - s[1] - 0.7) * u, 0]; });
  return (
    <Sea f={f} pose={pose} focus={f > alone + 10 ? jw([-1.2, 4.0, 0]) : null}>
      <group position={JET_AT}>
        <Fighter f={f} plain cut={0} shatter={1} burner={0.55 + 0.05 * Math.sin(f * 0.9)} />
        <SeatRails />
        <InnerBarrel rise={2.2} />
        <group position={s} rotation-z={0.06 * Math.sin(f * 0.08) + 0.12 * k01(f, alone + 6, 40)}>
          <Punch f={f} hit={gun} at={[0, 0.5, 0]} amt={0.04}><SeatAndPilot f={f} hands={1} pull={1} /></Punch>
        </group>
        {/* the way the seat is going: a red dashed line from the seat into the fin */}
        <GlowLine points={line} k={k01(f, tails, 10)} color="#ff3b2e" width={6} dashed dash={0.35} gap={0.22} flow={f * 0.04} />
        {f > path && <Glow at={FIN_HIT} s={1.2 + 0.25 * Math.sin(f * 0.6)} color="#ff4a3d" o={0.7} />}
      </group>
    </Sea>
  );
};
export default Tail;
