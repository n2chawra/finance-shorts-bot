// Units: "It gave the number in pounds of force. NASA's navigators read it as newtons."
// The same diagram, matched from the Lockheed beat: the card's unit stamps on, POUND-FORCE · SECONDS ("pounds");
// it arrives at NASA JPL's navigation computer at the bottom ("navigators"); its unit flips to NEWTON · SECONDS in
// red and the push arrow on the card shrinks to the size the navigators counted ("newtons").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, View } from "../../flat/kit";
import { Flat, RED } from "./World";
import { BOT_Y, Card, cardAt, Computer, DataLine, LINE_X, OrbiterIcon, StampText, TOP_Y } from "./Diagram";

// one pound-force is about 4.45 newtons: read as newtons, each push looks that many times smaller
const LBF_IN_N = 4.448;

const Units: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const pounds = m.at("pounds", 8), nav = m.at("navigators", 40), newtons = m.at("newtons", 60);
  const travel = 0.4 + m.lerp([pounds + 12, nav + 6], [0, 0.6]);
  const cardY = cardAt(travel);
  const flip = m.lerp([newtons, newtons + 14], [0, 1]);
  const len = 1 - (1 - 1 / LBF_IN_N) * flip;
  const unit = flip > 0.5 ? "IN NEWTONS" : t >= pounds ? "IN POUNDS" : "";
  const zoom = m.lerp([pounds + 6, nav + 12], [1.17, 1.0]) + 0.02 * m.pulse(newtons + 4, 10);
  return (
    <Flat t={t} tag="as reported">
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <View zoom={zoom} cx={540} cy={m.lerp([pounds + 6, nav + 12], [620, 1000])}>
          <Computer x={540} y={TOP_Y} name="" logo="lockheed-martin" logoS={110} sub="GROUND SOFTWARE" screen={<OrbiterIcon s={0.8} />} k={1 - m.lerp([nav, nav + 20], [0, 0.6])} />
          <DataLine k={1} flow={t} />
          <Computer x={540} y={BOT_Y} name="JPL NAVIGATION" logo="nasa-meatball" logoS={90} logoX={-240} k={m.lerp([0, 12], [0.35, 1])} glowK={t >= nav ? 1 : 0.3}
            screen={<path d="M -110,10 Q 0,-60 110,-10" fill="none" stroke={t >= newtons ? RED : "#9fe0d4"} strokeWidth={6} strokeDasharray={t >= newtons ? "14 10" : undefined} />} />
          <Card x={LINE_X} y={cardY} len={len} unit={unit} unitColor={flip > 0.5 ? RED : "#2b2418"} s={1} />
          <StampText x={LINE_X - 330} y={cardY + 20} text="POUNDS" k={m.pop(pounds, 10, 200) * (1 - flip)} color="#b0581a" />
          <StampText x={LINE_X - 330} y={cardY + 20} text="NEWTONS" k={m.pop(newtons, 10, 200)} />
        </View>
      </svg>
    </Flat>
  );
};
export default Units;
