// Cockpit (flat, clay studio): the One-Eleven's cockpit cut open from the left side, nose to the right, the captain's
// windscreen gone. The captain lies out over the nose, his legs still inside; a cabin crew member comes in through the
// door ("crew") and grips his legs ("held"), close on the hands ("legs"); the co-pilot flies on, the runway rises into
// the far window and the jet levels onto it ("landed"); HE SURVIVED types on the cockpit wall ("survived").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { AMBER, Grid, INK, moments, RED, sm, TypeText } from "./ui";

const Cockpit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const r = (at: number, len = 12) => sm((t - at) / len);
  const inCrew = r(Math.min(e("crew"), 3), 16);
  const grip = r(e("held"), 10);
  const land = r(e("landed"), 30);
  const saved = r(e("survived"), 10);
  const zoom = 1.12 + 0.16 * r(e("legs"), 16) - 0.16 * r(e("landed"), 18) + 0.02 * r(e("survived"), 14);
  const cx = 600 + 160 * r(e("legs"), 16) - 160 * r(e("landed"), 18);
  const cy = 980 - 80 * r(e("legs"), 16) + 80 * r(e("landed"), 18);
  const pitch = -6 * (1 - land) + 0;
  const shake = (1 - land) * 3 * Math.sin(t / 2.3);
  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} tag="as reported">
      <rect x={-300} y={0} width={1700} height={1920} fill="#7fa9d3" opacity={0.35} />
      {/* cloud below until the runway rises into view */}
      {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={-200 + i * 180 - ((t * 3) % 180)} cy={1460 + 40 * (i % 2)} rx={170} ry={70} fill="#f4f7fb" opacity={0.85 * (1 - land)} />)}
      {/* the runway rising into view */}
      <g opacity={land}>
        <rect x={-300} y={1520 - 220 * land} width={1700} height={400} fill="#2c2f33" />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-260 + i * 220 - (t * 8) % 220} y={1600 - 220 * land} width={110} height={16} fill="#f2f4f5" />)}
      </g>
      <g transform={`rotate(${pitch} 540 1000) translate(${shake} 0)`}>
        {/* the cut-open nose: skin outline, floor, the empty windscreen frame */}
        <path d="M -300 600 L 700 600 Q 900 610 1080 760 L 1180 980 Q 1120 1240 880 1300 L -300 1300 Z" fill="#e3e5e9" stroke={INK} strokeWidth={6} />
        <path d="M -260 650 L 690 650 Q 860 660 1000 780 L 1080 980 Q 1040 1190 860 1240 L -260 1240 Z" fill="#2a2d35" />
        <rect x={-260} y={1150} width={1260} height={90} fill="#3a3d45" />
        {/* the empty windscreen frame, red at its edge */}
        <path d="M 700 600 Q 900 610 1000 700" stroke={RED} strokeWidth={14} fill="none" />
        {/* instrument panel */}
        <rect x={780} y={900} width={180} height={160} rx={10} fill="#16181d" stroke="#8a8f99" strokeWidth={3} />
        {Array.from({ length: 4 }, (_, i) => <circle key={i} cx={820 + (i % 2) * 90} cy={940 + Math.floor(i / 2) * 75} r={26} fill="#0b0c10" stroke={AMBER} strokeWidth={3} />)}
        {/* the co-pilot, seated in the far seat, flying on */}
        <Alive x={400} y={1150} hit={e("landed")}>
          <Char x={400} y={1150} s={110} sit outfit="suit" top="#1d2a4f" hat="#1d2a4f" face="worried" look={[1, 0]} armR={[80, 60]} armL={[70, 60]} />
        </Alive>
        {/* the captain: legs inside, caught over the glare shield, the rest of him out over the nose, his shirt
            fluttering in the airflow (no harm shown) */}
        <g>
          {[0, 1].map((i) => (
            <polyline key={i} points={`${935 - i * 14},${690 + i * 14} ${830 - i * 18},${855 + i * 8} ${770 - i * 16},${955 + i * 6}`}
              fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {[0, 1].map((i) => (
            <polyline key={`p${i}`} points={`${935 - i * 14},${690 + i * 14} ${830 - i * 18},${855 + i * 8} ${770 - i * 16},${955 + i * 6}`}
              fill="none" stroke="#4a5d8c" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
          ))}
          <g transform={`rotate(${-58 + 4 * Math.sin(t / 3.1)} 980 640)`}>
            <Char x={980} y={640} s={140} outfit="shirt" top="#f2f4f5" hair="bald" face="neutral" look={[0, 1]}
              armL={[160 + 10 * Math.sin(t / 2.2), 170]} armR={[170 + 8 * Math.sin(t / 2.7 + 1), 175]} />
          </g>
        </g>
        {/* the cabin crew member: in through the door on "crew", leaning in and gripping his shins on "held" */}
        <g transform={`translate(${-420 * (1 - inCrew)} 0) rotate(${8 * grip} ${660} 1150)`}>
          <Char x={660} y={1150} s={130} outfit="suit" top="#c8102e" face="worried" look={[1, -0.8]}
            armR={[60 + 62 * grip, 50 + 58 * grip]} armL={[-(40 + 80 * grip), -(30 + 80 * grip)]} />
        </g>
        {grip > 0 && <circle cx={800} cy={880} r={44 * grip + 4 * Math.sin(t / 3)} fill="none" stroke={AMBER} strokeWidth={6} opacity={0.9} />}
      </g>
      <TypeText x={620} y={1280} t={t} at={e("survived")} text="HE SURVIVED" size={84} color={AMBER} anchor="middle" />
      {saved > 0 && <rect x={380} y={1300} width={480 * saved} height={8} fill={AMBER} />}
    </Grid>
  );
};
export default Cockpit;
