// Payoff: "ऐसी मार्टिन बेकर सीटें अब तक {fact1} से ज़्यादा जानें बचा चुकी हैं।"
// Back on the runway: "ऐसी": the Tejas stands whole again, canopy shut; "सीटें": a board by the runway edge turns to
// face us, its label painting on; "तक": the figure starts counting on the board; "ज़्यादा": it lands; "जानें": small parachutes drift
// down beyond the board; "बचा": the camera settles on the hook's first view.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { BaseBoard, Chute as Canopy, Fighter, Pilot } from "../../three/daylight/ejection";
import { Base, camFlow, FIRST, JET_AT, k01 } from "./props";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { saved?: string } };
const BOARD: V3 = [-4, 0, 2];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig?.saved ?? "";
  const such = m.at("ऐसी", 2);
  const seats = m.at("सीटें", 20);
  const until = m.at("तक", 30);
  const more = m.at("ज़्यादा", 44);
  const lives = m.at("जानें", 50);
  const turn = -(1 - k01(f, seats, 16)) * 1.6;
  // back on the runway: a slow drift on the whole jet, an eased swing to the board as it turns and counts, then on
  // "जानें" an eased glide back to the hook's first view (the loop) while the rescued pilots drift down beyond
  const pose = camFlow(f, [
    { at: 0, pos: [22, 2.0, 21], look: [2.4, 1.9, 9.6], fov: 42 },
    { at: such, pos: [21, 2.2, 21], look: [3, 2.0, 10], fov: 42 },
    { at: seats, pos: [8, 6.5, 14], look: [BOARD[0], 2.8, BOARD[2]], fov: 40 },
    { at: lives, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov ?? 40 },
  ], 38, 0.1);
  return (
    <Base f={f} pose={pose} overlay={<SourceLine p={p} />}>
      <group position={JET_AT}><Fighter f={f} /></group>
      <Punch f={f} hit={more} at={[BOARD[0], 2.8, BOARD[2]]} amt={0.06}>
        <BaseBoard at={BOARD} yaw={0.83 + turn} label="से ज़्यादा जानें बचीं" text={countText(fig, k01(f, until, Math.max(10, more - until)))} k={k01(f, until - 2, 6)} />
      </Punch>
      {[0, 1, 2].map((i) => { const t = f - lives - i * 4; if (t < 0) return null; return <group key={i} position={[BOARD[0] - 6 - i * 4.5, 11 - Math.min(8, t * 0.12), BOARD[2] - 7 - i * 2]} rotation-z={Math.sin(f * 0.07 + i) * 0.08}><Canopy open={k01(t, 0, 10)} r={1.5} to={[0, -1.9, 0]} f={f + i * 9} /><group position={[0, -2.3, 0]} scale={0.85}><Pilot hang={1} /></group></group>; })}
    </Base>
  );
};
export default Payoff;
