// Hangar (flat, clay studio at night): the maintenance hangar, on the night shift the day before. The One-Eleven's nose drawn big from
// the side under work lamps; the lamps flicker on ("How"), the wall clock's hand sweeps ("night"), the shift manager
// climbs the platform by the cockpit ("manager"), lifts the new windscreen into its frame ("fitted"), and the camera
// pulls back to the empty hangar floor, ONE MAN ("alone").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { AMBER, Chip, Grid, INK, moments, sm, StampHtml, TypeText } from "./ui";

const TOP = 640, BOT = 1180; // fuselage top and bottom on screen
const WX = 860, WY = 720; // the captain's windscreen opening

const Hangar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const r = (at: number, len = 12) => sm((t - at) / len);
  const lamps = r(Math.min(e("How"), 3), 8);
  const clock = r(e("night"), 30);
  const climb = r(e("manager"), 20);
  const fit = r(e("fitted"), 22);
  const back = r(e("alone"), 18);
  const zoom = 1 + 0.22 * r(e("manager"), 16) - 0.22 * back;
  const cx = 640 + 120 * r(e("manager"), 16) - 120 * back;
  const cy = 900 - 60 * r(e("manager"), 16) + 60 * back;
  const deckY = 1500 - 340 * climb;
  const charX = 620 + 60 * climb;
  // the pane travels from the floor rack into the frame
  const pane: [number, number] = [560 + (WX - 560) * fit, 1380 + (WY - 1380) * fit - 120 * Math.sin(fit * Math.PI)];
  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} tag="as reported"
      html={<>
        <Chip t={t} at={Math.min(e("How"), 4)} text="NIGHT SHIFT · DAY BEFORE" top={300} size={46} />
        {t >= e("alone") && <StampHtml t={t} at={e("alone")} text="ONE MAN" x={300} y={1120} size={84} color={AMBER} />}
      </>}>
      <rect x={-400} y={0} width={1900} height={1920} fill="#101114" />
      {/* roof trusses and the work lamps */}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <line x1={-400 + i * 240} y1={140} x2={-280 + i * 240} y2={380} stroke="#2c2c33" strokeWidth={10} />
          <line x1={-160 + i * 240} y1={140} x2={-280 + i * 240} y2={380} stroke="#2c2c33" strokeWidth={10} />
          <circle cx={-280 + i * 240} cy={400} r={20} fill="#ffe9b0" opacity={(0.15 + 0.8 * lamps) * (0.9 + 0.1 * Math.sin(t / 6 + i))} />
          <polygon points={`${-280 + i * 240},410 ${-400 + i * 240},1500 ${-160 + i * 240},1500`} fill="#ffe9b0" opacity={0.05 * lamps} />
        </g>
      ))}
      {/* the wall clock, its minute hand sweeping */}
      <g transform="translate(180 560)">
        <circle r={78} fill="#e9e2d6" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-62} x2={0} y2={-70} stroke="#222" strokeWidth={5} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-38} stroke="#222" strokeWidth={8} transform={`rotate(${60 + 30 * clock})`} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={-58} stroke="#c8102e" strokeWidth={5} transform={`rotate(${clock * 360 + t * 2})`} strokeLinecap="round" />
      </g>
      <rect x={-400} y={1500} width={1900} height={420} fill="#1b1b20" />
      {/* the nose, pointing right, in BA's grey and navy */}
      <path d={`M -400 ${TOP} L 900 ${TOP} Q 1180 ${TOP + 20} 1320 ${(TOP + BOT) / 2 + 60} Q 1200 ${BOT} 960 ${BOT} L -400 ${BOT} Z`} fill="#e3e5e9" stroke={INK} strokeWidth={6} />
      <path d={`M -400 ${BOT - 160} L 1030 ${BOT - 160} Q 1150 ${BOT - 120} 1250 ${BOT - 60} L 1200 ${BOT - 20} Q 1100 ${BOT} 960 ${BOT} L -400 ${BOT} Z`} fill="#1d2a4f" />
      <rect x={-400} y={BOT - 190} width={1420} height={16} fill="#c8102e" />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-340 + i * 120} y={760} width={52} height={70} rx={22} fill="#1b2433" stroke={INK} strokeWidth={3} />)}
      {/* the cockpit glazing: the side window and the empty windscreen opening */}
      <path d={`M 700 ${WY - 50} L 800 ${WY - 50} L 790 ${WY + 60} L 700 ${WY + 60} Z`} fill="#1b2433" stroke={INK} strokeWidth={4} />
      <path d={`M ${WX - 50} ${WY - 50} L ${WX + 90} ${WY - 30} L ${WX + 60} ${WY + 60} L ${WX - 50} ${WY + 60} Z`} fill="#050608" stroke={AMBER} strokeWidth={6} strokeDasharray={fit >= 1 ? "0" : "14 10"} />
      {/* the work platform and the shift manager */}
      <rect x={480} y={deckY - 20} width={340} height={30} fill="#d38a1e" stroke={INK} strokeWidth={4} />
      <rect x={480} y={deckY - 120} width={340} height={10} fill="#d38a1e" />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={500 + i * 100} y1={deckY} x2={500 + i * 100} y2={1500} stroke="#9a6a20" strokeWidth={10} />)}
      <Alive x={charX} y={deckY - 20} hit={e("fitted")}>
        <Char x={charX} y={deckY - 20} s={120} outfit="shirt" top="#2b3f66" hat="#f2c230" face="neutral" look={[0.8, -0.3]}
          armR={[fit > 0 && fit < 1 ? 120 : 60, fit > 0 && fit < 1 ? 150 : 40]} armL={[fit > 0 && fit < 1 ? 110 : 20, 140]} />
      </Alive>
      {/* the new windscreen on its way into the frame */}
      <g transform={`translate(${pane[0]} ${pane[1]}) rotate(${-10 + 10 * fit})`} opacity={fit >= 1 ? 0.85 : 1}>
        <path d="M -55 -55 L 85 -35 L 55 55 L -55 55 Z" fill="#9fd0ea" opacity={0.75} stroke={INK} strokeWidth={5} />
        {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-48 + i * 17} cy={-48 + i * 2.6} r={4} fill="#c9ced6" />)}
      </g>
      <TypeText x={WX - 40} y={WY - 80} t={t} at={e("fitted")} text="NEW WINDSCREEN" size={46} color={AMBER} anchor="middle" />
    </Grid>
  );
};
export default Hangar;
