// Section (flat, clay studio diagram): a cut through the cockpit wall at the windscreen. The frame, the glass laid on
// its OUTSIDE face, the bolts through glass and frame into nuts on the inside; cabin on the left, the sky on the right.
// The cut draws on ("why"), the glass slides onto the outside face ("outside"), pressure dots fill the cabin ("Cabin"),
// arrows grow toward the glass ("pressure"), the glass is pushed out and a gap opens ("pushes"), the bolts stretch red
// and are all that holds it ("bolts").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, ArrowSvg, Grid, INK, moments, RED, sm, TypeText } from "./ui";

const FX = 400, FW = 140; // the frame flange
const GW = 90; // glass thickness
const BOLTS = [560, 760, 960, 1160];

const Section: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const r = (at: number, len = 12) => sm((t - at) / len);
  const draw = r(Math.min(e("thin"), 3), 16);
  const boltGlow = r(e("thin"), 8) * (1 - r(e("pushes"), 8));
  const glassIn = r(e("window"), 14);
  const dots = r(e("Cabin"), 16);
  const arrows = r(e("pressure"), 12);
  const push = r(e("pushes"), 14);
  const hold = r(e("bolts"), 10);
  const gx = FX + FW + 260 * (1 - glassIn) + 26 * push;
  const zoom = 1.12 + 0.12 * r(e("outside"), 14) - 0.12 * r(e("pressure"), 14) + 0.06 * r(e("bolts"), 14);
  const cx = 540 + 60 * r(e("outside"), 14) - 60 * r(e("pressure"), 14) + 40 * r(e("bolts"), 14);
  const cy = 900;
  const bc = hold > 0 ? RED : push > 0 || boltGlow > 0.5 ? AMBER : "#c9ced6";
  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} tag="general principle">
      <rect x={-300} y={0} width={FX + 300} height={1920} fill="#1d2438" opacity={draw} />
      {/* the cockpit wall's lining: ribs and quilted insulation */}
      <g opacity={0.9 * draw}>
        {Array.from({ length: 27 }, (_, i) => <line key={i} x1={-300} y1={60 + i * 70} x2={FX} y2={60 + i * 70} stroke="#3a4560" strokeWidth={6} />)}
        {Array.from({ length: 7 }, (_, i) => <line key={`v${i}`} x1={-300 + i * 110} y1={0} x2={-300 + i * 110} y2={1920} stroke="#2c3550" strokeWidth={4} />)}
      </g>
      <rect x={FX + FW} y={0} width={1500} height={1920} fill="#5d8fc4" opacity={0.35 * draw} />
      {/* inside: the captain's seat and the instrument coaming; outside: cloud going by */}
      <g opacity={draw}>
        <rect x={-120} y={980} width={220} height={60} rx={14} fill="#2b3f66" stroke={INK} strokeWidth={4} />
        <rect x={60} y={720} width={60} height={320} rx={20} fill="#2b3f66" stroke={INK} strokeWidth={4} />
        <rect x={-140} y={1040} width={40} height={300} fill="#3a3d45" />
        <rect x={160} y={560} width={200} height={130} rx={10} fill="#16181d" stroke="#8a8f99" strokeWidth={3} />
        {[0, 1, 2].map((i) => <circle key={i} cx={200 + i * 60} cy={625} r={22} fill="#0b0c10" stroke={AMBER} strokeWidth={3} />)}
      </g>
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={`c${i}`} cx={700 + 160 * (i % 3) + ((-t * 4 + i * 230) % 500 + 500) % 500 - 200} cy={260 + i * 125} rx={150} ry={46} fill="#f4f7fb" opacity={0.7 * draw} />
      ))}
      {/* airflow outside */}
      {Array.from({ length: 6 }, (_, i) => {
        const y = 520 + ((i * 140 + t * 9) % 840);
        return <line key={i} x1={900} y1={y} x2={1040} y2={y - 6} stroke="#e8f3ff" strokeWidth={4} opacity={0.4 * draw} />;
      })}
      <TypeText x={120} y={470} t={t} at={e("Cabin")} text="CABIN" size={52} color={INK} />
      <TypeText x={800} y={470} t={t} at={Math.min(e("thin"), 3)} text="SKY" size={52} color={INK} />
      {/* the frame flange */}
      <rect x={FX} y={420} width={FW} height={900} fill="#8e959e" stroke={INK} strokeWidth={5} strokeDasharray={2000} strokeDashoffset={2000 * (1 - draw)} />
      <TypeText x={FX + FW / 2} y={380} t={t} at={Math.min(e("thin"), 3) + 6} text="FRAME" size={46} color={INK} anchor="middle" />
      {/* the glass on the outside face */}
      <Alive x={gx + GW / 2} y={900} hit={e("pushes")}>
        <rect x={gx} y={400} width={GW} height={940} fill="#9fd0ea" opacity={0.8} stroke={INK} strokeWidth={5} />
      </Alive>
      <TypeText x={gx + GW + 24} y={620} t={t} at={e("outside")} text="OUTSIDE" size={50} color={AMBER} />
      {/* the bolts: head on the glass, shank through, nut inside; stretching as the glass moves out */}
      {BOLTS.map((y, i) => (
        <g key={i}>
          <rect x={FX - 30} y={y - 26} width={40} height={52} fill={bc} stroke={INK} strokeWidth={3} />
          <rect x={FX - 4} y={y - 12} width={gx + GW - FX + 4} height={24} fill={bc} />
          <path d={`M ${gx + GW} ${y - 36} L ${gx + GW + 26} ${y - 36} L ${gx + GW + 26} ${y + 36} L ${gx + GW} ${y + 36} Z`} fill={bc} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      {/* the cabin's pressure: dots and arrows pushing out */}
      {Array.from({ length: 24 }, (_, i) => {
        const x = -150 + (i % 6) * 100 + 12 * Math.sin(t / 7 + i);
        const y = 600 + Math.floor(i / 6) * 160 + 12 * Math.cos(t / 9 + i);
        return <circle key={i} cx={x} cy={y} r={14} fill={AMBER} opacity={0.75 * dots} />;
      })}
      {[640, 900, 1160].map((y, i) => (
        <ArrowSvg key={i} x1={160} y1={y + 60} x2={FX + FW + 60 + 26 * push} y2={y + 60} k={arrows} color={AMBER} w={16} />
      ))}
      {push > 0 && <rect x={FX + FW} y={420} width={26 * push} height={900} fill="#000" opacity={0.6} />}
      <TypeText x={540} y={300} t={t} at={e("bolts")} text="ONLY THE BOLTS HOLD" size={50} color={RED} anchor="middle" />
    </Grid>
  );
};
export default Section;
