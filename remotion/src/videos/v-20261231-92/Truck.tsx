// Truck: "So what changed? A week of rain soaked the yard, then the pump truck emptied it."
// The gravel drive beside the house, earlier: "week" rain sheets across, the sky flickering dark and grey as the days go;
// "soaked" the lawn darkens and the puddles spread; "truck" a pump truck rolls up the drive and stops on its springs
// under a clearing sky; "emptied" the worker drops its fat hose into the open lid and the hose bucks as it sucks.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Block, INK, Stage, View, motion, shade } from "../../flat/kit";
import { Rain } from "../../flat/nature";
import { specks } from "../../flat/house";
import { FloorWater } from "../../flat/home/effects";
import { Actor, actorHand } from "../../flat/home/acting";
import { Grade, mix } from "../../flat/home/light";
import { PumpTruck, SepticLid } from "../../flat/home/septic";
import { cam } from "./props";

const GR = 1060;                // where the house's side wall meets the ground
const DRIVE = { y0: 1060, y1: 1250 };
const LID: [number, number] = [470, 1470];
const Truck: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wk = m.at("week", 40), so = m.at("soaked", 58), tr = m.at("truck", 93), em = m.at("emptied", 102);
  const rain = m.lerp([wk - 30, wk], [0.3, 1]) * m.lerp([tr - 30, tr], [1, 0.08]);
  const days = m.lerp([wk, tr - 20], [0, 1]);
  const dark = days > 0 && days < 1 ? 0.5 + 0.5 * Math.sin(days * Math.PI * 10) : 0;   // day, night, day … passing
  const soak = m.lerp([so - 4, so + 20], [0, 1]);
  const roll = m.lerp([so, tr], [1300, 0], (x) => 1 - (1 - x) * (1 - x));
  const tx = 560 + roll;
  const drop = m.lerp([em - 2, em + 8], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 540, cy: 1000 }, { f: so - 4, z: 1.08, cx: 560, cy: 1120 }, { f: tr - 6, z: 1.2, cx: 560, cy: 1280 }], 28);
  const lawn = mix("#6cb455", "#3f7a37", soak);
  const walkIn = m.lerp([tr - 8, em], [1, 0]);
  const worker = { x: 610 + 180 * walkIn, y: 1540, s: 120, pose: (walkIn > 0.02 ? "walk" : "reach") as "walk" | "reach", p: walkIn > 0.02 ? undefined : 0.35 + 0.25 * drop, t: f, dir: -1 as const, face: "neutral" as const, top: "#e7a33a", pants: "#3b4a6b", hair: "cap" as const };
  const [hx, hy] = actorHand(worker);
  const gravel = specks("gravel", 260, -200, DRIVE.y0 + 6, 1480, DRIVE.y1 - DRIVE.y0 - 10);
  return (
    <Stage p={p} bg="#7d8797">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        {/* the sky over the fields */}
        <rect x={-300} y={-300} width={1680} height={GR + 300} fill={mix("#b4bcc6", "#4a5466", dark * 0.8 + rain * 0.2)} />
        {[[200, 300], [700, 200], [1000, 380]].map(([x, y], i) => { const cx = ((x! + f * 0.6) % 1600) - 300, col = mix("#dfe3ea", "#6b7486", rain); return (
          <g key={i}>
            {[[-150, 20, 80], [-60, -20, 110], [60, -10, 100], [150, 25, 70]].map(([dx, dy, r], j) => <circle key={`o${j}`} cx={cx + dx!} cy={y! + dy!} r={r! + 5} fill={INK} />)}
            {[[-150, 20, 80], [-60, -20, 110], [60, -10, 100], [150, 25, 70]].map(([dx, dy, r], j) => <circle key={j} cx={cx + dx!} cy={y! + dy!} r={r!} fill={col} />)}
            <rect x={cx - 230} y={y! + 30} width={460} height={70} fill={col} />
          </g>); })}
        {/* "week": the sun and the moon wheel across the sky behind the rain, day after day */}
        {days > 0 && days < 1 ? (() => {
          const cyc = (days * 5) % 1, night = cyc < 0.5, u = night ? cyc * 2 : (cyc - 0.5) * 2;
          const sx = -150 + 1380 * u, sy = 520 - 360 * Math.sin(u * Math.PI);
          return night
            ? <g><circle cx={sx} cy={sy} r={54} fill="#f4f1dc" stroke={INK} strokeWidth={5} /><circle cx={sx + 22} cy={sy - 12} r={46} fill={mix("#b4bcc6", "#4a5466", dark * 0.8 + rain * 0.2)} /></g>
            : <g><circle cx={sx} cy={sy} r={80} fill="#ffe08a" opacity={0.35} /><circle cx={sx} cy={sy} r={50} fill="#ffd35a" stroke={INK} strokeWidth={5} /></g>;
        })() : null}
        <path d={`M-300,${GR - 60} Q200,${GR - 120} 600,${GR - 70} T1400,${GR - 80} L1400,${GR} L-300,${GR} Z`} fill="#5f8a54" stroke={INK} strokeWidth={4} />
        {/* the house's side: gable, siding, a window, its foundation */}
        <path d={`M-260,${GR} L-260,560 L80,330 L420,560 L420,${GR} Z`} fill="#efe3cc" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {Array.from({ length: 13 }, (_, i) => <line key={i} x1={-260} y1={600 + i * 36} x2={420} y2={600 + i * 36} stroke={shade("#efe3cc", -0.16)} strokeWidth={3.5} />)}
        <path d="M-300,590 L80,300 L460,590" fill="none" stroke={INK} strokeWidth={34} strokeLinejoin="round" />
        <path d="M-300,590 L80,300 L460,590" fill="none" stroke="#5b6072" strokeWidth={22} strokeLinejoin="round" />
        <Block x={-10} y={640} w={180} h={200} fill={mix("#9fd3ef", "#ffd98a", dark)} sw={6} />
        {dark > 0.05 ? <rect x={-10} y={640} width={180} height={200} fill="#ffcf6a" opacity={0.5 * dark} /> : null}
        <line x1={80} y1={640} x2={80} y2={840} stroke="#fbf7ee" strokeWidth={12} />
        <Block x={-264} y={GR - 50} w={688} h={50} fill="#b9b6ad" sw={5} />
        {/* the gravel drive and the lawn running to the viewer */}
        <rect x={-300} y={DRIVE.y0} width={1680} height={DRIVE.y1 - DRIVE.y0} fill="#a59c8c" stroke={INK} strokeWidth={5} />
        <path d={gravel} fill="none" stroke="#7a7266" strokeWidth={9} strokeLinecap="round" />
        <rect x={-300} y={DRIVE.y1} width={1680} height={1000} fill={lawn} stroke={INK} strokeWidth={5} />
        <path d={specks("dlawn", 200, -200, DRIVE.y1 + 20, 1480, 900)} fill="none" stroke={shade(lawn, -0.25)} strokeWidth={6} strokeLinecap="round" opacity={0.5} />
        {/* "soaked": the puddles spread */}
        <FloorWater x={240} y={DRIVE.y1 - 60} rx={180} ry={28} k={0.2 + 0.8 * soak} t={f} seed="d-p1" color="#7f9fb4" />
        <FloorWater x={820} y={1660} rx={200} ry={40} k={soak} t={f} seed="d-p2" color="#5f86a0" />
        <FloorWater x={160} y={1720} rx={160} ry={34} k={soak} t={f} seed="d-p3" color="#5f86a0" />
        {/* the open lid, its cover set on the grass beside it */}
        <ellipse cx={LID[0] - 130} cy={LID[1] + 20} rx={56} ry={22} fill="#3f7d4a" stroke={INK} strokeWidth={5} />
        {/* "soaked": the lawn round the lid fills with standing water */}
        <FloorWater x={LID[0]} y={LID[1] + 10} rx={120 + 60 * soak} ry={30 + 14 * soak} k={soak} t={f} seed="d-lid" color="#6f8fa0" />
        <SepticLid x={LID[0]} y={LID[1]} r={64} t={f} tilt={0} well={soak} />
        <ellipse cx={LID[0]} cy={LID[1] + 4} rx={56} ry={22} fill="#141210" />
        <Alive x={tx} y={1170} hit={tr}>
          <PumpTruck x={tx} y={1180} s={0.9} t={f} roll={roll} bounce={m.lerp([tr, tr + 20], [0, 1])}
            hose={{ to: [hx - 10 + (LID[0] - hx) * drop, hy + 20 + (LID[1] - 10 - hy) * drop], k: m.lerp([tr - 6, tr + 6], [0, 1]), suck: m.lerp([em + 6, em + 10], [0, 1]) }} />
        </Alive>
        {/* the hose's end in the lid, bucking */}
        {drop > 0.9 ? <circle cx={LID[0] + 4 * Math.sin(f / 2)} cy={LID[1] - 6} r={20} fill="#2f3440" stroke={INK} strokeWidth={5} /> : null}
        {f > tr - 6 ? <Actor {...worker} /> : null}
        <Rain x={-300} y={-300} w={1680} h={2400} t={f} k={rain} seed={7} />
        <Grade color="#4a5670" k={0.15 + 0.45 * dark * (1 - m.lerp([tr - 20, tr], [0, 1]))} />
      </View>
    </Stage>
  );
};
export default Truck;
