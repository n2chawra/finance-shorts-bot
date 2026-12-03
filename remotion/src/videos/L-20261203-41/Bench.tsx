// Bench (the systems test lab, drawn on the lab's own green monitor wall): the requirements binder with the trajectory
// section blank, the simulation racks, the two empty slots where software stood in for the reference boxes, the real box
// tested on its own, the turntable test the Board described, and the lab rebuilt the way the recommendations ask.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AMBER, BLUE, ChapterCard, DIM, INK, momentList, MONO, PHOS, PText, ramp, RED, Screen, Stamp } from "./ui";

const Rack: React.FC<{ x: number; y: number; t: number; slots: (string | null)[]; dashed?: number[]; lit?: number; fill?: number[] }> = ({ x, y, t, slots, dashed = [], lit = 1, fill = [] }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={420} height={slots.length * 110 + 40} rx={8} fill="#121619" stroke="#3a4246" strokeWidth={5} />
    {slots.map((s, i) => {
      const dash = dashed.includes(i), filled = fill.includes(i);
      return (
        <g key={i} transform={`translate(20 ${20 + i * 110})`}>
          <rect width={380} height={92} rx={6} fill={s === null ? "#050607" : filled ? "rgba(57,255,154,0.16)" : "#1c2226"} stroke={dash ? AMBER : s === null ? DIM : "#4a5458"} strokeWidth={dash || filled ? 5 : 3} strokeDasharray={dash ? "14 10" : undefined} />
          {s && <text x={20} y={58} fontFamily={MONO} fontWeight={700} fontSize={32} fill={dash ? AMBER : INK}>{s}</text>}
          {s && !dash && Array.from({ length: 4 }, (_, j) => <circle key={j} cx={300 + j * 18} cy={46} r={6} fill={(j + i) % 3 ? PHOS : AMBER} opacity={lit * (0.3 + 0.7 * Math.abs(Math.sin(t * 0.13 + i + j)))} />)}
        </g>
      );
    })}
  </g>
);

