// Section (flat, the blueprint recipe: white line on blue, red only for the failure).
//   drain  a side section of the channel at the conveyor's foot: the raft floats on the pumped water above the
//          conveyor's steel rails; the pump symbol turns red and crossed, AGAIN stamps; the water line falls,
//          the level gauge drops, and the raft sinks with it until its hull rests on the bare rails (contact red).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DisasterLookProvider, HonestyTag, LookBackground, Texture } from "../../disaster/index";
import { H, k01, moments, MONO, sm, typed, W } from "./world";

const LINE = "#f4f8ff", WATERC = "#7fd0ff", REDC = "#ff4a3a", YELC = "#ffd84a";

const Txt: React.FC<{ x: number; y: number; t: number; at: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end" }> = ({ x, y, t, at, text, size = 50, color = LINE, anchor = "start" }) => {
  const s = typed(text, t, at, 1.8);
  if (!s) return null;
  return <text x={x} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={size * 0.05} stroke="rgba(10,30,80,0.95)" strokeWidth={8} paintOrder="stroke">{s}</text>;
};

// the rail: from (RX0, RY0) on the channel floor up to (RX1, RY1)
const RX0 = 470, RY0 = 1190, RX1 = 1010, RY1 = 700;
const railY = (x: number) => RY0 + (x - RX0) * ((RY1 - RY0) / (RX1 - RX0));

