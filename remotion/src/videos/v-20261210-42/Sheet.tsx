// Sheet (flat, blueprint): the structural drawings of the hotel's steel connections on the engineer's table.
// Modes (params.mode):
//   rule   the connection detail draws on the sheet ("joints"); the three boxes of the title block tick in turn:
//          DESIGN ("designed"), REVIEW ("checked"), APPROVE ("approved"); the engineer at the table ("engineer");
//   found  OSHA's finding slides over the sheet ("OSHA"), "FAILED TO ADEQUATELY" types on ("failed", "adequately"), and the
//          three ticks turn into red crosses one by one ("design", "review", "approve").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, Chip, GREEN, Grid, INK, moments, ramp, RED, TypeText, W } from "./ui";

type Params = { mode?: string };
const SX = 110, SY = 420, SW = 860, SH = 760;

/** The connection detail on the sheet, drawn as an elevation: column, beam, tab and bolts; `k` draws it on. */
const Detail: React.FC<{ k: number; x: number; y: number; hot?: boolean }> = ({ k, x, y, hot = false }) => {
  const c = hot ? RED : INK;
  const len = 1400;
  return (
    <g fill="none" stroke={c} strokeWidth={5} strokeDasharray={len} strokeDashoffset={len * (1 - k)}>
      <rect x={x} y={y} width={70} height={400} />
      <line x1={x + 20} y1={y} x2={x + 20} y2={y + 400} strokeWidth={2} />
      <line x1={x + 50} y1={y} x2={x + 50} y2={y + 400} strokeWidth={2} />
      <rect x={x + 70} y={y + 130} width={60} height={150} />
      <rect x={x + 100} y={y + 110} width={400} height={190} />
      <line x1={x + 100} y1={y + 130} x2={x + 500} y2={y + 130} strokeWidth={2} />
      <line x1={x + 100} y1={y + 280} x2={x + 500} y2={y + 280} strokeWidth={2} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={x + 115} cy={y + 150 + i * 37} r={11} />)}
    </g>
  );
};

const Sheet: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "rule";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const rule = mode === "rule";
  const draw = rule ? ramp(t, Math.min(e("joints"), 10) - 4, 22) : 1;
  const ticks = rule ? [e("designed"), e("checked"), e("approved")] : [-99, -99, -99];
  const crosses = rule ? [1e9, 1e9, 1e9] : [e("design"), e("review"), e("approve")];
  const page = rule ? 0 : ramp(t, Math.min(e("OSHA"), 8), 12);
  const zin = rule ? ramp(t, e("designed"), 10) - ramp(t, e("engineer"), 12) : 0;
  const boxes = ["DESIGN", "REVIEW", "APPROVE"];
  return (
    <Grid t={t} zoom={1 + 0.16 * zin} cx={W / 2 + 10 * Math.sin(t / 30)} cy={900 + 140 * zin + 10 * Math.sin(t / 40)} tag={rule ? "principle" : "reported"}
      html={
        <>
          {rule && <Chip t={t} at={Math.min(e("joints"), 10)} text="CONNECTION DETAIL" top={300} size={48} color={INK} />}
          {!rule && <Chip t={t} at={Math.min(e("OSHA"), 8)} text="OSHA · APRIL 2020" top={300} size={50} color={AMBER} border={AMBER} />}
        </>
      }>
      {/* the drafting table and the sheet */}
      <rect x={SX - 30} y={SY - 30} width={SW + 60} height={SH + 60} rx={14} fill="#0b2f6e" opacity={0.8} />
      <rect x={SX} y={SY} width={SW} height={SH} fill="#1a4ea8" stroke={INK} strokeWidth={4} />
      {/* a copier light bar sweeping the sheet, again and again */}
      <rect x={SX + ((t * 14) % SW)} y={SY} width={70} height={SH} fill="#bfe0ff" opacity={0.16} />
      <rect x={SX + ((t * 14 + SW / 2) % SW)} y={SY} width={24} height={SH} fill="#ffffff" opacity={0.1} />
      <Detail k={draw} x={SX + 80} y={SY + 60} hot={!rule && t >= e("failed")} />
      {/* the title block: three boxes along the sheet's foot */}
      {boxes.map((b, i) => {
        const bx = SX + 40 + i * 270, by = SY + 480;
        const tick = t >= ticks[i]!;
        const cross = t >= crosses[i]!;
        return (
          <Alive key={b} x={bx + 120} y={by + 90} hit={rule ? ticks[i] : crosses[i]} idle={0}>
            <rect x={bx} y={by} width={240} height={180} fill="rgba(8,30,70,0.9)" stroke={cross ? RED : tick ? GREEN : INK} strokeWidth={5} />
            <text x={bx + 120} y={by + 56} textAnchor="middle" fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={44} fill={INK}>{b}</text>
            {tick && !cross ? <path d={`M ${bx + 80} ${by + 115} l 28 28 l 56 -56`} stroke={GREEN} strokeWidth={12} fill="none" strokeLinecap="round" /> : null}
            {cross ? <g stroke={RED} strokeWidth={14} strokeLinecap="round"><line x1={bx + 85} y1={by + 85} x2={bx + 155} y2={by + 155} /><line x1={bx + 155} y1={by + 85} x2={bx + 85} y2={by + 155} /></g> : null}
          </Alive>
        );
      })}
      {/* the engineer's signature line on the title block */}
      {rule && (
        <g>
          <line x1={SX + 60} y1={SY + SH - 22} x2={SX + SW - 60} y2={SY + SH - 22} stroke={INK} strokeWidth={3} strokeDasharray="12 8" />
          <TypeText x={SX + 60} y={SY + SH - 34} t={t} at={e("engineer")} text="STRUCTURAL ENGINEER" size={44} color={AMBER} />
        </g>
      )}
      {/* OSHA's finding sliding over the sheet */}
      {!rule && page > 0 && (
        <g transform={`translate(0 ${150 + (1 - page) * -500})`} opacity={page}>
          <rect x={SX + 40} y={SY - 10} width={SW - 80} height={210} fill="#f4f1e8" stroke="#2a2a2a" strokeWidth={3} />
          <text x={SX + 70} y={SY + 50} fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={44} fill="#1a1a1a">OSHA FOUND:</text>
          <TypeText x={SX + 70} y={SY + 115} t={t} at={e("failed")} text="FAILED TO ADEQUATELY" size={46} color={RED} />
          <TypeText x={SX + 70} y={SY + 175} t={t} at={e("design")} text="DESIGN · REVIEW · APPROVE" size={44} color="#1a1a1a" />
        </g>
      )}
    </Grid>
  );
};
export default Sheet;
