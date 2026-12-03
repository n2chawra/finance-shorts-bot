// Creep (flat, the night-grid recipe: dark grid, warm amber for the glue, red only for the failure).
//   creep  a section through one bolt in the tunnel roof: the concrete, the drilled hole, the threaded bolt and the
//          amber glue between them; a red WEIGHT arrow pulls down on the rod and never lets up; the glue skews
//          downward, the bolt slides down out of its hole (the gap at the top opening), a YEARS bar fills, and at the
//          end red cracks split the glue.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DisasterLookProvider, HonestyTag, LookBackground, Texture } from "../../disaster/index";
import { H, moments, MONO, sm, typed, W } from "./world";

const LINE = "#e6edf5", GLUE = "#ffb020", REDC = "#ff4a3a", CONC = "#5a5f66";

const Txt: React.FC<{ x: number; y: number; t: number; at: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end" }> = ({ x, y, t, at, text, size = 50, color = LINE, anchor = "start" }) => {
  const s = typed(text, t, at, 1.8);
  if (!s) return null;
  return <text x={x} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={size * 0.05} stroke="rgba(6,10,16,0.95)" strokeWidth={8} paintOrder="stroke">{s}</text>;
};

const Creep: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const cue = (a: number, len = 14) => sm((t - a) / len);

  const draw = cue(-6, 14);
  const arrow = cue(e("weight") - 2, 8);
  const pulse = 1 + 0.08 * Math.sin(t / 4) * arrow;
  const slide = 0.15 * cue(e("slowly"), 20) + 0.85 * cue(e("crept"), Math.max(20, e("cracked") - e("crept")));
  const skew = 40 * slide;
  const dy = 110 * slide;
  const years = cue(e("year"), Math.max(16, e("cracked") - e("year") + 8));
  const crack = cue(e("cracked"), 8);
  const zoom = 1 + 0.12 * cue(e("crept"), 24) + 0.01 * Math.sin(t / 30);
  const cy = 720 + 40 * cue(e("crept"), 24);

  // geometry: the hole from y 360 to 760, centred at x 540, 180 wide; the bolt 70 wide inside it
  const HX = 540, HW = 180, HT = 360, HB = 760, BW = 70;
  const glueSide = (side: -1 | 1) => {
    const x0 = HX + side * (BW / 2), x1 = HX + side * (HW / 2);
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    // a sheared band: the inner edge (on the bolt) moved down by dy, the outer edge (on the concrete) fixed
    const inner = side < 0 ? xb : xa, outer = side < 0 ? xa : xb;
    return `M ${outer} ${HT + 20} L ${inner} ${HT + 20 + skew} L ${inner} ${HB + Math.min(dy, skew)} L ${outer} ${HB} Z`;
  };

  return (
    <DisasterLookProvider value="night-grid">
      <AbsoluteFill>
        <LookBackground />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${W / 2} ${H / 2 - 140}) scale(${zoom}) translate(${-W / 2} ${-cy})`} opacity={draw}>
            {/* the concrete roof, cut open */}
            <rect x={-100} y={200} width={1280} height={560} fill={CONC} stroke={LINE} strokeWidth={5} />
            {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-100 + i * 48} y1={200} x2={-160 + i * 48} y2={760} stroke="#7a8088" strokeWidth={3} opacity={0.5} />)}
            {/* the hole */}
            <rect x={HX - HW / 2} y={HT} width={HW} height={HB - HT + 2} fill="#101419" stroke={LINE} strokeWidth={4} />
            {/* the glue */}
            <path d={glueSide(-1)} fill={GLUE} opacity={0.9} stroke="#7a4a00" strokeWidth={3} />
            <path d={glueSide(1)} fill={GLUE} opacity={0.9} stroke="#7a4a00" strokeWidth={3} />
            {/* shear lines in the glue */}
            {Array.from({ length: 6 }, (_, i) => {
              const y = HT + 60 + i * 60;
              return [-1, 1].map((s) => <line key={`${i}${s}`} x1={HX + s * (HW / 2 - 6)} y1={y} x2={HX + s * (BW / 2 + 4)} y2={y + skew * 0.9} stroke="#7a4a00" strokeWidth={3} opacity={0.7} />);
            })}
            {/* cracks */}
            {crack > 0 ? [-1, 1].map((s) => (
              <path key={`c${s}`} d={`M ${HX + s * 40} ${HT + 140} l ${s * 12} 30 l ${-s * 10} 26 l ${s * 14} 34 l ${-s * 8} 28 l ${s * 10} 30`} fill="none" stroke={REDC} strokeWidth={6} opacity={crack} />
            )) : null}
            {/* the bolt and its rod, sliding down */}
            <g transform={`translate(0 ${dy})`}>
              <rect x={HX - BW / 2} y={HT + 20} width={BW} height={HB - HT - 20} fill="#aab3bc" stroke={LINE} strokeWidth={4} />
              {Array.from({ length: 14 }, (_, i) => <line key={i} x1={HX - BW / 2} y1={HT + 40 + i * 26} x2={HX + BW / 2} y2={HT + 52 + i * 26} stroke="#6d757d" strokeWidth={4} />)}
              <rect x={HX - 14} y={HB} width={28} height={300} fill="#9aa3ab" stroke={LINE} strokeWidth={3} />
              <rect x={HX - 380} y={HB + 300} width={760} height={70} rx={6} fill="#b9b8b2" stroke={LINE} strokeWidth={4} />
              <circle cx={HX} cy={HB + 300} r={22} fill="#8f969c" stroke={LINE} strokeWidth={3} />
            </g>
            {/* the gap opening at the top of the hole */}
            {dy > 4 ? <rect x={HX - BW / 2} y={HT + 20} width={BW} height={dy} fill="#05070a" stroke={REDC} strokeWidth={3} strokeDasharray="10 8" /> : null}
            {/* the weight arrow */}
            {arrow > 0 ? (
              <g opacity={arrow} transform={`translate(${HX + 300} ${HB + dy + 70}) scale(${pulse})`}>
                <line x1={0} y1={0} x2={0} y2={150} stroke={REDC} strokeWidth={22} strokeLinecap="round" />
                <path d="M -52 130 L 0 210 L 52 130 Z" fill={REDC} />
              </g>
            ) : null}
            {/* the years bar */}
            <g transform="translate(100 880)">
              <rect x={0} y={0} width={220} height={36} rx={8} fill="#101419" stroke={LINE} strokeWidth={4} />
              <rect x={4} y={4} width={212 * years} height={28} rx={6} fill={GLUE} />
            </g>
            <Txt x={HX} y={290} t={t} at={-8} text="TUNNEL ROOF" size={50} anchor="middle" />
            <Txt x={HX - 210} y={HT + 140} t={t} at={e("glue")} text="GLUE" size={52} color={GLUE} anchor="end" />
            <Txt x={HX + 210} y={HT + 140} t={t} at={e("crept")} text="CREEP" size={52} color={REDC} />
            <Txt x={HX + 40} y={HB + dy + 120} t={t} at={e("weight")} text="WEIGHT" size={52} color={REDC} />
            <Txt x={HX - 330} y={HB + dy + 420} t={t} at={-8} text="CEILING PANEL" size={44} color={LINE} />
            <Txt x={210} y={860} t={t} at={e("year")} text="YEARS" size={46} color={GLUE} anchor="middle" />
          </g>
        </svg>
        <Texture t={t} />
        <HonestyTag t={t} tag="principle" at={0} />
      </AbsoluteFill>
    </DisasterLookProvider>
  );
};

export default Creep;
