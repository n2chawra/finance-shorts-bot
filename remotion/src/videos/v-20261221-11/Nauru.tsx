// Build: "Oceania's: Nauru, {fact2}." A whip across to the Pacific islands (PNG, the Solomons, Vanuatu in frame, never
// open sea): they tint on "Oceania's" while Nauru's beacon already ripples where the eye should go; on "Nauru" the
// camera dives onto the one round coral island, its reef draws round it with surf breaking, it traces round and paints
// in its flag as its area counts up, and the Vatican's chip already sits on the shelf.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage } from "../../flat/kit";
import { MapWhip } from "../../flat/whip";
import { Ring } from "../../flat/life";
import { On, SEA, Spot, type Frame, type M } from "./props";

/** Nauru's fringing reef: a pale turquoise band round the island with surf rolling along its outer edge. */
const Reef: React.FC<{ m: M; f: Frame }> = ({ m, f }) => (
  <On at={[166.932, -0.519]} draw={(x, y) => {
    const ppd = (f.scale * Math.PI) / 180, k = Math.max(0, Math.min(1, (ppd - 1800) / 4000));
    if (k <= 0) return null;
    const rx = 0.032 * ppd, ry = 0.039 * ppd, d = m.lerp([m.at("nauru", 14) + 10, m.at("nauru", 14) + 34], [0, 1]);
    return (
      <g opacity={k}>
        <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke="#8fd9cf" strokeWidth={0.012 * ppd} opacity={0.85} pathLength={1} strokeDasharray={`${d} 1`} />
        <ellipse cx={x} cy={y} rx={rx + 0.006 * ppd} ry={ry + 0.006 * ppd} fill="none" stroke="#ffffff" strokeWidth={10} strokeDasharray="38 26" strokeDashoffset={-m.t * 2.5} opacity={0.8 * d} strokeLinecap="round" />
        <ellipse cx={x} cy={y} rx={rx + 0.011 * ppd} ry={ry + 0.011 * ppd} fill="none" stroke="#ffffff" strokeWidth={6} strokeDasharray="20 44" strokeDashoffset={m.t * 1.6} opacity={0.5 * d} strokeLinecap="round" />
      </g>
    );
  }} />
);

const Nauru: React.FC<SceneProps> = (p) => (
  <Stage p={p} bg={SEA} vignette={0.3}>
    <MapWhip at={0} dur={12}>
      <Spot p={p} c={{
        from: { center: [161.5, -6.5], scale: 2300 }, to: { center: [166.932, -0.519], scale: 330000 }, zoomAt: "nauru", zoomDur: 34, early: true,
        name: "Nauru", flag: "Nauru", fill: "#002b7f", nameAt: "nauru", contAt: "oceania", cont: ["Australia", "Papua New Guinea", "Solomon Is.", "Vanuatu", "New Zealand"], contFill: "#a57ac9",
        mid: [166.932, -0.519], label: "NAURU", signX: 760, signY: 640, chipAt: "chip", shelf: ["Vatican"],
        under: (m, f) => <Reef m={m} f={f} />,
        extra: (m) => <On at={[166.932, -0.519]} draw={(x, y) => <Ring x={x} y={y} r={330} k={m.lerp([m.at("island", 40), m.at("island", 40) + 14], [0, 1])} hit={m.at("island", 40) + 4} color="#ffffff" width={9} seed="nr" />} />,
      }} />
    </MapWhip>
  </Stage>
);
export default Nauru;
