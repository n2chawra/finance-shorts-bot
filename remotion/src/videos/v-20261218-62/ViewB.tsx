// ViewB: "दूसरी राय: आबादी थामने वाले स्टेट्स की आवाज़ क्यों घटे?" The south, mirroring view A's build so both views get
// the same weight: a sand signboard "दूसरी राय" plants on "दूसरी"; on "आबादी" Keralam's crowd and a rising population
// arrow grow out of it, and a hand comes down and presses the arrow flat (held); Tamil Nadu and Keralam trace together
// on "स्टेट्स"; their chairs shrink inside a dashed outline of their old size on "आवाज़"; a question badge pops on "घटे".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Alive, Sign } from "../../flat/life";
import { Ask, Chair, Crowd, F, KER, MapView, OnMap, SAND, lerpFrame, states } from "./props";

/** A flat open hand, palm down, fingers pointing left. */
const Hand: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} data-probe="skip">
    <path d="M 60 -40 L 150 -60 L 150 10 L 60 20 Z" fill="#d9a77a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-40} y={-34} width={120} height={52} rx={24} fill="#f1c9a0" stroke={INK} strokeWidth={6} />
    {[-30, -12, 6, 24].map((dy, i) => <rect key={i} x={-110 + i * 6} y={dy - 2} width={90} height={18} rx={9} fill="#f1c9a0" stroke={INK} strokeWidth={4} />)}
    <path d="M 40 -34 Q 20 -70 -10 -66" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <path d="M 40 -34 Q 20 -70 -10 -66" fill="none" stroke="#f1c9a0" strokeWidth={10} strokeLinecap="round" />
  </g>
);

const ViewB: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const du = m.at("vie0", 0), ab = m.at("vie1", 12), st = m.at("vie2", 26), aw = m.at("vie3", 36), gh = m.at("vie4", 46);
  const rise = m.lerp([ab - 2, ab + 10], [0, 1]);
  const press = m.lerp([ab + 8, ab + 22], [0, 1]);
  const shrink = 1 - 0.45 * m.lerp([aw, aw + 14], [0, 1]);
  const tr = m.lerp([st, st + 18], [0, 1]);
  const frame = lerpFrame(F.south, F.ker, m.lerp([ab, st + 10], [0, 1]));
  return (
    <Stage p={p} bg="#0f2235" vignette={0.35}>
      <View zoom={1.04 + m.wave(64, 0.012) + 0.04 * m.lerp([aw, aw + 12], [0, 1])}>
        <MapView frame={frame} states={states({}, { lift: 0.6, trace: tr }, { "Tamil Nadu": { fill: SAND, k: 0.85, lift: 0.4 * tr, trace: tr } })}>
          <OnMap at={KER}>{(x, y) => (
            <g>
              <Crowd x={x + 70} y={y - 20} n={80} r={210} k={m.lerp([ab - 6, ab + 12], [0.3, 1])} t={m.t} seed="kb" color="#fff3df" />
            </g>
          )}</OnMap>
          <OnMap at={[78.6, 11.2]}>{(x, y) => {
            // the arrow climbs steeply, then the hand presses its head down to level: growth held, not stopped
            const bx = x - 440, by = y + 120;
            const tipX = x - 30, tipY = by - 380 * rise * (1 - press) - 60 * press;
            const cx = x - 260, cy = by - 40 - 120 * rise * (1 - press);
            const ang = Math.atan2(tipY - cy, tipX - cx) * 180 / Math.PI;
            const hy = tipY - 70 - 260 * (1 - m.lerp([ab + 2, ab + 10], [0, 1]));
            return (
              <g data-probe="skip" opacity={Math.min(1, rise * 2)}>
                <path d={`M ${bx} ${by} Q ${cx} ${cy} ${tipX} ${tipY}`} fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" />
                <path d={`M ${bx} ${by} Q ${cx} ${cy} ${tipX} ${tipY}`} fill="none" stroke="#ffffff" strokeWidth={22} strokeLinecap="round" />
                <g transform={`translate(${tipX} ${tipY}) rotate(${ang})`}>
                  <path d="M 40 0 L -20 -34 L -20 34 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                </g>
                <g opacity={m.lerp([ab + 2, ab + 6], [0, 1]) * (1 - m.lerp([st + 6, st + 14], [0, 1]))}>
                  <Hand x={tipX + 70} y={hy} s={1.2} />
                </g>
              </g>
            );
          }}</OnMap>
          <OnMap at={KER}>{(x, y) => (
            <g>
              {([[-40, 60, 0], [140, 0, 4]] as const).map(([dx, dy, d], i) => (
                <g key={i}>
                  <rect x={x + dx - 64} y={y + dy - 82} width={128} height={142} rx={18} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="14 10" opacity={m.lerp([aw, aw + 6], [0, 0.9])} />
                  <Alive x={x + dx} y={y + dy + 50} hit={aw + 4 + d} shadow={80}><Chair x={x + dx} y={y + dy} s={1.5 * shrink} k={i ? m.pop(st, 10) : 1} /></Alive>
                </g>
              ))}
              <Alive x={x + 60} y={y - 220} hit={gh + 8}><Ask x={x + 60} y={y - 220} k={m.pop(gh, 10)} r={70} /></Alive>
            </g>
          )}</OnMap>
        </MapView>
        <Sign x={300} y={430} text="दूसरी राय" color={SAND} fg="#ffffff" size={60} k={m.pop(du, 10)} hit={du + 6} pole={180} />
      </View>
    </Stage>
  );
};
export default ViewB;
