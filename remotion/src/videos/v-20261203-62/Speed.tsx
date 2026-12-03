// Turn: "कुल {fact2} स्टेशन, और रफ़्तार होगी {fact3} किलोमीटर प्रति घंटा, जापान की शिंकानसेन तकनीक से।" The whole line glows on
// "कुल" with its station count tag on "स्टेशन"; a speedometer swings in on "रफ़्तार", its needle climbing to the speed on
// "घंटा"; on "जापान" a round inset with Japan's flag pops and on "तकनीक" a dotted arc runs from it to the train.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, countText, motion } from "../../flat/kit";
import { COL, DNH, GJ, MH, MapWith, Route, SCALE, Tag, on } from "./props";

const Speed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { stations?: string; speed?: string } }).fig ?? {};
  const ku = m.at("kul", 2), st = m.at("station", 14), ra = m.at("raftar", 30), gh = m.at("ghanta", 56), ja = m.at("japan", 66), tk = m.at("takneek", 84);
  const km = m.at("kmh", 44);
  const dial = m.pop(ra, 12), needle = m.lerp([ra + 4, gh], [0, 1]) ;
  const lit = m.pulse(km + 4, 10);
  const jp = m.pop(ja, 12), arc = m.lerp([tk, tk + 16], [0, 1]);
  const ang = -210 + 240 * needle;
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012) + 0.03 * m.lerp([ra, gh], [0, 1])}>
        <MapWith f={on(72.2, 21.0, SCALE.coast * 1.15, 260)} t={m.t} done={[MH, DNH, GJ]} dim={0.5}>
          <Route k={1} ts={0.45} t={m.t} gold={m.pulse(ku + 6, 14) > 0.3 ? 1 : 0} lights={0.9} />
        </MapWith>
      </View>
      <Tag x={300} y={300} k={m.pop(st, 12)} value={fig.stations ?? ""} unit="स्टेशन" size={72} fill="#fff4dc" />
      {dial > 0 ? (
        <g transform={`translate(640 ${760 + (1 - Math.min(1, dial)) * 400}) scale(${0.6 + 0.4 * Math.min(1, dial)})`}>
          <circle r={230} fill={INK} opacity={0.35} transform="translate(10 12)" />
          <circle r={230} fill={lit > 0.3 ? "#2b3d5a" : "#1d2a3d"} stroke={INK} strokeWidth={STROKE * 1.2} />
          <circle r={200} fill="none" stroke="#3b4a63" strokeWidth={22} />
          <path d={`M ${200 * Math.cos((-210 * Math.PI) / 180)} ${200 * Math.sin((-210 * Math.PI) / 180)} A 200 200 0 ${needle > 0.75 ? 1 : 0} 1 ${200 * Math.cos((ang * Math.PI) / 180)} ${200 * Math.sin((ang * Math.PI) / 180)}`} fill="none" stroke="#e8453c" strokeWidth={22} strokeLinecap="round" />
          <line x1={0} y1={0} x2={170 * Math.cos((ang * Math.PI) / 180)} y2={170 * Math.sin((ang * Math.PI) / 180)} stroke="#ffd84a" strokeWidth={12} strokeLinecap="round" />
          <circle r={20} fill="#ffd84a" stroke={INK} strokeWidth={4} />
          <Txt x={0} y={95} size={96} fill="#ffffff" weight={900}>{countText(fig.speed ?? "", needle)}</Txt>
          <Txt x={0} y={170} size={46} fill="#cfe3ff" weight={800}>किमी/घंटा</Txt>
        </g>
      ) : null}
      {jp > 0 ? (
        <g transform={`translate(760 330) scale(${0.75 + 0.25 * Math.min(1, jp)})`} opacity={Math.min(1, jp * 2)}>
          <circle r={120} fill={INK} opacity={0.35} transform="translate(8 10)" />
          <circle r={120} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
          <circle r={48} fill="#bc002d" />
          <Txt x={0} y={170} size={64} fill="#ffffff" weight={900} stroke={INK}>जापान</Txt>
        </g>
      ) : null}
      {arc > 0 ? <path d="M 700 440 Q 560 520 520 600" fill="none" stroke="#ffd84a" strokeWidth={8} strokeDasharray="16 12" strokeDashoffset={-m.t * 2} pathLength={1} opacity={arc} data-probe="skip" /> : null}
    </Stage>
  );
};
export default Speed;
