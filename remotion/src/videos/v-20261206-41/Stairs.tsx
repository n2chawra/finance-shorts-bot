// Stairs (flat, morning on the ramp at Hilo): the Boeing's forward fuselage with its front door open at the top of the
// boarding stairs, passengers climbing. One passenger on the stairs looks up; close on a crack along the seam above
// the door, a ring draws round it, SAME SEAM types on; she steps in through the door.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive, Ring } from "../../flat/life";
import { AMBER, Chip, Grid, INK, moments, RED, sm, TypeText } from "./ui";

const TOP = 420, BOT = 980; // fuselage edges
const DOOR_X = 640, SEAM_Y = 560;

const Stairs: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const r = (at: number, len = 12) => sm((t - at) / len);
  const look = r(e("passenger"), 10);
  const crack = r(e("crack"), 12);
  const inside = r(e("boarded"), 22);
  const zoom = 1 + 0.12 * r(e("passenger"), 18) + 0.16 * r(e("crack"), 14) - 0.18 * r(e("boarded"), 18);
  const cx = 560 + 60 * r(e("crack"), 14);
  const cy = 900 - 220 * r(e("crack"), 14) + 180 * r(e("boarded"), 18);
  // the stairs run from the ground (x 60, y 1500) up to the door sill (x DOOR_X - 60, y BOT - 40)
  const st = (u: number): [number, number] => [60 + (DOOR_X - 120) * u, 1500 - (1500 - (BOT - 40)) * u];
  const climb = (i: number) => Math.min(0.98, ((t + i * 40) / 260) % 1);
  const she = st(0.72 + 0.26 * inside);
  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} tag="reported"
      html={<>
        <Chip t={t} at={-40} text="MORNING · HILO" top={300} size={46} border={AMBER} />
      </>}>
      {/* morning sky and the ramp */}
      <rect x={-400} y={-200} width={1900} height={1700} fill="#7fb2dd" />
      <rect x={-400} y={1200} width={1900} height={900} fill="#4b5259" />
      <circle cx={180} cy={250} r={70} fill="#fff3c2" opacity={0.9} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 420 + t * 0.6) % 1700) - 300} cy={300 + i * 70} rx={130} ry={34} fill="#eef6ff" opacity={0.8} />)}
      {/* the fuselage, nose to the right, the door open at DOOR_X */}
      <path d={`M -400 ${TOP} L 1100 ${TOP} Q 1400 ${TOP} 1440 ${(TOP + BOT) / 2 + 60} Q 1380 ${BOT} 1100 ${BOT} L -400 ${BOT} Z`} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
      <rect x={-400} y={BOT - 170} width={1800} height={30} fill="#d0463a" />
      <rect x={-400} y={BOT - 130} width={1800} height={16} fill="#e07a2b" />
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-340 + i * 150} y={700} width={60} height={80} rx={26} fill="#1b2433" stroke={INK} strokeWidth={3} />)}
      <rect x={DOOR_X - 70} y={620} width={150} height={BOT - 640} rx={18} fill="#2a2f38" stroke={INK} strokeWidth={5} />
      <rect x={DOOR_X + 82} y={630} width={70} height={BOT - 660} rx={14} fill="#e6e2d8" stroke={INK} strokeWidth={4} />
      {/* the seam above the door with its rivets, and the crack */}
      <line x1={-400} y1={SEAM_Y} x2={1200} y2={SEAM_Y} stroke="#8d98a5" strokeWidth={5} />
      {Array.from({ length: 32 }, (_, i) => <circle key={i} cx={-380 + i * 50} cy={SEAM_Y} r={5} fill="#8d98a5" />)}
      <path d={`M ${DOOR_X - 120} ${SEAM_Y} l 40 -5 l 30 7 l 45 -6 l 35 5 l 40 -4`} stroke={RED} strokeWidth={4 + 3 * crack} fill="none" opacity={0.45 + 0.55 * crack} />
      {crack > 0 && <Ring x={DOOR_X - 25} y={SEAM_Y} r={150} ry={60} k={crack} color={AMBER} hit={e("seam")} />}
      <TypeText x={DOOR_X - 230} y={SEAM_Y - 80} t={t} at={e("seam")} text="SAME SEAM" size={52} color={RED} />
      {/* the boarding stairs */}
      <polygon points={`${st(0)[0] - 30},${st(0)[1]} ${st(1)[0]},${st(1)[1]} ${st(1)[0]},${st(1)[1] + 40} ${st(0)[0] - 30},${st(0)[1] + 40}`} fill="#c9ccd2" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 14 }, (_, i) => { const a = st(i / 14); return <line key={i} x1={a[0] - 10} y1={a[1]} x2={a[0] + 30} y2={a[1]} stroke={INK} strokeWidth={4} />; })}
      <line x1={st(0)[0]} y1={st(0)[1] - 150} x2={st(1)[0]} y2={st(1)[1] - 150} stroke={INK} strokeWidth={8} />
      {/* passengers climbing (small, behind her) */}
      {[0, 1, 2].map((i) => {
        const u = climb(i) * 0.6;
        const [x, y] = st(u);
        return <Char key={i} x={x} y={y} s={70} outfit="shirt" top={["#d9534f", "#5cb85c", "#337ab7"][i]!} face="neutral" back armL={[10 + 8 * Math.sin(t / 6 + i), 10]} />;
      })}
      {/* the passenger who sees the crack */}
      <g opacity={1 - 0.9 * inside}>
        <Alive x={she[0]} y={she[1]} hit={e("passenger")}>
          <Char x={she[0]} y={she[1]} s={110} outfit="dress" top="#8e44ad" hair="long" face={look > 0.5 ? "worried" : "neutral"} look={[0.5 * look, -look]} armR={[20 + 60 * look, 20]} />
        </Alive>
      </g>
    </Grid>
  );
};
export default Stairs;
