// Plate (flat, chalk-site's slate board): a chalk drawing of the joint, then the two gusset plates seen edge-on sandwiching
// the beams; a design sheet slides in; the plates' edge narrows to a thin line and TOO THIN stamps on; a red ring circles
// it; the sheet's DESIGN label is struck through in red. No figures.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { cue } from "../../three/index";
import { AMBER, Desk, INK, k01, moments, RED, Stamp, TypeText } from "./ui";

const CX = 540, CY = 800;

const Plate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const draw = 0.4 + 0.6 * cue(t, 0, 14);
  const edge = cue(t, e("plates") - 2, 12);
  const sheet = cue(t, e("designed") - 2, 12);
  const thin = cue(t, e("thin") - 2, 14);
  const ring = cue(t, e("mistake"), 14);
  const strike = cue(t, e("built"), 8);
  const pw = 46 - 32 * thin; // the plate thickness as drawn (illustration)
  const zoom = 1 + 0.12 * cue(t, e("thin") - 4, 12) - 0.06 * cue(t, e("built") - 4, 12);
  const chalk = (o = 1) => ({ stroke: INK, strokeWidth: 9, strokeLinecap: "round" as const, opacity: o * draw, fill: "none" });
  return (
    <Desk t={t} zoom={zoom} cx={CX} cy={CY - 40} tag="principle" html={<Stamp t={t} at={e("thin")} text="TOO THIN" x={300} y={1120} size={96} />}>
      {/* the joint in chalk: top chord, diagonals, vertical */}
      <line x1={CX - 420} y1={CY - 200} x2={CX + 420} y2={CY - 200} {...chalk()} strokeWidth={30} />
      <line x1={CX} y1={CY - 200} x2={CX} y2={CY + 330} {...chalk()} strokeWidth={22} />
      <line x1={CX} y1={CY - 200} x2={CX - 330} y2={CY + 300} {...chalk()} strokeWidth={22} />
      <line x1={CX} y1={CY - 200} x2={CX + 330} y2={CY + 300} {...chalk()} strokeWidth={22} />
      {/* the plates seen edge-on: two bars either side of the beams */}
      <Alive x={CX} y={CY - 60} hit={e("thin")} ring={RED}>
        <g opacity={edge}>
          <rect x={CX - 150} y={CY - 260} width={300} height={pw} fill={AMBER} stroke={INK} strokeWidth={4} />
          <rect x={CX - 150} y={CY - 140 - pw} width={300} height={pw} fill={AMBER} stroke={INK} strokeWidth={4} />
          <rect x={CX - 150} y={CY - 260 + pw} width={300} height={120 - 2 * pw} fill="rgba(242,240,232,0.15)" />
        </g>
      </Alive>
      <TypeText x={CX - 150} y={CY - 300} t={t} at={e("plates")} text="GUSSET PLATES" size={48} color={AMBER} />
      {/* the design sheet */}
      <g transform={`translate(${(1 - sheet) * -700} 0)`} opacity={sheet}>
        <rect x={100} y={CY - 470} width={270} height={170} fill="#f2f0e8" stroke={INK} strokeWidth={4} />
        <text x={130} y={CY - 410} fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={50} fill="#1c1e20">DESIGN</text>
        <line x1={130} y1={CY - 380} x2={350} y2={CY - 380} stroke="#1c1e20" strokeWidth={4} />
        <rect x={130} y={CY - 360} width={200} height={Math.max(6, pw * 0.5)} fill="#1c1e20" />
        {strike > 0 ? <line x1={120} y1={CY - 424} x2={120 + 200 * strike} y2={CY - 424} stroke={RED} strokeWidth={10} /> : null}
      </g>
      {ring > 0 ? <circle cx={CX} cy={CY - 200} r={210} fill="none" stroke={RED} strokeWidth={10} strokeDasharray={`${1320 * k01(ring)} 2000`} transform={`rotate(-90 ${CX} ${CY - 200})`} /> : null}
    </Desk>
  );
};
export default Plate;
