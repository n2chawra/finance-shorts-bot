// Turn: "Darkest of all? Monaco and Singapore, whole countries that are one city." From Britain the camera glides down
// to the Riviera as the map's borders flash and a ring draws round one dark speck on the coast; on "Monaco" a
// magnifying glass opens over it (its name and flag on the glass's plaque, a leader down to the speck): inside, a
// coast packed with people under a skyline; on "Singapore" a whip east lands on the tip of Malaysia and the same glass
// opens on Singapore; on "whole" its people squeeze in tighter, row on row; on "city" the towers rise until they fill
// the glass edge to edge.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Ring, STROKE, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { MapWhip } from "../../flat/whip";
import { DMap, MC, On, SEA, Towers, camMix, dataOf, type Cam, type LL } from "./props";

const SG: LL = [103.82, 1.35];
const UKC: Cam = { center: [0.5, 52.5], scale: 1700 };
const RIV: Cam = { center: [8.0, 45.6], scale: 2400 };
const SGC: Cam = { center: [104.0, 3.2], scale: 2400 };
const L = { x: 540, y: 560, r: 235 };

/** A glass over a city-country: a skyline over a crowded waterfront, people jostling along it. */
const CityLens: React.FC<{ tip: [number, number]; k: number; name: string; city: number; pack: number; t: number; hit?: number }> = ({ tip, k, name, city, pack, t }) => {
  if (k <= 0) return null;
  const R = L.r * Math.min(1.04, k);
  const rows = 1 + Math.round(pack * 3);
  const id = `cl${name}`;
  return (
    <g>
      <line x1={tip[0]} y1={tip[1]} x2={L.x} y2={L.y + R} stroke={INK} strokeWidth={12} strokeLinecap="round" opacity={Math.min(1, k)} />
      <line x1={tip[0]} y1={tip[1]} x2={L.x} y2={L.y + R} stroke="#ffd84a" strokeWidth={5} strokeLinecap="round" opacity={Math.min(1, k)} />
      <circle cx={tip[0]} cy={tip[1]} r={13} fill="#ffd84a" stroke={INK} strokeWidth={4} />
      <defs>
        <clipPath id={id}><circle cx={L.x} cy={L.y} r={R} /></clipPath>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6a85b" /><stop offset="1" stopColor="#fde2b0" /></linearGradient>
      </defs>
      <circle cx={L.x + 10} cy={L.y + 14} r={R} fill={INK} opacity={0.35} />
      <g clipPath={`url(#${id})`}>
        <rect x={L.x - R} y={L.y - R} width={R * 2} height={R * 2} fill={`url(#${id}s)`} />
        <Towers x={L.x} y={L.y + R * 0.42} w={R * 2.1} k={0.35 + 0.65 * city} n={8} seed={name.length} />
        <rect x={L.x - R} y={L.y + R * 0.42} width={R * 2} height={R * 0.22} fill="#d9c9a3" stroke={INK} strokeWidth={4} />
        <rect x={L.x - R} y={L.y + R * 0.64} width={R * 2} height={R} fill="#2f6f95" />
        {Array.from({ length: 4 }, (_, i) => (
          <path key={i} d={`M ${L.x - R} ${L.y + R * (0.72 + i * 0.08)} q ${R * 0.25} ${-10} ${R * 0.5} 0 t ${R * 0.5} 0 t ${R * 0.5} 0 t ${R * 0.5} 0`} fill="none" stroke="#ffffff" strokeWidth={3} opacity={0.35} transform={`translate(${((t * (1.2 + i * 0.3)) % (R * 0.5)) - R * 0.25} 0)`} />
        ))}
        {Array.from({ length: rows * 18 }, (_, i) => {
          const row = Math.floor(i / 18), col = i % 18;
          const hx = L.x - R * 0.95 + (col + (row % 2) * 0.5) * (R * 1.9 / 18);
          const hy = L.y + R * 0.56 - row * 15 - Math.abs(Math.sin((t + i * 7) / 6)) * 5;
          return <circle key={i} cx={hx} cy={hy} r={11} fill={["#fff6c8", "#ffd84a", "#f39a5b", "#e8e0d0"][i % 4]} stroke={INK} strokeWidth={3} />;
        })}
      </g>
      <circle cx={L.x} cy={L.y} r={R} fill="none" stroke={INK} strokeWidth={22} />
      <circle cx={L.x} cy={L.y} r={R * 0.96} fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.6} />
      <g opacity={Math.min(1, k)} transform={`translate(${L.x} ${L.y - R - 56})`}>
        <rect x={-240} y={-46} width={480} height={92} rx={18} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
        <FlagArt name={name === "MONACO" ? "Monaco" : "Singapore"} x={-216} y={-24} w={72} h={48} wave={false} />
        <rect x={-216} y={-24} width={72} height={48} fill="none" stroke={INK} strokeWidth={3} />
        <text x={36} y={4} fontFamily="Poppins" fontWeight={900} fontSize={56} textAnchor="middle" dominantBaseline="central" fill={INK}>{name}</text>
      </g>
    </g>
  );
};

const Tiny: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const da = m.at("darkest", 9), mo = m.at("monaco", 40), si = m.at("singapore", 58), wh = m.at("whole", 78), ci = m.at("city", 113);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <MapWhip at={si} dur={14} dir={1} cut>
        {(k) => {
          const sg = k >= 0.5;
          const cam = sg ? SGC : camMix(UKC, RIV, m.lerp([0, da + 22], [0, 1]));
          return (
            <View zoom={1.03 + m.wave(80, 0.006)}>
              <DMap w={p.tl.width} h={p.tl.height} cam={cam} data={d} hit={da}>
                {!sg ? <On at={MC} draw={(x, y) => <Ring x={x} y={y} r={46} k={m.lerp([da + 10, da + 24], [0, 1])} hit={mo} seed="mc" />} /> : null}
                {!sg ? <On at={MC} draw={(x, y) => <CityLens tip={[x, y]} k={m.pop(mo, 12, 170)} name="MONACO" city={m.lerp([mo, mo + 20], [0.2, 0.45])} pack={m.lerp([mo + 4, mo + 16], [0.3, 0.7])} t={m.t} />} /> : null}
                {sg ? <On at={SG} draw={(x, y) => <Ring x={x} y={y} r={46} k={m.lerp([si + 6, si + 18], [0, 1])} seed="sg" />} /> : null}
                {sg ? <On at={SG} draw={(x, y) => <CityLens tip={[x, y]} k={m.pop(si + 8, 12, 170)} name="SINGAPORE" city={m.lerp([ci, ci + 18], [0.25, 1])} pack={m.lerp([si + 10, si + 22], [0.3, 0.6]) + 0.4 * m.lerp([wh, wh + 12], [0, 1])} t={m.t} />} /> : null}
              </DMap>
            </View>
          );
        }}
      </MapWhip>
    </Stage>
  );
};
export default Tiny;
