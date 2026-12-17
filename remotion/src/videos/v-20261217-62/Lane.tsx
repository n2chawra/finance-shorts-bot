// "आबादी के हिसाब से हिमाचल, यूपी से {per_ratio} आगे। देश का पहला परमवीर चक्र भी, हिमाचल के मेजर सोमनाथ शर्मा का।"
// Two village lanes, a hill lane above (pines, snowy peaks) and a plains lane below, the same row of seven houses in
// each. "आबादी": the houses pop up, house by house. "हिमाचल": jawans step out at door after door in the hill lane.
// "यूपी": villagers step out at the plains doors, and a single jawan among them. "se2": two more jawans step out in the
// hill lane. "आगे।": the ratio board drops in the sky and every hill jawan salutes. "पहला": the board leaves and the
// camera glides up to the hills as a Param Vir Chakra on its purple ribbon drops and swings over the hill lane.
// "मेजर": Major Somnath Sharma's statue (a Commons photo) drops in beside it, his name tag on "सोमनाथ".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Photo } from "../../studio/photo";
import { Board, GREEN, Jawan, Medal, Person, SAFF, Tag, swing } from "./props";

type Params = { fig?: { ratio?: string } };

const House: React.FC<{ x: number; y: number; k: number; wall: string; roof: string }> = ({ x, y, k, wall, roof }) => {
  if (k <= 0) return null;
  const s = Math.min(1.06, k) * 1.18;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Block x={-60} y={-80} w={120} h={100} r={6} fill={wall} sw={5} shadow={false} />
      <path d="M -74 -78 L 0 -140 L 74 -78 Z" fill={roof} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-18} y={-34} width={36} height={54} rx={4} fill="#6b4a2a" stroke={INK} strokeWidth={4} />
      <rect x={-48} y={-62} width={22} height={20} fill="#ffe7a0" stroke={INK} strokeWidth={3} />
    </g>
  );
};

const HILL = [0, 1, 3, 4, 6];   // the hill doors with a jawan (the first three on "हिमाचल", two more on "se2")
const PLAIN_JAWAN = 3;