const Section: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const cue = (a: number, len = 14) => sm((t - a) / len);

  const draw = cue(-6, 16);
  const failed = cue(e("failed"), 8);
  const drop = cue(e("water"), Math.max(16, e("away") - e("water")));
  const waterY = 830 + (1150 - 830) * drop;
  // the raft floats on the water until its hull meets the rail
  const RAFT_X = 520, RAFT_W = 300;
  const hullRight = RAFT_X + RAFT_W / 2 - 30;
  const restY = railY(hullRight) - 36;
  const floatY = waterY - 22 + 4 * Math.sin(t / 9) * (1 - drop);
  const raftY = Math.min(floatY, restY);
  const touching = floatY >= restY - 1;
  const tilt = touching ? -6 * k01((floatY - restY) / 60) : 0;
  const contact = touching ? cue(e("away") - 6, 8) : 0;
  const zoom = 1 + 0.14 * cue(e("drain"), 24) + 0.01 * Math.sin(t / 30);
  const cx = 540 + 20 * cue(e("drain"), 24), cy = 900 + 120 * cue(e("drain"), 24);
  const gauge = 1 - drop;
  const ripple = (i: number) => `M ${70 + i * 90 + ((t * 1.2) % 90)} ${waterY + 6} q 22 -12 44 0`;

  return (
    <DisasterLookProvider value="blueprint">
      <AbsoluteFill>
        <LookBackground />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <clipPath id="tr-water"><path d={`M 60 ${waterY} L ${Math.min(RX1, RX0 + (waterY - RY0) / ((RY1 - RY0) / (RX1 - RX0)))} ${waterY} L ${RX0} ${RY0} L 60 ${RY0} Z`} /></clipPath>
          </defs>
          <g transform={`translate(${W / 2} ${H / 2 - 120}) scale(${zoom}) translate(${-cx} ${-cy})`} opacity={draw}>
            {/* channel floor and back wall */}
            <line x1={40} y1={RY0} x2={1040} y2={RY0} stroke={LINE} strokeWidth={7} />
            {Array.from({ length: 24 }, (_, i) => <line key={i} x1={50 + i * 42} y1={RY0 + 4} x2={30 + i * 42} y2={RY0 + 30} stroke={LINE} strokeWidth={3} opacity={0.6} />)}
            {/* the water, falling */}
            <g clipPath="url(#tr-water)">
              <rect x={60} y={waterY} width={1000} height={RY0 - waterY + 2} fill={WATERC} opacity={0.35} />
            </g>
            <line x1={60} y1={waterY} x2={Math.min(RX1, RX0 + (waterY - RY0) / ((RY1 - RY0) / (RX1 - RX0)))} y2={waterY} stroke={WATERC} strokeWidth={6} />
            {Array.from({ length: 4 }, (_, i) => <path key={`r${i}`} d={ripple(i)} fill="none" stroke={WATERC} strokeWidth={4} opacity={0.7 * (1 - drop * 0.6)} />)}
            {/* the conveyor rails */}
            <line x1={RX0} y1={RY0} x2={RX1} y2={RY1} stroke={contact > 0 ? REDC : LINE} strokeWidth={14} strokeLinecap="round" />
            {Array.from({ length: 10 }, (_, i) => {
              const x = RX0 + 30 + i * 52, y = railY(x);
              return <line key={`s${i}`} x1={x} y1={y + 10} x2={x + 18} y2={y + 30} stroke={LINE} strokeWidth={4} opacity={0.7} />;
            })}
            {/* the raft in section: ring, deck, seat backs, centre post */}
            <g transform={`translate(${RAFT_X} ${raftY}) rotate(${tilt} ${RAFT_W / 2 - 30} 36)`}>
              <rect x={-RAFT_W / 2} y={0} width={RAFT_W} height={70} rx={35} fill="rgba(10,30,80,0.6)" stroke={LINE} strokeWidth={6} />
              <line x1={-RAFT_W / 2 + 40} y1={24} x2={RAFT_W / 2 - 40} y2={24} stroke={LINE} strokeWidth={4} />
              {[-90, -30, 30, 90].map((x, i) => <rect key={i} x={x - 14} y={-46} width={28} height={50} fill="none" stroke={LINE} strokeWidth={4} />)}
              <line x1={0} y1={0} x2={0} y2={-80} stroke={LINE} strokeWidth={6} />
              <circle cx={0} cy={-86} r={14} fill="none" stroke={LINE} strokeWidth={5} />
            </g>
            {contact > 0 ? <circle cx={hullRight + RAFT_X - 520} cy={railY(hullRight)} r={20 + 14 * contact + 4 * Math.sin(t / 3)} fill="none" stroke={REDC} strokeWidth={7} opacity={contact} /> : null}
            {/* the pump symbol and its pipe */}
            <g transform="translate(180 560)">
              <circle r={70} fill="rgba(10,30,80,0.6)" stroke={failed > 0 ? REDC : LINE} strokeWidth={7} />
              <path d="M -30 -38 L 44 0 L -30 38 Z" fill="none" stroke={failed > 0 ? REDC : LINE} strokeWidth={6} />
              {failed > 0 ? <g opacity={failed}><line x1={-60} y1={-60} x2={60} y2={60} stroke={REDC} strokeWidth={10} /><line x1={60} y1={-60} x2={-60} y2={60} stroke={REDC} strokeWidth={10} /></g> : null}
              <line x1={0} y1={70} x2={0} y2={230} stroke={LINE} strokeWidth={8} />
            </g>
            {/* the water level gauge */}
            <g transform="translate(820 380)">
              <rect x={0} y={0} width={70} height={260} fill="rgba(10,30,80,0.6)" stroke={LINE} strokeWidth={5} />
              <rect x={6} y={6 + 248 * (1 - gauge)} width={58} height={248 * gauge} fill={drop > 0.6 ? REDC : WATERC} opacity={0.85} />
              {Array.from({ length: 6 }, (_, i) => <line key={i} x1={70} y1={20 + i * 44} x2={92} y2={20 + i * 44} stroke={LINE} strokeWidth={4} />)}
            </g>
            <Txt x={180} y={450} t={t} at={e("pump") - 6} text="PUMP" size={54} anchor="middle" />
            <Txt x={300} y={640} t={t} at={e("again")} text="AGAIN" size={60} color={REDC} />
            <Txt x={855} y={340} t={t} at={e("water")} text="WATER LEVEL" size={44} anchor="middle" color={WATERC} />
            <Txt x={RAFT_X} y={raftY - 120} t={t} at={-10} text="RAFT" size={50} anchor="middle" color={YELC} />
            <Txt x={760} y={1080} t={t} at={e("pump") - 6} text="RAILS" size={50} color={contact > 0 ? REDC : LINE} />
          </g>
        </svg>
        <Texture t={t} />
        <HonestyTag t={t} tag="principle" at={0} />
      </AbsoluteFill>
    </DisasterLookProvider>
  );
};

export default Section;
