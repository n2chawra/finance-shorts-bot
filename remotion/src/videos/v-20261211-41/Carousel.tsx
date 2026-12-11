// Carousel (flat, clay studio, the hangar's store at night): the stores carousel turns its trays of bolts and stops
// ("picked"), a drawer slides out; the manager's torch beam sweeps over it ("eye"); PARTS CAROUSEL types on
// ("carousel"); an old bolt and a new one lift side by side, drawn big ("matching"): the same length, the new one a hair
// thinner, OLD and NEW type on ("old").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { AMBER, Chip, Grid, INK, moments, sm, TypeText } from "./ui";

/** A bolt drawn big: a countersunk head, a shank and a threaded length; `d` the shank's width. */
const BigBolt: React.FC<{ x: number; y: number; d: number; len: number; color: string }> = ({ x, y, d, len, color }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M ${-d * 1.1} 0 L ${d * 1.1} 0 L ${d / 2} ${d * 0.7} L ${-d / 2} ${d * 0.7} Z`} fill={color} stroke={INK} strokeWidth={4} />
    <rect x={-d / 2} y={d * 0.7} width={d} height={len} fill={color} stroke={INK} strokeWidth={4} />
    {Array.from({ length: Math.floor(len * 0.45 / 14) }, (_, i) => (
      <line key={i} x1={-d / 2} y1={d * 0.7 + len * 0.55 + i * 14} x2={d / 2} y2={d * 0.7 + len * 0.55 + i * 14 + 6} stroke="#2a2d33" strokeWidth={3} />
    ))}
  </g>
);

const Carousel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const r = (at: number, len = 12) => sm((t - at) / len);
  const stop = r(e("picked"), 14);
  const turn = (1 - stop) * t * 3 + stop * (e("picked") * 3);
  const drawer = r(e("picked") + 6, 12);
  const beam = r(e("eye"), 8);
  const sweep = Math.sin(t / 7) * 0.5 + 0.5;
  const lift = r(e("matching"), 16);
  const tags = r(e("old"), 10);
  const zoom = 1 + 0.2 * r(e("eye"), 14) + 0.08 * lift - 0.12 * r(e("old"), 14);
  const cx = 560 + 40 * lift;
  const cy = 900 - 40 * r(e("eye"), 14) + 40 * lift;
  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} tag="as reported"
      html={<>
        <Chip t={t} at={Math.min(e("picked"), 4)} text="STORES · NIGHT" top={300} size={46} />
        <Chip t={t} at={e("carousel")} text="PARTS CAROUSEL" top={385} size={50} color={AMBER} border={AMBER} />
      </>}>
      <rect x={-300} y={0} width={1700} height={1920} fill="#141418" />
      {/* the carousel cabinet with its trays turning past the window */}
      <rect x={200} y={380} width={700} height={900} rx={18} fill="#2b3f66" stroke={INK} strokeWidth={6} />
      <rect x={250} y={450} width={600} height={620} fill="#0b0c10" stroke={INK} strokeWidth={4} />
      <clipPath id="ba-car"><rect x={250} y={450} width={600} height={620} /></clipPath>
      <g clipPath="url(#ba-car)">
        {Array.from({ length: 8 }, (_, i) => {
          const y = 450 + ((i * 160 + turn) % 1280) - 160;
          return (
            <g key={i}>
              <rect x={270} y={y} width={560} height={130} rx={8} fill="#3a3d45" stroke="#8a8f99" strokeWidth={3} />
              {Array.from({ length: 6 }, (_, j) => <rect key={j} x={290 + j * 90} y={y + 20} width={70} height={90} rx={6} fill="#23252b" stroke="#6b707a" strokeWidth={2} />)}
            </g>
          );
        })}
      </g>
      {/* the drawer of bolts sliding out */}
      <g transform={`translate(0 ${-30 * drawer})`} opacity={drawer}>
        <rect x={300} y={1080} width={500} height={110} rx={8} fill="#c9ced6" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 16 }, (_, i) => <rect key={i} x={320 + (i % 8) * 58} y={1095 + Math.floor(i / 8) * 46} width={12} height={38} fill="#9aa1ab" stroke="#2a2d33" strokeWidth={2} transform={`rotate(${(i * 37) % 30 - 15} ${326 + (i % 8) * 58} ${1114 + Math.floor(i / 8) * 46})`} />)}
      </g>
      {/* the manager with the torch */}
      <Alive x={1000} y={1500} hit={e("eye")}>
        <Char x={1000} y={1500} s={150} outfit="shirt" top="#2b3f66" hat="#f2c230" face="neutral" look={[-0.9, -0.2]} armL={[95, 110]} armR={[20, 20]} />
      </Alive>
      {beam > 0 && <polygon points={`890,1150 ${300 + 500 * sweep},1060 ${420 + 500 * sweep},1200`} fill="#fff6c4" opacity={0.3 * beam} />}
      {/* the old and the new bolt, lifted side by side, drawn big */}
      {lift > 0 && (
        <g opacity={lift} transform={`translate(0 ${(1 - lift) * 200})`}>
          <rect x={250} y={520} width={600} height={520} rx={16} fill="rgba(20,20,24,0.92)" stroke={INK} strokeWidth={4} />
          <BigBolt x={430} y={570} d={62} len={340} color="#b9bec6" />
          <BigBolt x={670} y={570} d={58} len={340} color="#d9dde2" />
          <TypeText x={430} y={1010} t={t} at={e("old")} text="OLD" size={52} color={INK} anchor="middle" />
          <TypeText x={670} y={1010} t={t} at={e("old")} text="NEW" size={52} color={AMBER} anchor="middle" />
          <line x1={360} y1={1020 - 40 * tags} x2={740} y2={1020 - 40 * tags} stroke={AMBER} strokeWidth={4} strokeDasharray="10 8" opacity={tags} />
        </g>
      )}
    </Grid>
  );
};
export default Carousel;