const Lane: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig?.ratio ?? "";
  const ab = m.at("abadi", 0), hi = m.at("himachal", 24), yu = m.at("yupi", 44), s2 = m.at("se2", 54), aa = m.at("aage", 76), pe = m.at("pehla", 110), mj = m.at("major", 140), so = m.at("somnath", 150);
  const xs = Array.from({ length: 7 }, (_, i) => 96 + i * 148);
  const push = m.lerp([pe - 10, pe + 50], [0, 1], (x) => x * x * (3 - 2 * x));
  const out = m.lerp([pe - 2, pe + 10], [0, 1]);
  return (
    <Stage p={p} bg="#cfe9f7" vignette={0.25}>
      <View zoom={0.98 + 0.12 * push + m.wave(90, 0.006)} cx={540} cy={1000 - 170 * push}>
        <rect x={-300} y={-300} width={1680} height={1000} fill="#cfe9f7" />
        <path d="M -200 620 L 120 260 L 330 470 L 600 180 L 860 440 L 1280 620 Z" fill="#8fa3b5" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 60 330 L 120 260 L 180 330 L 150 315 L 120 340 L 90 315 Z M 540 245 L 600 180 L 660 245 L 630 232 L 600 255 L 570 232 Z" fill="#ffffff" stroke={INK} strokeWidth={4} />
        <rect x={-300} y={600} width={1680} height={400} fill="#5aa05a" />
        {[40, 250, 470, 690, 900, 1040].map((x, i) => (
          <g key={i} transform={`translate(${x} ${690 + (i % 2) * 22}) scale(0.7) rotate(${Math.sin(m.t / 30 + i) * 2})`} data-probe="skip">
            <rect x={-5} y={-20} width={10} height={24} fill="#5b3b22" />
            <path d="M 0 -110 L 34 -50 L 18 -50 L 44 -10 L -44 -10 L -18 -50 L -34 -50 Z" fill="#2f6b3a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        ))}
        <rect x={-300} y={1000} width={1680} height={1300} fill="#d9b458" />
        <line x1={-300} y1={1000} x2={1380} y2={1000} stroke={INK} strokeWidth={6} />
        <Alive x={220} y={650} k={m.pop(hi, 9)} idle={0.6}><Tag x={220} y={650} k={1} text="हिमाचल" bg={GREEN} fg="#ffffff" size={50} /></Alive>
        <Alive x={220} y={1060} k={m.pop(yu, 9)} idle={0.6}><Tag x={220} y={1060} k={1} text="उत्तर प्रदेश" bg={SAFF} size={50} /></Alive>
        {xs.map((x, i) => <House key={`h${i}`} x={x} y={900} k={m.pop(ab + i * 2, 9)} wall="#f3e3c3" roof="#a0522d" />)}
        {xs.map((x, i) => <House key={`p${i}`} x={x} y={1300} k={m.pop(ab + 6 + i * 2, 9)} wall="#f6e7c8" roof="#c8743a" />)}
        {HILL.map((i, j) => {
          const k = m.pop(j < 3 ? hi + 4 + j * 5 : s2 + (j - 3) * 5, 9, 160);
          return <Jawan key={`hj${i}`} x={xs[i]!} y={948 + (1 - k) * 20} s={54} k={k} t={m.t} seed={i} salute={m.lerp([aa + j * 2, aa + j * 2 + 8], [0, 1]) * (1 - m.lerp([pe + 10, pe + 18], [0, 1]))} face={m.t > aa ? "grin" : "neutral"} />;
        })}
        {[2, 5].map((i) => <Person key={`hp${i}`} x={xs[i]!} y={948} s={48} k={m.pop(hi + 8 + i, 9)} t={m.t} seed={i + 20} />)}
        {xs.map((x, i) => i === PLAIN_JAWAN
          ? <Jawan key={`pj${i}`} x={x} y={1348} s={54} k={m.pop(yu + 8, 9, 160)} t={m.t} seed={12} />
          : <Person key={`pp${i}`} x={x} y={1348} s={48} k={m.pop(yu + 2 + i * 1.5, 9)} t={m.t} seed={i + 30} />)}
        {Array.from({ length: 8 }, (_, i) => <Person key={`pq${i}`} x={60 + i * 140 + (i % 2) * 40} y={1450 + (i % 2) * 30} s={34} k={m.pop(yu + 10 + i * 2, 9)} t={m.t} seed={i + 40} walk={0.5} />)}
        <Alive x={760} y={330} hit={aa + 10}><Board x={760} y={330} k={m.pop(aa, 10) * (1 - out)} value={fig} caption="आगे" fill="#9be3b8" /></Alive>
        <g transform={`translate(0 ${(1 - m.pop(pe, 10, 140)) * -500})`}>
          <Medal x={380} y={70} r={95} k={m.pop(pe, 10, 140)} ang={swing(m.t, pe, 22, 30, 40)} ribbon={["#5b2a86", "#6d35a0", "#5b2a86"]} />
        </g>
        <Alive x={380} y={430} k={m.pop(m.at("chakra", 126), 9)} idle={0.6}><Tag x={380} y={430} k={1} text="परमवीर चक्र" bg="#ffd84a" size={46} /></Alive>
        {m.t >= mj - 2 ? (
          <Alive x={790} y={420} k={m.pop(mj, 10)} idle={0.6}>
            <g transform="translate(790 340)"><Photo name="somnath-statue" s={320} t={m.t} /></g>
            <Tag x={790} y={560} k={m.pop(so, 9)} text="मेजर सोमनाथ शर्मा" bg="#ffffff" size={46} />
          </Alive>
        ) : null}
      </View>
    </Stage>
  );
};

export default Lane;
