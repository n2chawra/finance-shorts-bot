// The world map with the landlocked countries lit, shared by Count and Single. `lit` 0 → 1 lights them in turn,
// `pulse` lifts them all, `arrows` 0 → 1 draws an arrow from three of them across one border, `splash` waves at the sea.
import React from "react";
import { MapRoute, WorldMap, type Fill } from "../../flat/map";
import { On, Waves, type LL } from "./props";

export const LANDLOCKED = ["Afghanistan", "Andorra", "Armenia", "Austria", "Azerbaijan", "Belarus", "Bhutan", "Bolivia", "Botswana", "Burkina Faso", "Burundi",
  "Central African Rep.", "Chad", "Czechia", "eSwatini", "Ethiopia", "Hungary", "Kazakhstan", "Kyrgyzstan", "Laos", "Lesotho", "Liechtenstein",
  "Luxembourg", "Malawi", "Mali", "Moldova", "Mongolia", "Nepal", "Niger", "Macedonia", "Paraguay", "Rwanda", "San Marino", "Serbia", "Slovakia",
  "S. Sudan", "Switzerland", "Tajikistan", "Turkmenistan", "Uganda", "Uzbekistan", "Vatican", "Zambia", "Zimbabwe"];
export const ARROWS: { from: LL; to: LL; name: string }[] = [
  { name: "Bolivia", from: [-64.5, -17.0], to: [-70.4, -18.5] },
  { name: "Chad", from: [18.5, 14.5], to: [9.7, 4.0] },
  { name: "Mongolia", from: [104.0, 46.5], to: [117.7, 39.0] },
];

export const World: React.FC<{ t: number; center: LL; scale: number; lit: number; pulse: number; hi?: number; arrows?: number[]; splash?: number[] }> = ({ t, center, scale, lit, pulse, hi = 0, arrows = [0, 0, 0], splash = [0, 0, 0] }) => {
  const colors: Record<string, Fill> = {};
  LANDLOCKED.forEach((n, i) => {
    const a = ARROWS.some((x) => x.name === n);
    colors[n] = { fill: a && hi > 0 ? "#e0552e" : "#d0714a", k: Math.min(1, Math.max(0, lit * LANDLOCKED.length - i)), lift: 0.3 * pulse + (a ? 0.4 * hi : 0) };
  });
  return (
    <WorldMap w={1080} h={1920} center={center} scale={scale} kind="world" look="vintage" political={0.3} colors={colors}>
      {ARROWS.map((a, i) => (
        <g key={a.name}>
          <MapRoute via={[a.from, a.to]} k={arrows[i] ?? 0} color="#ffe08a" width={9} />
          <On at={a.to} draw={(x, y) => <Waves x={x} y={y} t={t} n={2} gap={40} k={splash[i] ?? 0} />} />
        </g>
      ))}
    </WorldMap>
  );
};
export default World;
