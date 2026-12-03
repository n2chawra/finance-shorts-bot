// Loop (the flight-control loop on the engineers' green screen): the reference box measures, the flight computer
// compares with the planned path, the nozzles steer; the loop spinning; two identical boxes; and the failure's data
// path: error bits from the dead box read by the computer as flight data.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AMBER, BLUE, DIM, INK, momentList, MONO, PArrow, PHOS, PText, ramp, RED, Screen } from "./ui";

const BoxG: React.FC<{ x: number; y: number; w: number; h: number; label: string; sub?: string; lit: number; red?: number; dead?: boolean }> = ({ x, y, w, h, label, sub, lit, red = 0, dead }) => {
  const c = red > 0.5 ? RED : dead ? DIM : PHOS;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill={red > 0.5 ? "rgba(70,8,6,0.7)" : `rgba(57,255,154,${0.05 + 0.15 * lit})`} stroke={c} strokeWidth={5 + 4 * lit} />
      <text x={x + w / 2} y={y + h / 2 + (sub ? -6 : 16)} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={44} fill={red > 0.5 ? "#ffd6d2" : INK}>{label}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 44} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={32} fill={DIM}>{sub}</text>}
    </g>
  );
};

/** a pulse train along a straight segment */
const Pulses: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number; k: number; color: string; label?: boolean }> = ({ x1, y1, x2, y2, t, k, color }) => {
  if (k <= 0.01) return null;
  return <>{Array.from({ length: 5 }, (_, i) => {
    const u = ((t * 0.025) + i / 5) % 1;
    return <rect key={i} x={x1 + (x2 - x1) * u - 12} y={y1 + (y2 - y1) * u - 12} width={24} height={24} rx={4} fill={color} opacity={k} />;
  })}</>;
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as { mode?: string }).mode ?? "loop";
  const ms = momentList(p, m.at, m.end);
  const at = (i: number) => ms[i] ?? 1e9;
  const r = (i: number, l = 10) => ramp(t, at(i), l);
  let body: React.ReactNode = null;
  let zoom = 1, cx = 960, cy = 540, red = 0;

  if (mode === "loop" || mode === "spin") {
    const spin = mode === "spin";
    const sri = spin ? r(0) : 1, obc = spin ? r(1) : r(1), noz = spin ? r(2) : r(4);
    const fast = spin ? 1 + 2 * r(3, 30) : 1;
    const ang = spin ? t * 0.02 * fast : 0;
    body = (
      <g>
        {spin && <circle cx={960} cy={540} r={300} fill="none" stroke={PHOS} strokeWidth={6} strokeDasharray="30 20" transform={`rotate(${ang * 57} 960 540)`} opacity={0.6} />}
        <BoxG x={spin ? 760 : 200} y={spin ? 180 : 420} w={400} h={150} label="REFERENCE BOX" sub="MEASURE" lit={sri} />
        <BoxG x={spin ? 1120 : 760} y={spin ? 620 : 420} w={400} h={150} label="FLIGHT COMPUTER" sub="COMPARE" lit={obc} />
        <BoxG x={spin ? 400 : 1320} y={spin ? 620 : 420} w={400} h={150} label="NOZZLES" sub="STEER" lit={noz} />
        {!spin && <Pulses x1={600} y1={495} x2={760} y2={495} t={t} k={r(0)} color={BLUE} />}
        {!spin && <Pulses x1={1160} y1={495} x2={1320} y2={495} t={t} k={r(4)} color={AMBER} />}
        {!spin && <PArrow x={600} y={495} dx={150} dy={0} k={r(0, 14)} color={BLUE} />}
        {!spin && <PArrow x={1160} y={495} dx={150} dy={0} k={r(4, 14)} color={AMBER} />}
        {!spin && (
          <g opacity={r(2)}>
            <path d={`M 300 860 Q 960 ${860 - 260 * r(2, 30)} 1640 ${860 - 380 * r(2, 30)}`} fill="none" stroke={PHOS} strokeWidth={6} strokeDasharray="20 14" />
            <text x={300} y={920} fontFamily={MONO} fontWeight={700} fontSize={36} fill={PHOS}>PLANNED PATH</text>
            {t >= at(3) && <circle cx={1000 + 30 * Math.sin(t * 0.08)} cy={740 - 40 * (1 - r(4, 20))} r={16} fill={AMBER} />}
          </g>
        )}
        {spin && [0, 1, 2].map((i) => {
          const a0 = ang + (i / 3) * Math.PI * 2;
          return <circle key={i} cx={960 + Math.cos(a0) * 300} cy={540 + Math.sin(a0) * 300} r={18} fill={[BLUE, PHOS, AMBER][i]} opacity={r(i)} />;
        })}
      </g>
    );
    zoom = mode === "loop" ? 1 + 0.06 * r(2, 30) : 1 + 0.05 * r(3, 40);
    cy = mode === "loop" ? 600 : 540;
  }

  if (mode === "two") {
    body = (
      <g>
        {[0, 1].map((i) => (
          <g key={i}>
            <BoxG x={240} y={220 + i * 320} w={520} h={240} label={i ? "BOX 2" : "BOX 1"} sub={i ? "ACTIVE" : "STANDBY"} lit={r(0)} />
            {Array.from({ length: 4 }, (_, j) => <text key={j} x={800} y={280 + i * 320 + j * 48} fontFamily={MONO} fontWeight={700} fontSize={36} fill={PHOS} opacity={r(1) * (0.5 + 0.5 * ((j + i) % 2))}>{["ALIGN( )", "CONVERT(BH)", "SEND( )", "LOOP"][j]}</text>)}
          </g>
        ))}
        <text x={1120} y={520} fontFamily={MONO} fontWeight={700} fontSize={48} fill={AMBER} opacity={r(1)}>= IDENTICAL</text>
        {t >= at(2) && (
          <g transform={`translate(${1700 - 260 * r(2, 40)} 540)`}>
            <rect x={-130} y={-50} width={260} height={100} rx={10} fill="rgba(255,176,0,0.18)" stroke={AMBER} strokeWidth={6} opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 0.2))} />
            <text x={0} y={18} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={56} fill={AMBER}>BH ↑↑</text>
          </g>
        )}
      </g>
    );
    zoom = 1 + 0.06 * r(2, 30); cx = 1100;
  }

  if (mode === "garbage") {
    red = 0.3 * r(2);
    body = (
      <g>
        <BoxG x={160} y={380} w={420} h={200} label="REFERENCE BOX" sub="SHUT DOWN" lit={0} dead red={0} />
        <BoxG x={1000} y={380} w={440} h={200} label="FLIGHT COMPUTER" lit={r(1)} red={r(2)} />
        <BoxG x={1560} y={720} w={240} h={150} label="NOZZLES" lit={r(3)} red={r(3)} />
        {Array.from({ length: 14 }, (_, i) => {
          const u = ((t - at(0)) * 0.012 + i / 14) % 1;
          if (t < at(0)) return null;
          const x = 580 + 420 * u, y = 480 + Math.sin(i * 2.1) * 30;
          return <text key={i} x={x} y={y} fontFamily={MONO} fontWeight={700} fontSize={40} fill={RED}>{i % 2 ? "1" : "0"}</text>;
        })}
        <PText x={600} y={360} t={t} at={at(0)} text="DIAGNOSTIC BITS" size={40} color={RED} />
        {t >= at(3) && (
          <g opacity={r(3)}>
            <rect x={960} y={630} width={520} height={74} rx={8} fill="rgba(70,8,6,0.9)" stroke={RED} strokeWidth={5} />
            <text x={980} y={680} fontFamily={MONO} fontWeight={700} fontSize={40} fill="#ffd6d2">READ AS: FLIGHT DATA</text>
          </g>
        )}
        <PArrow x={1440} y={560} dx={160} dy={150} k={r(3, 14)} color={RED} w={12} />
      </g>
    );
    zoom = 1 + 0.08 * r(2, 30); cx = 1100;
  }

  return <Screen t={t} zoom={zoom} cx={cx} cy={cy} title="FLIGHT CONTROL LOOP" red={red} tag="general principle">{body}</Screen>;
};

export default Loop;
