// Physics (flat, the investigator's desk: graph paper): a side-view sketch of the stack climbing up the sheet. The
// diagram draws on; a red HOW? tag at the wing's edge; the foam block lags behind as drag arrows push it back; air
// streaks pour down past the stack; a big arrow drives the stack (and its wing) up the sheet; the wing's edge meets
// the block in a red burst. Relative motion, not to scale.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { cue } from "../../three/index";
import { AMBER, ArrowSvg, BLUE, Chip, Desk, INK, k01, moments, punch, RED, TypeText } from "./ui";

const TANK_X = 430, TANK_W = 150, TOP = 330, BOT = 1240;
const ORB_X = TANK_X + TANK_W + 14, ORB_W = 120;
const RAMP = { x: ORB_X - 4, y: 470 };
const EDGE = { x: ORB_X + 40, y: 900 };

const Physics: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const draw = 0.35 + 0.65 * cue(t, 0, 12);
  const lag = cue(t, e("slowed"), 34);
  const meet = cue(t, e("climbing"), Math.max(8, e("slammed") - e("climbing")));
  const fall = Math.min(1, 0.55 * lag + 0.45 * meet);
  const bx = RAMP.x + 30 + (EDGE.x - RAMP.x - 30) * fall + 18 * Math.sin(t / 7) * (1 - fall);
  const by = RAMP.y + (EDGE.y - RAMP.y - 40) * fall;
  const hit = t >= e("slammed");
  const burst = hit ? k01((t - e("slammed")) / 16) : 0;
  const climbOff = -26 * cue(t, e("climbing"), 30); // the stack itself moves up the sheet
  const streaks = 0.45 + 0.55 * cue(t, e("rushing") - 4, 10);

  // camera: wide, then medium on the block, close on the meeting point
  let zoom = 1, cx = 540, cy = 860;
  const z1 = cue(t, e("slowed"), 14), z2 = cue(t, e("slammed") - 4, 12);
  zoom = 1 + 0.08 * z1 + 0.07 * z2;
  cx = 560 + 20 * z2 + 18 * Math.sin(t / 40); cy = 860 - 20 * z1 + 60 * z2 + 30 * Math.sin(t / 33);

  return (
    <Desk t={t} zoom={zoom} cx={cx} cy={cy} html={<Chip t={t} at={-30} text="SPEED, NOT WEIGHT" top={300} size={50} color={RED} border={RED} hit={e("slammed")} />}>
      {/* air rushing down past the stack */}
      {streaks > 0 && Array.from({ length: 14 }, (_, i) => {
        const x = 150 + i * 62, len = 90 + (i % 3) * 40;
        const y = ((t * (9 + (i % 4) * 3) + i * 137) % 1300) + 150;
        return <line key={i} x1={x} y1={y} x2={x} y2={y + len} stroke={BLUE} strokeWidth={5} strokeLinecap="round" opacity={0.55 * streaks} />;
      })}
      <g transform={`translate(0 ${climbOff})`} opacity={draw}>
        {/* the tank (ogive top), a booster behind it, the orbiter in front */}
        <path d={`M ${TANK_X} ${BOT} L ${TANK_X} ${TOP + 140} Q ${TANK_X + TANK_W / 2} ${TOP - 60} ${TANK_X + TANK_W} ${TOP + 140} L ${TANK_X + TANK_W} ${BOT} Z`} fill="#e2a06a" stroke={INK} strokeWidth={5} />
        <path d={`M ${TANK_X - 70} ${BOT + 20} L ${TANK_X - 70} ${TOP + 230} L ${TANK_X - 35} ${TOP + 170} L ${TANK_X} ${TOP + 230} L ${TANK_X} ${BOT + 20} Z`} fill="#f4f0e8" stroke={INK} strokeWidth={4} />
        <path d={`M ${ORB_X} ${BOT - 60} L ${ORB_X} ${TOP + 230} Q ${ORB_X + ORB_W / 2} ${TOP + 60} ${ORB_X + ORB_W} ${TOP + 230} L ${ORB_X + ORB_W} ${BOT - 60} Z`} fill="#fbfaf6" stroke={INK} strokeWidth={5} />
        {/* the wing seen side-on: its leading edge, highlighted */}
        <path d={`M ${ORB_X} ${EDGE.y - 60} L ${ORB_X + 70} ${BOT - 120} L ${ORB_X} ${BOT - 100} Z`} fill="#3b3e44" stroke={INK} strokeWidth={4} />
        <Alive x={ORB_X + 35} y={EDGE.y} hit={e("climbing")}>
          <line x1={ORB_X} y1={EDGE.y - 60} x2={ORB_X + 70} y2={BOT - 120} stroke={hit ? RED : AMBER} strokeWidth={12} strokeLinecap="round" />
        </Alive>
        <rect x={RAMP.x - 6} y={RAMP.y - 30} width={20} height={44} fill="#c4682c" stroke={INK} strokeWidth={3} />
        {/* the climb arrow on the stack's left */}
        <ArrowSvg x1={250} y1={1150} x2={250} y2={420} k={0.35 + 0.65 * cue(t, e("climbing") - 2, 12)} color={BLUE} w={22} />
        <TypeText x={150} y={380} t={t} at={e("climbing")} text="CLIMBING" size={46} color={BLUE} />
      </g>
      {/* the foam block, lagging behind; drag arrows push it back down the sheet */}
      {!hit ? (
        <Alive x={bx} y={by + climbOff * (1 - fall)} hit={e("slowed")} ring={RED}>
          <g transform={`translate(${bx} ${by + climbOff * (1 - fall)}) rotate(${t * 4})`} opacity={draw}>
            <rect x={-34} y={-22} width={68} height={44} fill="#c4682c" stroke={INK} strokeWidth={4} transform={`scale(${1 + 0.15 * punch(t, e("slowed"))})`} />
          </g>
        </Alive>
      ) : null}
      {!hit && lag > 0 ? [0, 1, 2].map((i) => (
        <ArrowSvg key={i} x1={bx + 90 + i * 40} y1={by - 120} x2={bx + 90 + i * 40} y2={by - 30} k={k01(lag * 2 - i * 0.2)} color={INK} w={8} />
      )) : null}
      <TypeText x={740} y={560} t={t} at={e("slowed")} text="DRAG" size={48} color={INK} />
      <TypeText x={740} y={490} t={t} at={-30} text="FOAM" size={48} color={AMBER} />
      {/* the question at the wing's edge, then the red impact burst */}
      {hit ? (
        <g transform={`translate(${EDGE.x} ${EDGE.y + climbOff})`}>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2, r0 = 20, r1 = 30 + 130 * burst;
            return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={1 - burst * 0.5} />;
          })}
          <circle r={26 + 30 * burst} fill="none" stroke={RED} strokeWidth={8} />
          <text x={140} y={-80} fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={56} fill={RED} stroke="#f1ead9" strokeWidth={8} paintOrder="stroke">IMPACT</text>
        </g>
      ) : null}
    </Desk>
  );
};
export default Physics;