const Bench: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const P = p.beat.params as { mode?: string; chapter?: string };
  const mode = P.mode ?? "lab";
  const ms = momentList(p, m.at, m.end);
  const at = (i: number) => ms[i] ?? 1e9;
  const r = (i: number, l = 10) => ramp(t, at(i), l);
  let body: React.ReactNode = null;
  let zoom = 1, cx = 960, cy = 540;
  let title = "SYSTEMS TEST LAB";

  if (mode === "spec") {
    title = "SRI · REQUIREMENTS";
    const open = r(0, 16);
    body = (
      <g>
        <g transform={`translate(380 220)`}>
          <rect width={560} height={660} fill="#e9e4d4" />
          <rect x={560 - 560 * (1 - open)} width={560 * (1 - open) + 1} height={660} fill="#3a5f8f" />
          <rect x={560} width={560 * open} height={660} fill="#f3efe2" />
          <rect x={0} y={0} width={560} height={70} fill="#d9d2bb" />
          <text x={24} y={48} fontFamily={MONO} fontWeight={700} fontSize={34} fill="#222">SPECIFICATION</text>
          {["FUNCTIONS", "INTERFACES", "TIMING", "RANGES"].map((l, i) => <text key={l} x={30} y={150 + i * 70} fontFamily={MONO} fontWeight={700} fontSize={36} fill="#1a1a1a" opacity={open}>{`· ${l}`}</text>)}
          <g opacity={r(3)}><rect x={22} y={360} width={516} height={60} fill="rgba(255,176,0,0.45)" /><text x={30} y={402} fontFamily={MONO} fontWeight={700} fontSize={32} fill="#1a1a1a">LIMITS · FROM ARIANE 4</text></g>
          {open > 0.5 && (
            <g transform="translate(580 0)" opacity={open}>
              <rect width={520} height={70} fill="#d9d2bb" />
              <text x={20} y={48} fontFamily={MONO} fontWeight={700} fontSize={34} fill="#222">TRAJECTORY DATA</text>
              <text x={30} y={170} fontFamily={MONO} fontWeight={700} fontSize={40} fill="#8a8370" opacity={r(1)}>ARIANE 5 · —</text>
              {Array.from({ length: 6 }, (_, i) => <line key={i} x1={30} y1={240 + i * 60} x2={480} y2={240 + i * 60} stroke="#c9c2ad" strokeWidth={3} />)}
            </g>
          )}
        </g>
        <Stamp x={1250} y={520} t={t} at={at(2)} text="NOT INCLUDED" size={66} />
        {t >= at(4) && <path d={`M 1000 ${820} Q 1250 ${800 - 300 * r(4, 30)} 1460 ${840 - 560 * r(4, 30)}`} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="20 14" opacity={0.8} />}
      </g>
    );
    zoom = 1 + 0.07 * r(2, 30); cx = 1100;
  }

  if (mode === "lab" || mode === "sim" || mode === "fixed") {
    const sim = mode === "sim", fixed = mode === "fixed";
    const slotsA: (string | null)[] = ["FLIGHT COMPUTER", "ACTUATORS", sim || fixed ? null : "TELEMETRY", "POWER"];
    const slotsB: (string | null)[] = ["STAGE SIMULATOR", sim ? null : fixed ? "REFERENCE BOX" : "GROUND SEGMENT", sim ? null : fixed ? "REFERENCE BOX" : "DYNAMICS", "LOGGER"];
    const fillSim = sim ? r(3) : 0;
    const realIn = fixed ? r(0, 16) : 0;
    body = (
      <g>
        <Rack x={220} y={220} t={t} slots={slotsA} lit={mode === "lab" ? r(1) : 1} />
        <Rack x={700} y={220} t={t} slots={slotsB} dashed={sim && fillSim > 0.5 ? [1, 2] : []} fill={fixed && realIn > 0.5 ? [1, 2] : []} lit={1} />
        {sim && fillSim > 0 && [1, 2].map((i) => (
          <text key={i} x={740} y={298 + i * 110} fontFamily={MONO} fontWeight={700} fontSize={30} fill={AMBER} opacity={fillSim}>SOFTWARE STAND-IN</text>
        ))}
        {sim && r(1) > 0 && fillSim < 0.5 && [1, 2].map((i) => <rect key={i} x={720} y={240 + i * 110} width={380} height={92} rx={6} fill="none" stroke={RED} strokeWidth={6} opacity={r(1) * (0.5 + 0.5 * Math.abs(Math.sin(t * 0.2)))} />)}
        {/* the monitors with the simulated flights */}
        <g transform="translate(1240 220)">
          <rect width={480} height={340} rx={10} fill="#050807" stroke="#3a4246" strokeWidth={6} />
          {Array.from({ length: Math.max(1, Math.floor(1 + 5 * r(2, 60))) }, (_, i) => {
            const k = Math.min(1, Math.max(0, (t - at(2) - i * 8) / 40));
            const pts = Array.from({ length: 30 }, (_, j) => `${20 + j * 15 * k},${310 - (j / 29) * (j / 29) * (240 + i * 8) * k}`).join(" ");
            return <polyline key={i} points={pts} fill="none" stroke={i % 2 ? BLUE : PHOS} strokeWidth={4} opacity={0.8} />;
          })}
          <text x={20} y={40} fontFamily={MONO} fontWeight={700} fontSize={30} fill={DIM}>SIMULATED FLIGHTS</text>
        </g>
        {fixed && (
          <g transform="translate(1240 620)">
            <rect width={480} height={260} rx={10} fill="#f3efe2" />
            <text x={20} y={50} fontFamily={MONO} fontWeight={700} fontSize={30} fill="#222">TRAJECTORY · ARIANE 5</text>
            <path d={`M 30 230 Q 250 ${230 - 120 * r(2, 30)} 450 ${230 - 180 * r(2, 30)}`} fill="none" stroke="#c0392b" strokeWidth={6} />
          </g>
        )}
        {fixed && (
          <g transform="translate(220 760)" opacity={r(3)}>
            <rect width={620} height={110} rx={10} fill="rgba(57,255,154,0.12)" stroke={PHOS} strokeWidth={5} />
            <text x={24} y={50} fontFamily={MONO} fontWeight={700} fontSize={32} fill={INK}>SENSOR FAULT</text>
            <text x={24} y={92} fontFamily={MONO} fontWeight={700} fontSize={32} fill={PHOS}>{`→ KEEPS SENDING BEST ESTIMATE${Math.floor(t / 8) % 2 ? " ▮" : ""}`}</text>
          </g>
        )}
        {fixed && [[420, 230], [900, 360], [1500, 600], [540, 740]].map(([x, y], i) => t >= at(4) + i * 4 ? <path key={i} d={`M ${x} ${y} l 20 22 l 40 -46`} fill="none" stroke={PHOS} strokeWidth={10} opacity={ramp(t, at(4) + i * 4, 6)} /> : null)}
      </g>
    );
    zoom = sim ? 1 + 0.08 * r(3, 30) : 1 + 0.04 * r(2, 40);
    cx = sim ? 900 : 960;
  }

  if (mode === "real" || mode === "turn") {
    title = mode === "real" ? "BENCH TEST · REFERENCE BOX" : "TURNTABLE TEST · WHAT THE BOARD DESCRIBED";
    const turn = mode === "turn";
    const spin = turn ? t * 0.03 * r(0, 20) : 0;
    const bh = turn ? Math.min(1.2, 0.2 + 1.0 * Math.max(0, (t - at(3)) / Math.max(30, at(4) - at(3) + 20))) : 0;
    body = (
      <g>
        <ellipse cx={760} cy={760} rx={360} ry={70} fill="#1a1f22" stroke={turn ? PHOS : "#3a4246"} strokeWidth={5} />
        {turn && Array.from({ length: 12 }, (_, i) => <line key={i} x1={760 + Math.cos(spin + i * 0.52) * 300} y1={760 + Math.sin(spin + i * 0.52) * 58} x2={760 + Math.cos(spin + i * 0.52) * 350} y2={760 + Math.sin(spin + i * 0.52) * 68} stroke={PHOS} strokeWidth={4} />)}
        <g transform={`translate(760 600) skewX(${turn ? Math.sin(spin) * 12 : 0})`}>
          <rect x={-200} y={-120} width={400} height={240} rx={12} fill="#3d4246" stroke="#5a6166" strokeWidth={5} />
          <rect x={-150} y={-80} width={180} height={140} rx={6} fill="#04140b" />
          <rect x={-110} y={50 - 120 * Math.min(1.2, bh)} width={60} height={120 * Math.min(1.2, bh)} fill={bh > 1 ? RED : bh > 0.75 ? AMBER : PHOS} />
          <line x1={-140} y1={-70} x2={20} y2={-70} stroke={INK} strokeWidth={4} />
          <circle cx={120} cy={-60} r={14} fill={bh > 1 ? RED : PHOS} />
          <text x={0} y={110} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={30} fill={INK}>REAL BOX</text>
        </g>
        <path d={`M 960 600 L ${960 + 260 * r(mode === "real" ? 1 : 3, 12)} 600`} stroke={turn ? BLUE : INK} strokeWidth={10} strokeDasharray={turn ? "20 12" : undefined} />
        {mode === "real" && (
          <g transform={`translate(${1300 + (1 - r(2, 14)) * 200} 300)`} opacity={r(2)}>
            <rect width={420} height={520} fill="#f3efe2" />
            <rect width={420} height={64} fill="#d9d2bb" />
            <text x={20} y={44} fontFamily={MONO} fontWeight={700} fontSize={30} fill="#222">TEST INPUTS</text>
            <text x={30} y={140} fontFamily={MONO} fontWeight={700} fontSize={32} fill="#8a8370">ARIANE 5 PATH</text>
            {Array.from({ length: 5 }, (_, i) => <line key={i} x1={30} y1={200 + i * 60} x2={390} y2={200 + i * 60} stroke="#c9c2ad" strokeWidth={3} />)}
            {t >= at(3) && <g opacity={r(3)}><line x1={60} y1={120} x2={360} y2={460} stroke={RED} strokeWidth={14} /><line x1={360} y1={120} x2={60} y2={460} stroke={RED} strokeWidth={14} /></g>}
          </g>
        )}
        {turn && (
          <g>
            {Array.from({ length: 8 }, (_, i) => {
              const u = ((t * 0.02) + i / 8) % 1;
              return t >= at(3) ? <rect key={i} x={1220 - 260 * u} y={590} width={22} height={22} fill={BLUE} opacity={0.9} /> : null;
            })}
            <PText x={1240} y={560} t={t} at={at(3)} text="SIMULATED ARIANE 5 CLIMB" size={34} color={BLUE} />
            <g opacity={r(1)}><rect x={1240} y={300} width={460} height={90} rx={8} fill="rgba(4,8,6,0.9)" stroke={AMBER} strokeWidth={4} /><text x={1262} y={358} fontFamily={MONO} fontWeight={700} fontSize={34} fill={AMBER}>INQUIRY BOARD</text></g>
            {bh > 1 && <PText x={560} y={330} t={t} at={at(4)} text="FAILURE EXPOSED" size={54} color={RED} />}
          </g>
        )}
      </g>
    );
    zoom = 1 + 0.07 * r(turn ? 4 : 3, 30); cx = turn ? 860 : 1000;
  }

  return (
    <Screen t={t} zoom={zoom} cx={cx} cy={cy} title={title} tag={mode === "turn" ? "general principle" : "as reported"}
      html={P.chapter ? <ChapterCard t={t} text={P.chapter} top={236} /> : undefined}>
      {body}
    </Screen>
  );
};

export default Bench;
