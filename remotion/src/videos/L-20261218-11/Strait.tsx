// The narrow strait between Malaysia and Singapore at street height: Malaysia's shore on the left, Singapore's on the
// right, a causeway across the water, container ships in the channel. On the beat's words (`params.acts`): Malaysia's
// towers rise ("towersL"), Singapore's towers rise ("towersR"), cars and lorries stream across the causeway ("cars"),
// a train runs over it ("train"), ships slide down the channel ("ships"), a flag runs up on each shore (`params.flagL`,
// `params.flagR`: "flagL", "flagR"), each shore's billboard drops in with its own label and figure (`params.left`,
// `params.right`, `params.fig.left`, `params.fig.right`: "signL", "signR"), a border line glows across the middle of the
// causeway ("border"), and the camera pushes in on one shore ("pushL", "pushR").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { Cloud, Palm, Pole, Sky, Steamer, Water, acts, clamp01, ease, has, type Any } from "./pieces";

const SHORE = 700;
const Tower: React.FC<{ x: number; w: number; h: number; k: number; color: string; seed: number }> = ({ x, w, h, k, color, seed }) => {
  const hh = h * ease(k);
  if (hh <= 2) return null;
  return (
    <g>
      <Block x={x} y={SHORE - hh} w={w} h={hh} fill={color} />
      {Array.from({ length: Math.floor(hh / 46) }, (_, r) => Array.from({ length: Math.floor(w / 34) }, (_, c) => (
        <rect key={`${r}-${c}`} x={x + 10 + c * 34} y={SHORE - hh + 16 + r * 46} width={18} height={24} fill={(r + c + seed) % 4 ? "#bfe3f4" : "#fff3c4"} />
      )))}
    </g>
  );
};

