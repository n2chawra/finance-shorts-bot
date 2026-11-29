// Lockheed: "Software at Lockheed Martin, which built it, worked out each push on the ground."
// The ground-software diagram: Lockheed Martin's computer draws on ("Software"), a small orbiter on its screen
// ("built"); a thruster puff flies into the computer and a number card comes out ("push"); the card travels
// down the data line toward the bottom of the frame ("ground").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, View } from "../../flat/kit";
import { Flat } from "./World";
import { Card, cardAt, Computer, DataLine, LINE_X, OrbiterIcon, TOP_Y } from "./Diagram";

const Lockheed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const sw = m.at("lockheed", 2), built = m.at("built", 25), push = m.at("push", 45), ground = m.at("ground", 62);
  const draw = m.lerp([sw, sw + 12], [0, 1]);
  const puff = m.lerp([push - 10, push + 4], [0, 1]);
  const out = m.pop(push + 4, 12, 170);
  const travel = m.lerp([ground, m.end + 10], [0, 0.4]);
  const cardY = cardAt(travel);
  const zoom = m.lerp([0, push], [1.0, 1.05]) + m.lerp([push, push + 12], [0, 0.08]) - m.lerp([ground, ground + 18], [0, 0.08]);
  return (
    <Flat t={t} tag="as reported">
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <View zoom={zoom + 0.12} cx={540} cy={620}>
          <Computer x={540} y={TOP_Y} name="" logo="lockheed-martin" logoS={110} sub="GROUND SOFTWARE" k={draw}
            screen={t >= built ? <OrbiterIcon s={0.8 + 0.1 * m.pop(built, 10, 200)} /> : null} glowK={0.5 + 0.5 * Math.sin(t * 0.3)} />
          {/* a thruster puff flying in from the left */}
          {puff > 0 && puff < 1 ? (
            <g transform={`translate(${60 + 330 * puff} ${TOP_Y + 130})`} opacity={1 - puff * 0.6}>
              <circle r={36} fill="#cfe6ff" opacity={0.85} /><circle r={60} fill="#cfe6ff" opacity={0.25} />
            </g>
          ) : null}
          <DataLine k={m.lerp([push, push + 14], [0, 1])} flow={t} />
          {out > 0 ? <Card x={LINE_X} y={cardY} len={1} unit="" s={0.6 + 0.4 * Math.min(1, out)} /> : null}
        </View>
      </svg>
    </Flat>
  );
};
export default Lockheed;
