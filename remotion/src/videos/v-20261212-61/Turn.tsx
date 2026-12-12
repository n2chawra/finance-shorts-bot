// "और रूस? वो पूरे भारत से भी {irc_ratio} बड़ा है।" India lifts off its place on "और", Russia traces on "रूस", the first
// whole India lands on European Russia on "वो", two more across Siberia on "पूरे", the last two in the east on "भारत",
// the ratio sign slams onto the Arctic on "बड़ा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { IndiaLift, northRot } from "../../flat/india";
import { useMap } from "../../flat/map";
import { Arctic, F, INDIAS, RUS, SAFF, Sign, lerpFrame, type LL } from "./props";

type Params = { fig?: { ratio?: string } };
const HOMEIN: LL = [79.4, 22.6];

const Flying: React.FC<{ to: LL; k: number; fill?: string; lines?: boolean }> = ({ to, k, fill = SAFF, lines = false }) => {
  const { proj } = useMap();
  if (k <= 0) return null;
  const here: LL = [HOMEIN[0] + (to[0] - HOMEIN[0]) * k, HOMEIN[1] + (to[1] - HOMEIN[1]) * k];
  return <g transform={`translate(0 ${-Math.sin(Math.PI * k) * 60})`}><IndiaLift to={to} k={k} fill={fill} o={0.9} lines={lines} rot={northRot(proj as unknown as (p: LL) => LL | null, here)} /></g>;
};

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const au = m.at("aur", 0), ro = m.at("roos", 8), vo = m.at("vo", 22), po = m.at("poore", 30), bh = m.at("bharat", 40), bi = m.at("bhi", 50), ba = m.at("bada", 60);
  // one calm move: from the wide frame up onto Russia as the Indias land (from "पूरे" to past "भारत"), then it holds
  const frame0 = lerpFrame(F.wide, F.top, m.lerp([po - 4, bh + 30], [0, 1]));
  const frame = { center: [frame0.center[0] + m.lerp([po - 4, bh + 30], [0, 6]), frame0.center[1]] as LL, scale: frame0.scale };
  // the ratio is on screen when it is heard (it is spoken between "भी" and "बड़ा")
  const fig = bi + Math.round((ba - bi) * 0.3);
  const starts = [vo - 14, po - 10, po - 4, bh - 10, bh - 4];
  return (
    <Stage p={p} bg="#2d5b80" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ba + 4, 10)}>
        <Arctic frame={frame} russia={{ fill: RUS, flag: "Russia", k: 0.7, trace: m.lerp([ro, ro + 30], [0, 1]) }}>
          <g opacity={m.lerp([au, au + 6], [0, 0.35])}><IndiaLift to={HOMEIN} k={0} fill="#ffffff" lines={false} /></g>
          {INDIAS.map((to, i) => <Alive key={i} x={540} y={800} hit={starts[i]! + 16}><Flying to={to} k={m.lerp([starts[i]!, starts[i]! + 16], [0, 1])} fill={m.pulse(bi + 2 + i * 4, 10) > 0.3 ? "#ffd84a" : i % 2 ? "#f6a95c" : SAFF} lines /></Alive>)}
        </Arctic>
      </View>
      <Alive x={540} y={330} hit={ba + 2}><Sign x={540} y={330} k={m.pop(fig, 10)} top="भारत से" value={fg?.ratio ?? ""} fill={SAFF} /></Alive>
    </Stage>
  );
};

export default Turn;