const Strait: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const when = acts(p, m.at);
  const tl = when("towersL"), tr = when("towersR"), ca = when("cars"), tn = when("train"), sh = when("ships"), fL = when("flagL"), fR = when("flagR");
  const sL = when("signL"), sR = when("signR"), bo = when("border"), pL = when("pushL"), pR = when("pushR");
  const kL = has(p, "towersL") ? m.lerp([tl, tl + 50], [0, 1]) : 1;
  const kR = has(p, "towersR") ? m.lerp([tr, tr + 50], [0, 1]) : 1;
  const pushL = has(p, "pushL") ? ease(m.lerp([pL, pL + 30], [0, 1])) : 0;
  const pushR = has(p, "pushR") ? ease(m.lerp([pR, pR + 30], [0, 1])) : 0;
  const border = has(p, "border") ? clamp01((m.t - bo) / 16) : 0;
  const tall = P.old ? 0.32 : 1;   // the 1960s shores: low buildings, no towers yet
  return (
    <Stage p={p} bg="#8fd0ee">
      <View zoom={1.0 + 0.22 * (pushL + pushR) + m.wave(140, 0.006)} cx={960 - 420 * pushL + 420 * pushR + m.wave(110, 6)} cy={560}>
        <Sky kind={P.sky ?? "day"} />
        {[0, 1, 2].map((i) => <Cloud key={i} x={-100 + i * 800} y={140 + (i % 2) * 60} s={1.0} t={m.t} speed={0.3} />)}
        <Water y={SHORE - 40} t={m.t} color="#3a9ec0" />
        {/* Malaysia's shore on the left, Singapore's on the right */}
        <path d={`M -600 ${SHORE} L 640 ${SHORE} Q 700 ${SHORE + 40} 640 ${SHORE + 120} L -600 ${SHORE + 120} Z`} fill="#7fae6a" stroke={INK} strokeWidth={5} />
        <path d={`M 2600 ${SHORE} L 1280 ${SHORE} Q 1220 ${SHORE + 40} 1280 ${SHORE + 120} L 2600 ${SHORE + 120} Z`} fill="#8ab87a" stroke={INK} strokeWidth={5} />
        {[[-200, 180, 360], [20, 150, 480], [210, 170, 300], [420, 130, 400]].map(([x, w, h], i) => <Tower key={`l${i}`} x={x!} w={w!} h={h! * tall} k={clamp01(kL * 1.5 - i * 0.15)} color={["#d9c3a0", "#c9d6e0", "#e8d8b8", "#b8c8d8"][i]!} seed={i} />)}
        {[[1320, 160, 520], [1500, 140, 420], [1660, 180, 580], [1860, 150, 360]].map(([x, w, h], i) => <Tower key={`r${i}`} x={x!} w={w!} h={h! * tall} k={clamp01(kR * 1.5 - i * 0.15)} color={["#c9d6e0", "#e8d8b8", "#b8c8d8", "#d9c3a0"][i]!} seed={i + 2} />)}
        <Palm x={560} y={SHORE} h={200} t={m.t} seed={1} />
        <Palm x={1360} y={SHORE} h={190} t={m.t} seed={2} />
        {P.flagL ? <Pole x={600} y={SHORE} h={430} name={P.flagL} up={has(p, "flagL") ? m.lerp([fL, fL + 40], [0, 1]) : 1} w={150} /> : null}
        {P.flagR ? <Pole x={1320} y={SHORE} h={430} name={P.flagR} up={has(p, "flagR") ? m.lerp([fR, fR + 40], [0, 1]) : 1} w={150} /> : null}
        {/* the causeway: a low road and rail across the water */}
        <rect x={620} y={SHORE + 40} width={680} height={36} fill="#c9ced6" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={650 + i * 75} y={SHORE + 76} width={18} height={50} fill="#a8adb6" stroke={INK} strokeWidth={3} />)}
        {border > 0 ? <line x1={960} y1={SHORE + 10} x2={960} y2={SHORE + 140} stroke="#ffd84a" strokeWidth={10} strokeDasharray="16 10" opacity={border * (0.7 + 0.3 * Math.sin(m.t / 5))} /> : null}
        {has(p, "cars") ? Array.from({ length: 8 }, (_, i) => {
          const u = ((m.t - ca) * 0.006 + i / 8) % 1;
          if (m.t < ca + i * 6) return null;
          const dir = i % 2 ? 1 : -1, x = dir > 0 ? 600 + 720 * u : 1320 - 720 * u;
          return <g key={i} transform={`translate(${x} ${SHORE + 30})`}><rect x={-30} y={-24} width={60} height={24} rx={8} fill={["#e0352b", "#f2c230", "#2f7fc4", "#ffffff"][i % 4]} stroke={INK} strokeWidth={3} /><circle cx={-16} cy={2} r={7} fill={INK} /><circle cx={16} cy={2} r={7} fill={INK} /></g>;
        }) : null}
        {has(p, "train") ? (() => {
          const u = clamp01((m.t - tn) / 90);
          const x = 500 + 940 * u;
          return <g transform={`translate(${x} ${SHORE + 40})`}>{[0, 1, 2].map((c) => <rect key={c} x={-c * 110 - 100} y={-50} width={100} height={44} rx={10} fill={c ? "#2f7fc4" : "#e0352b"} stroke={INK} strokeWidth={4} />)}</g>;
        })() : null}
        {has(p, "ships") ? <Steamer x={2400 - 2600 * clamp01((m.t - sh) / 200)} y={SHORE + 230} s={0.7} t={m.t} hull="#c9553a" /> : null}
        {P.left ? <Sign x={180} y={200} text={P.fig?.left ? `${P.left} ${P.fig.left}` : P.left} w={Math.max(300, (P.left.length + (P.fig?.left?.length ?? 0)) * 34 + 80)} size={52} pole={0}
          k={m.pop(sL < 100000 ? sL : 0)} hit={sL < 100000 ? sL : undefined} seed="sl" /> : null}
        {P.right ? <Sign x={1380} y={290} text={P.fig?.right ? `${P.right} ${P.fig.right}` : P.right} w={Math.max(300, (P.right.length + (P.fig?.right?.length ?? 0)) * 34 + 80)} size={52} pole={0}
          k={m.pop(sR < 100000 ? sR : 0)} hit={sR < 100000 ? sR : undefined} seed="sr" /> : null}
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Strait;
