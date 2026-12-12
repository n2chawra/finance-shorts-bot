// Payoff: "अप्रैल तक {fact1} फ़ोन ट्रेस हुए।"
// The police property room: "अप्रैल": phones drop one by one into the trays and the register board's count starts
// to paint; while the figure is spoken the camera pulls back along the filling trays (1.2 s, 2.4 s); "फ़ोन": a last
// phone drops in and the count finishes; "ट्रेस हुए।": the camera settles on the board.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { AbsoluteFill } from "remotion";
import { motion, SourceLine } from "../../flat/kit";
import { PROP, RegisterBoard } from "../../three/daylight/imei";
import { camAt, k01, Property } from "./props";

type Params = { fig?: { traced?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const traced = (p.beat.params as Params).fig?.traced ?? "";
  const april = m.at("अप्रैल", 2);
  const ph = m.at("फ़ोन", 100);
  const found = m.at("ट्रेस", 116);
  // three sizes in two eased moves: the trays as phones drop in, one pull back that brings the board into frame while
  // the figure is said, then in on the board on "ट्रेस"
  const pose = camAt(f, [
    { at: 0, pos: [-0.2, 1.45, 1.7], look: [-0.2, 1.15, 0.1], fov: 46 },
    { at: 24, pos: [0.8, 1.8, 3.2], look: [-0.1, 1.4, -0.4], fov: 46 },
    { at: found, pos: [0.1, 1.95, 1.9], look: [PROP.board[0], PROP.board[1] - 0.05, PROP.board[2]], fov: 40 },
  ], 22);
  return (
    <AbsoluteFill>
    <Property f={f} pose={pose} fill={0.15 + 0.85 * k01(f, april, Math.max(20, ph - april + 6))}>
      <Punch f={f} hit={found} at={PROP.board} amt={0.06}>
        <RegisterBoard at={PROP.board} l1="PHONES TRACED" f1={traced} k1={k01(f, april, Math.max(12, ph - april))} />
      </Punch>
    </Property>
    <SourceLine p={p} />
    </AbsoluteFill>
  );
};
export default Payoff;
