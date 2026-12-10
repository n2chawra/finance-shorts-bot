// Mine (flat, miners): a gallery of the salt mine under the lake: tall white rooms and pillars under swinging lamps.
// Water spills from the ceiling at the far left on "Down"; the miners in hard hats turn toward the lift on "miners"
// (the plate counting to the figure on its word), run between the pillars on "fled", the water front rolls along the
// floor behind them on "lake", the ceiling jet becomes a torrent on "poured", and the lift cage rises with the last of
// them on "tunnels".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { AMBER, figOf, Grid, moments, ramp, Readout, W } from "./ui";

const FLOOR = 1180, CEIL = 520;
const SALT = "#f1ede3", SALT_D = "#d8d2c4";

const Mine: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const spill = ramp(t, e("Down") - 3, 10);
  const turn = ramp(t, e("miners"), 8);
  const run = ramp(t, e("fled"), Math.max(30, m.end - e("fled")));
  const front = ramp(t, e("lake"), Math.max(24, m.end - e("lake")));
  const torrent = ramp(t, e("poured"), 10);
  const lift = ramp(t, e("tunnels"), 26);
  const zoomOut = ramp(t, e("fled"), 12) - ramp(t, e("lake"), 10);
  const zin = ramp(t, e("lake"), 10) - ramp(t, e("tunnels"), 12);
  const zoom = 1.12 - 0.12 * zoomOut + 0.18 * zin;
  const frontX = -60 + 760 * front;
  const miners = Array.from({ length: 7 }, (_, i) => {
    const x0 = 120 + i * 70;
    const x = x0 + (700 - x0) * Math.min(1, run * (1.2 + i * 0.05));
    const inCage = x >= 690;
    return { x: inCage ? 690 + (i % 3) * 30 : x, y: (inCage ? FLOOR - 560 * lift : FLOOR) + (run > 0 && !inCage ? Math.abs(Math.sin((t + i * 5) / 4)) * -10 : 0), i, inCage };
  });
  return (
    <Grid t={t} zoom={zoom} cx={W / 2 - 140 * zin} cy={900 + 60 * zin} tag="reconstruction"
      html={<Readout x={70} y={300} label="MINERS · FLED" k={ramp(t, e("Down"), 8)} value={countText(figOf(p, "miners"), ramp(t, e("Down") + 4, Math.max(8, m.at("below", e("miners") - 14) + 8 - e("Down") - 4)))} color={AMBER} t={t} hit={e("fled")} />}>
      {/* the salt: ceiling, back wall, floor */}
      <rect x={-200} y={CEIL - 400} width={W + 400} height={400} fill={SALT_D} />
      <rect x={-200} y={CEIL} width={W + 400} height={FLOOR - CEIL} fill="#55575c" />
      <rect x={-200} y={FLOOR} width={W + 400} height={500} fill={SALT_D} />
      {/* pillars receding */}
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <rect x={-120 + i * 230} y={CEIL} width={110} height={FLOOR - CEIL} fill={SALT} stroke="#bdb6a6" strokeWidth={3} />
          {Array.from({ length: 5 }, (_, j) => <line key={j} x1={-120 + i * 230} y1={CEIL + 70 + j * 120} x2={-10 + i * 230} y2={CEIL + 60 + j * 120} stroke="#cfc8b8" strokeWidth={2} />)}
        </g>
      ))}
      {/* lamps on the ceiling, swinging */}
      {Array.from({ length: 5 }, (_, i) => {
        const sw = (8 + 10 * spill) * Math.sin(t / 9 + i);
        const lx = 50 + i * 230;
        return (
          <g key={`lamp${i}`} transform={`rotate(${sw} ${lx} ${CEIL})`}>
            <line x1={lx} y1={CEIL} x2={lx} y2={CEIL + 70} stroke="#222" strokeWidth={3} />
            <circle cx={lx} cy={CEIL + 80} r={14} fill="#ffe08a" />
            <circle cx={lx} cy={CEIL + 80} r={46} fill="#ffe08a" opacity={0.18} />
          </g>
        );
      })}
      {/* the water coming in from the far left: a ceiling jet and a front rolling along the floor */}
      <path d={`M 40 ${CEIL} Q 60 ${CEIL + 200} 30 ${CEIL + (FLOOR - CEIL) * spill}`} stroke="#6f93b6" strokeWidth={22 + 70 * torrent} fill="none" strokeLinecap="round" opacity={spill} />
      {front > 0 || spill > 0 ? (
        <path d={`M -200 ${FLOOR + 10} L -200 ${FLOOR - 40 - 80 * torrent} L ${frontX - 40} ${FLOOR - 60 - 70 * torrent + 10 * Math.sin(t / 3)} Q ${frontX} ${FLOOR - 80 - 60 * torrent} ${frontX + 40} ${FLOOR - 10} L ${frontX + 40} ${FLOOR + 10} Z`} fill="#6f93b6" opacity={0.9} />
      ) : null}
      {front > 0 ? <path d={`M ${frontX - 30} ${FLOOR - 70 - 60 * torrent} q 20 -20 40 0 t 40 0`} stroke="#f2f6fa" strokeWidth={6} fill="none" /> : null}
      {/* the lift shaft and cage on the right */}
      <rect x={630} y={CEIL - 400} width={170} height={FLOOR - CEIL + 400} fill="#2a2c30" />
      <g transform={`translate(0 ${-560 * lift})`}>
        <rect x={636} y={FLOOR - 230} width={158} height={230} fill="none" stroke="#c9a23a" strokeWidth={8} />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={636 + i * 40} y1={FLOOR - 230} x2={636 + i * 40} y2={FLOOR} stroke="#c9a23a" strokeWidth={3} />)}
      </g>
      {/* the miners in hard hats */}
      {miners.map((mm) => (
        <Char key={mm.i} x={mm.x} y={mm.y} s={120} hair="cap" hat="#f2c81e" outfit="tee" top={mm.i % 2 ? "#3b5b8a" : "#e07a2a"} pants="#3a3d44"
          face={turn > 0.5 ? "shock" : "neutral"} look={[turn > 0.5 ? 1 : -1, 0]} back={false}
          armL={run > 0 ? [60 + 40 * Math.sin((t + mm.i * 5) / 4), 20] : [10, 10]} armR={run > 0 ? [60 - 40 * Math.sin((t + mm.i * 5) / 4), 20] : [10, 10]} />
      ))}
    </Grid>
  );
};
export default Mine;
