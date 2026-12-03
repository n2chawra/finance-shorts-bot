// Plot (the telemetry wall screen in the control room): BH over the first seconds of flight as an illustrative curve,
// Ariane 4's line rising and levelling off under the sixteen-digit ceiling, Ariane 5's punching through it in red.
// The curve's shape only (no values on its axis): the honesty tag says so.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AMBER, BLUE, DIM, INK, momentList, MONO, PHOS, PText, ramp, RED, Screen } from "./ui";

const X0 = 300, X1 = 1640, Y0 = 860, Y1 = 260, CEIL = 470;
const old = (u: number) => Y0 - (Y0 - 560) * (1 - Math.exp(-3.2 * u));
const neu = (u: number) => Y0 - (Y0 - 160) * Math.pow(u, 1.6);

const curve = (fn: (u: number) => number, k: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 80 * k; i++) { const u = i / 80; pts.push(`${X0 + (X1 - X0) * u},${fn(u)}`); }
  return pts.join(" ");
};

const Plot: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as { mode?: string }).mode ?? "old";
  const ms = momentList(p, m.at, m.end);
  const at = (i: number) => ms[i] ?? 1e9;
  const isNew = mode === "new";
  const kOld = isNew ? 1 : Math.min(1, Math.max(0, (t - at(1)) / Math.max(30, at(3) - at(1) + 20)));
  const kNew = isNew ? Math.min(1, Math.max(0, (t - at(0)) / Math.max(30, at(3) - at(0) + 6))) : 0;
  const cross = 0.79; // where the new curve meets the ceiling (shape only)
  const redK = isNew ? ramp(t, at(3), 8) : 0;
  const ceilGlow = isNew ? ramp(t, at(2), 8) : ramp(t, at(4), 10);
  const zoom = isNew ? 1 + 0.1 * ramp(t, at(2), 24) : 1 + 0.04 * ramp(t, at(3), 30);
  const cx = isNew ? X0 + (X1 - X0) * cross : 960, cy = isNew ? CEIL : 560;
  const pts = isNew ? curve(neu, kNew) : "";
  const head = isNew ? { x: X0 + (X1 - X0) * kNew, y: neu(kNew) } : { x: X0 + (X1 - X0) * kOld, y: old(kOld) };
  return (
    <Screen t={t} zoom={zoom} cx={960 + (cx - 960) * 0.6} cy={540 + (cy - 540) * 0.5} title="TELEMETRY · BH OVER THE FIRST SECONDS" tag="illustrative curve" red={redK * 0.3}>
      <g>
        <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke={INK} strokeWidth={5} opacity={ramp(t, isNew ? -20 : at(0), 10)} />
        <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 60} stroke={INK} strokeWidth={5} opacity={ramp(t, isNew ? -20 : at(0), 10)} />
        <text x={X1} y={Y0 + 60} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={36} fill={DIM}>TIME AFTER LIFT-OFF →</text>
        <text x={X0 - 20} y={Y1 - 80} fontFamily={MONO} fontWeight={700} fontSize={36} fill={DIM}>BH ↑</text>
        <line x1={X0} y1={CEIL} x2={X1} y2={CEIL} stroke={redK > 0.5 ? RED : AMBER} strokeWidth={6 + 6 * ceilGlow} strokeDasharray="22 14" opacity={0.6 + 0.4 * ceilGlow} />
        <text x={X0 + 20} y={CEIL - 20} fontFamily={MONO} fontWeight={700} fontSize={40} fill={redK > 0.5 ? RED : AMBER}>CEILING · SIXTEEN-DIGIT BOX</text>
        <polyline points={curve(old, kOld)} fill="none" stroke={BLUE} strokeWidth={10} strokeLinecap="round" />
        {kOld > 0.05 && <text x={X0 + (X1 - X0) * Math.min(kOld, 0.92)} y={old(Math.min(kOld, 0.92)) + 60} fontFamily={MONO} fontWeight={700} fontSize={42} fill={BLUE} textAnchor="end">ARIANE 4</text>}
        {isNew && <polyline points={pts} fill="none" stroke={kNew > cross + 0.02 ? RED : PHOS} strokeWidth={12} strokeLinecap="round" />}
        {isNew && kNew > 0.08 && <text x={X0 + (X1 - X0) * Math.min(kNew, 0.6) + 30} y={neu(Math.min(kNew, 0.6)) - 30} fontFamily={MONO} fontWeight={700} fontSize={44} fill={kNew > cross ? RED : PHOS}>ARIANE 5</text>}
        <circle cx={head.x} cy={head.y} r={14} fill={isNew ? (kNew > cross ? RED : PHOS) : BLUE} opacity={0.9 + 0.1 * Math.sin(t * 0.4)} />
        {redK > 0 && Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2, d = 30 + 90 * redK;
          return <line key={i} x1={X0 + (X1 - X0) * cross} y1={CEIL} x2={X0 + (X1 - X0) * cross + Math.cos(a) * d} y2={CEIL + Math.sin(a) * d} stroke={RED} strokeWidth={6} opacity={1 - redK * 0.5} />;
        })}
        {isNew && <PText x={X0 + (X1 - X0) * cross + 50} y={CEIL + 120} t={t} at={at(3)} text="OPERAND ERROR" size={48} color={RED} />}
      </g>
    </Screen>
  );
};

export default Plot;
