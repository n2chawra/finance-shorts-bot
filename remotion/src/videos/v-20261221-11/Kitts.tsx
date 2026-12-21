// Build: "North America's: Saint Kitts and Nevis, {fact3}." The Caribbean: the United States, Canada and Mexico tint
// on "North", the camera dives onto two islands, Saint Kitts and Nevis traces round and paints in its flag, a ferry
// crosses the strait between them on "Nevis", and the area counts up on a sign; two chips on the shelf.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Ring } from "../../flat/life";
import { On, SEA, Spot, type M } from "./props";

/** A volcanic peak on its island (Mount Liamuiga on St Kitts, Nevis Peak with its famous cap of cloud): a cone with a
 * crater that rises on its word and a cloud that drifts and breathes over it. */
const Peak: React.FC<{ m: M; at: [number, number]; k: number; s: number; cloud: number; seed: number }> = ({ m, at, k, s, cloud, seed }) => (
  <On at={at} draw={(x, y) => {
    if (k <= 0) return null;
    const ss = s * Math.min(1.1, k), dx = Math.sin((m.t + seed * 40) / 26) * 10;
    return (
      <g transform={`translate(${x} ${y}) scale(${ss})`}>
        <ellipse cx={4} cy={6} rx={62} ry={12} fill={INK} opacity={0.25} />
        <path d="M-60,4 L-14,-62 Q0,-70 14,-62 L60,4 Z" fill="#6b8f4e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-14,-62 Q0,-70 14,-62 L24,-46 Q0,-36 -24,-46 Z" fill="#8a6a45" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M-10,-58 Q0,-62 10,-58" fill="none" stroke={INK} strokeWidth={4} />
        <path d="M-40,-14 L-22,-40 M20,-30 L36,-10" stroke="#4d6e38" strokeWidth={6} strokeLinecap="round" />
        {cloud > 0 ? (
          <g transform={`translate(${dx} ${-78 - 4 * Math.sin(m.t / 18)})`} opacity={0.95 * cloud}>
            <ellipse cx={-26} cy={0} rx={34} ry={20} fill="#ffffff" stroke={INK} strokeWidth={4} />
            <ellipse cx={18} cy={-6} rx={40} ry={26} fill="#ffffff" stroke={INK} strokeWidth={4} />
            <ellipse cx={-4} cy={6} rx={46} ry={16} fill="#ffffff" />
          </g>
        ) : null}
      </g>
    );
  }} />
);

const Kitts: React.FC<SceneProps> = (p) => (
  <Stage p={p} bg={SEA} vignette={0.3}>
    <Spot p={p} c={{
      from: { center: [-64.2, 17.6], scale: 7200 }, to: { center: [-62.69, 17.25], scale: 122000 }, zoomAt: "kitts", zoomDur: 32, early: true,
      name: "St. Kitts and Nevis", flag: "St. Kitts and Nevis", fill: "#009e49", nameAt: "kitts", contAt: "north", cont: ["United States of America", "Canada", "Mexico", "Cuba"], contFill: "#6c8fc7",
      mid: [-62.75, 17.3], label: "ST KITTS", labelAt: [-62.77, 17.33], signX: 330, signY: 640, shelf: ["Vatican", "Nauru"],
      extra: (m) => {
        const nv = m.at("nevis", 40), rg = m.at("ring", 100), f2 = m.at("ferry2", 110);
        const kt = m.at("kitts", 20);
        return (
          <g>
            <Peak m={m} at={[-62.80, 17.36]} k={m.pop(kt + 14)} s={1.25} cloud={0} seed={1} />
            <Peak m={m} at={[-62.585, 17.15]} k={m.pop(nv + 2)} s={1.1} cloud={m.lerp([nv + 8, nv + 20], [0, 1])} seed={2} />
            <On at={[-62.68, 17.24]} draw={(x, y) => <Ring x={x} y={y} r={430} k={m.lerp([rg, rg + 14], [0, 1])} hit={rg + 10} color="#ffffff" width={9} seed="kn" />} />
            <MapRoute via={[[-62.6, 17.18], [-62.645, 17.235]]} k={m.lerp([f2, f2 + 24], [0, 1])} color="#ffe46b" width={8} dash
              mover={(x, y, a) => <g transform={`translate(${x} ${y}) rotate(${a})`}><g transform="scale(1.6)"><path d="M-30,-10 L22,-10 L34,0 L22,10 L-30,10 Z" fill="#ffffff" stroke={INK} strokeWidth={4} /><rect x={-14} y={-6} width={18} height={12} fill="#2f6fb5" stroke={INK} strokeWidth={2.5} /></g></g>} />
            <MapLabel at={[-62.59, 17.15]} text="NEVIS" size={56} k={m.pop(nv)} hit={nv + 6} dy={90} />
            <MapRoute via={[[-62.66, 17.25], [-62.62, 17.19]]} k={m.lerp([nv, nv + 26], [0, 1])} color="#ffffff" width={10} dash
              mover={(x, y, a) => <g transform={`translate(${x} ${y}) rotate(${a})`}><g transform="scale(1.6)"><path d="M-34,-12 L26,-12 L40,0 L26,12 L-34,12 Z" fill="#f4e9cf" stroke={INK} strokeWidth={4} /><rect x={-16} y={-8} width={22} height={16} fill="#e8453c" stroke={INK} strokeWidth={2.5} /><path d="M-40,-6 q-14,6 -28,0 M-40,6 q-14,-6 -28,0" fill="none" stroke="#ffffff" strokeWidth={4} strokeLinecap="round" /></g></g>} />
          </g>
        );
      },
    }} />
  </Stage>
);
export default Kitts;
