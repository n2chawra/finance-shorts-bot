// Payoff: "तो सालों से वही इंजीनियर ये ब्रेक लगाता आया है, बिना एक रुपया लिए।"
// "सालों" wide on the new chariot in the yard, the engineer's old notebook of brake sketches open on a timber stack, its
// pages turning; "इंजीनियर" he and the carpenters lift the sal log and hook its chains to the new chariot's front; "ब्रेक" the
// log swings into place over the road, chains clinking; "रुपया" close: an envelope is held out to him and he pushes it back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Person } from "../../three/daylight/models";
import { Engineer, LOG_AT, Road, Timber, World, anc, k01, kick, mixV, onRath, shot, type V3 } from "./world";
import { Carpenters } from "./Rebuild";

/** wide on the new chariot in the yard from the street, high at its front-left; then the engineer at the log's left end
 * with the front wheel behind; then him and the temple man face to face, the envelope between them */
const CAMS = {
  yardFront: anc([0, 4.0, 2.0], [-0.45, 0.4, 1], 10),
  engLog: anc([-4.9, 1.3, 6.0], [-0.2, 0.25, 1], 5.8),
  envelope: anc([-4.8, 1.15, 6.7], [-0.12, 0.12, 1], 7.6),
};
const ENG_AT = onRath(-5.3, 0, 6.2);
const OFF_AT = onRath(-4.3, 0, 7.2);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const eng = m.at("इंजीनियर", 31);
  const br = m.at("ब्रेक", 57);
  const rup = m.at("रुपया", 103);
  const swing = 0.07 * Math.sin((f - br) * 0.35) * Math.exp(-Math.max(0, f - br) / 30) * (f >= br ? 1 : 0);
  const brake = 0.15 + swing;
  // the engineer's hand on the log's chain end, a push on "ब्रेक" sets it swinging, then the hand comes back
  const logEnd = LOG_AT(0, brake);
  const grab: V3 = [logEnd[0] + 0.25, logEnd[1] + 0.05, logEnd[2] + 4.8];
  const reachK = k01(f, eng - 4, 14) * (1 - k01(f, br + 10, 14));
  // the temple man holds out an envelope from "बिना"; on "रुपया" the engineer pushes it back and it goes back to his chest
  const offer = k01(f, rup - 22, 14) * (1 - k01(f, rup + 8, 14));
  const push = kick(f, rup, 22);
  const hOut: V3 = mixV(onRath(-4.45, 1.05, 7.0), onRath(-4.8, 1.2, 6.7), offer);
  return (
    <World f={f} pose={shot(p, f, ["yardFront", "engLog", "envelope"], [0, 0, 0], 0.05, CAMS, 42)} hit={br}>
      <Road crew t={30 + f / 30} roll={0} cut={0} crowd={0.15} ropes={false} pull={0} brake={brake}>
        <Timber at={onRath(-9, 0, -3)} />
        <Carpenters f={f} />
        <Engineer at={ENG_AT} yaw={2.24 - 1.45 * k01(f, rup - 30, 16)} f={f} give={push} reach={grab} reachK={reachK} />
        <Person feet={OFF_AT} yaw={-2.36} lean={0.08 - 0.05 * push} shirt="#e8b23a" hands={[hOut, onRath(-4.05, 1.0, 7.25)]} />
        <mesh position={[hOut[0], hOut[1] + 0.06, hOut[2]]} rotation-y={0.2}><boxGeometry args={[0.16, 0.1, 0.012]} /><meshStandardMaterial color="#f3ead2" roughness={0.8} /></mesh>
      </Road>
    </World>
  );
};
export default Payoff;
