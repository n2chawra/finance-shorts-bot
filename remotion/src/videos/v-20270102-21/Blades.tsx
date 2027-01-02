// Blades: "rows of blades around a drum, and the thin steam rushing past spins them like a pinwheel,"
// Medium on the open turbine: "rows": ring after ring of blades lights gold along the drum; "drum" (close on the rings):
// the drum turns; "rushing": pale steam streams between the blades from front to back; "spins" (back to medium): the
// rotor speeds up and its blades blur; "pinwheel": the shaft out of the back spins and glows gold.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, SteamFlow, TITANIC } from "../../three/index";
import { A, glideKeys, IllTag, k01, Room, TURB_AT } from "./props";

const Blades: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rows = m.at("row", 2);
  const rushing = m.at("rushing", 60);
  const spins = m.at("pin", 90);
  const pinwheel = m.at("pinwheel", 120);
  // the rotor's angle: slow, then faster from "spins" (integrated so it never jumps)
  const slow = 0.03, fast = 0.16;
  const sp = k01(f, spins, 20);
  const spin = f * slow + Math.max(0, f - spins) * (fast - slow) * sp;
  const L = TITANIC.turbineLen;
  const x0 = TURB_AT[0] + L * 0.45, x1 = TURB_AT[0] - L * 0.45;
  return (
    <Freeze frame={f}>
      <Room f={f} hit={[rows, rushing, spins]} crank={f * 0.08} fire={0.3} bulkhead={1} exhaust={0.5}
        turbine={{ open: 1, spin, rings: k01(f, rows, 40), blur: 0.8 * sp, shaftLit: k01(f, pinwheel, 10), hit: [spins] }}
        overlay={<IllTag />}>
        {[1.35, 1.6, 1.85].map((r, i) => (
          <SteamFlow key={`st${i}`} path={[[x0, TURB_AT[1] + r, 0.2 * i], [x1, TURB_AT[1] + r + 0.5, -0.2 * i]]} f={f} k={k01(f, rushing - 4, 18)} n={90} speed={0.02 + 0.01 * sp} size={0.18} spread={0.35} color={TITANIC.colors.pale} seed={`bl${i}`} />
        ))}
        <Camera3D keys={glideKeys(p, m.at, { rotor: A.rotor, rings: A.rings }, m.end, 40, 40, 34)} seed="v0221-blades" />
        <Focus at={A.rings.look} range={12} />
      </Room>
    </Freeze>
  );
};
export default Blades;
