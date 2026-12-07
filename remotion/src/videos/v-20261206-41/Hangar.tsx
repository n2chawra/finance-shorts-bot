// Hangar (flat, night-grid): the maintenance hangar at night. The Boeing's forward fuselage drawn big from the side with
// its seam lines; an inspector rides a lift up and shines a torch along a seam near the top, which lights green
// (CHECKED) while the seam lower down the side, the cracked one, stays dark (NOT CHECKED). The safety order's page
// slides in on its word.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive, Ring } from "../../flat/life";
import { AMBER, Chip, GREEN, Grid, INK, moments, RED, sm, StampHtml, TypeText } from "./ui";

const TOP = 560, BOT = 1060; // the fuselage's top and bottom edge on screen
const S_HI = 640, S_LO = 760; // the checked seam near the top, the cracked seam lower down
const WIN = 830;

const Hangar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const r = (at: number, len = 12) => sm((t - at) / len);
  const lift = r(e("Why") - 4, 30);
  const beam = r(e("catch"), 10);
  const sweep = r(e("checks"), 24);
  const hiOk = r(e("checks") + 10, 10);
  const close = r(e("different"), 14);
  const deckY = 1300 - 340 * lift;
  const hand: [number, number] = [470, deckY - 330];
  const beamX = 120 + 760 * sweep;
  const zoom = 1 + 0.18 * r(e("catch"), 20) - 0.18 * r(e("required"), 16) + 0.28 * close;
  const cy = 820 - 40 * r(e("catch"), 20) + 60 * close;
  const page = r(e("required"), 10) * (1 - r(e("different") - 2, 8));
  return (
    <Grid t={t} zoom={zoom} cx={560} cy={cy} tag="reported"
      html={<>
        {page > 0 && (
          <div style={{ position: "absolute", left: 120, top: 300 - (1 - page) * 120, width: 760, opacity: page, background: "#f3efe4", border: "4px solid #14171a", borderRadius: 6, padding: "20px 28px", boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>
            <div style={{ fontFamily: "'Courier Prime', monospace", fontWeight: 700, fontSize: 46, color: "#14171a" }}>SAFETY ORDER</div>
            <div style={{ fontFamily: "'Courier Prime', monospace", fontSize: 44, color: "#14171a", marginTop: 8, background: t >= e("checks") ? "rgba(255,216,74,0.8)" : "transparent" }}>INSPECT: ONE SEAM ROW</div>
          </div>
        )}
        {page <= 0 && t < e("required") && <Chip t={t} at={-40} text="MAINTENANCE HANGAR" top={300} size={46} />}
        {t >= e("different") && <StampHtml t={t} at={e("different")} text="NOT CHECKED" x={260} y={1150} size={80} />}
      </>}>
      {/* the hangar: roof trusses, lamps, the back wall */}
      <rect x={-300} y={0} width={1680} height={1920} fill="#121820" />
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i}>
          <line x1={-300 + i * 260} y1={120} x2={-170 + i * 260} y2={360} stroke="#2d3a48" strokeWidth={10} />
          <line x1={-40 + i * 260} y1={120} x2={-170 + i * 260} y2={360} stroke="#2d3a48" strokeWidth={10} />
          <circle cx={-170 + i * 260} cy={380} r={18 + 2 * Math.sin(t / 7 + i)} fill="#ffe9b0" opacity={0.85} />
        </g>
      ))}
      <rect x={-300} y={360} width={1680} height={6} fill="#2d3a48" />
      <rect x={-300} y={1300} width={1680} height={620} fill="#1c232c" />
      {/* the fuselage, nose to the right */}
      <path d={`M -300 ${TOP} L 1180 ${TOP} Q 1420 ${TOP} 1440 ${(TOP + BOT) / 2} Q 1420 ${BOT} 1180 ${BOT} L -300 ${BOT} Z`} fill="#eef0f2" stroke={INK} strokeWidth={6} />
      <rect x={-300} y={WIN + 70} width={1500} height={26} fill="#d0463a" />
      {Array.from({ length: 11 }, (_, i) => <rect key={i} x={-260 + i * 130} y={WIN - 30} width={56} height={74} rx={24} fill="#1b2433" stroke={INK} strokeWidth={3} />)}
      {/* seam lines with rivet dots */}
      {[S_HI, S_LO].map((y, j) => (
        <g key={j}>
          <line x1={-300} y1={y} x2={1200} y2={y} stroke={j === 0 && hiOk > 0 ? GREEN : "#8d98a5"} strokeWidth={j === 0 ? 6 + 6 * hiOk : 6} />
          {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={-280 + i * 50} cy={y} r={6} fill={j === 0 && hiOk > 0 ? GREEN : "#8d98a5"} />)}
        </g>
      ))}
      {/* the cracks on the lower seam, faint until the close */}
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M ${560 + i * 50} ${S_LO} l 18 -6 l 14 8`} stroke={RED} strokeWidth={4} fill="none" opacity={0.25 + 0.75 * close} />
      ))}
      {/* the torch beam from the inspector's hand to the seam it is aimed at */}
      {beam > 0 && (
        <polygon points={`${hand[0]},${hand[1]} ${beamX - 70},${(sweep > 0 ? S_HI : 900) - 30} ${beamX + 70},${(sweep > 0 ? S_HI : 900) + 30}`} fill="#fff6c4" opacity={0.35 * beam} />
      )}
      {hiOk > 0 && <TypeText x={230} y={S_HI - 40} t={t} at={e("checks") + 10} text="CHECKED" size={50} color={GREEN} />}
      {close > 0 && <Ring x={640} y={S_LO} r={150} ry={70} k={close} color={RED} hit={e("different")} />}
      {/* the scissor lift and the inspector */}
      <g>
        {Array.from({ length: 4 }, (_, i) => {
          const y0 = 1300 - ((1300 - deckY) * i) / 4, y1 = 1300 - ((1300 - deckY) * (i + 1)) / 4;
          return <g key={i}><line x1={300} y1={y0} x2={560} y2={y1} stroke={AMBER} strokeWidth={12} /><line x1={560} y1={y0} x2={300} y2={y1} stroke={AMBER} strokeWidth={12} /></g>;
        })}
        <rect x={270} y={deckY - 20} width={320} height={30} fill="#d38a1e" stroke={INK} strokeWidth={4} />
        <rect x={270} y={deckY - 110} width={320} height={10} fill="#d38a1e" />
        <Alive x={430} y={deckY - 20} hit={e("catch")}>
          <Char x={430} y={deckY - 20} s={130} outfit="shirt" top="#2f6f4f" hat="#f2c230" face="neutral" look={[0.6, -0.6]} armR={[150, 160 + 10 * Math.sin(t / 9)]} />
        </Alive>
        <rect x={hand[0] - 16} y={hand[1] - 10} width={44} height={22} rx={6} fill="#2a2d33" transform={`rotate(-30 ${hand[0]} ${hand[1]})`} />
      </g>
    </Grid>
  );
};
export default Hangar;
