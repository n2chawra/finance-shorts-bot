// Build: "Africa's: the Seychelles, {fact5}. Antarctica has no country. So who's left?" The western Indian Ocean: Africa
// tints, the camera dives onto the Seychelles, which trace and paint in their flag as the area counts up; then a whip
// down to Antarctica, white and empty, a NO COUNTRY stamp slams onto the ice, and on "left" the "?" sign drops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, motion } from "../../flat/kit";
import { Ring, Sign, Stamp } from "../../flat/life";
import { MapWhip } from "../../flat/whip";
import { Lens, Map, On, SEA, Shelf, Spot } from "./props";

const SHELF = ["Vatican", "Nauru", "St. Kitts and Nevis", "Maldives"];

const Seychelles: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const an = m.at("antarctica", 60), no = m.at("no", 70), le = m.at("left", 100);
  const ice = an - 3, ag = m.at("again", 40);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      {m.t < ice ? (
        <Spot p={p} c={{
          from: { center: [44, -5], scale: 1500 }, to: { center: [55.476, -4.64], scale: 95000 }, zoomAt: "seychelles", zoomDur: 34, early: true,
          name: "Seychelles", flag: "Seychelles", fill: "#003f87", nameAt: "seychelles", contAt: "africa", cont: ["Kenya", "Tanzania", "Somalia", "Mozambique", "Madagascar", "Ethiopia"], contFill: "#c9744a",
          mid: [55.476, -4.66], label: "SEYCHELLES", signX: 760, signY: 640, chipAt: "chip", shelf: SHELF,
          extra: () => <g><On at={[55.476, -4.66]} draw={(x, y) => <Ring x={x} y={y} r={300} k={m.lerp([ag, ag + 14], [0, 1])} hit={ag + 8} color="#ffffff" width={9} seed="sy" />} />
            <Lens flag="Seychelles" at={[55.44, -4.62]} x={250} y={1250} r={120} k={m.pop(m.at("seychelles", 30) + 16)} t={m.t} seed={3} hit={ag + 4} /></g>,
        }} />
      ) : (
        <MapWhip at={ice} dur={12} dir={-1}>
          <g transform={`translate(540 900) scale(${1.02 + 0.04 * m.lerp([ice, m.end], [0, 1])}) translate(-540 -900)`}>
            <Map f={{ center: [0, -90], scale: 1000 }} kind="polar" colors={{ Antarctica: { fill: "#f4f8fb", k: 1, trace: m.lerp([an, an + 22], [0, 1]), traceColor: "#7fc8ff" } }} marks={0.25} />
          </g>
          <Stamp x={540} y={760} text="NO COUNTRY" size={84} k={m.pop(no)} hit={no + 10} rot={-7} />
          <Sign x={540} y={1160} text="?" size={150} w={190} h={190} pole={120} k={m.pop(le - 2)} hit={le + 6} seed="q2" color="#ffe46b" />
          <Shelf names={[...SHELF, "Seychelles"]} at={[-100, -100, -100, -100, Math.min(ice, m.at("chip", ice))]} t={m.t} />
        </MapWhip>
      )}
      <Flash k={0.8 * m.pulse(ice, 6)} />
    </Stage>
  );
};
export default Seychelles;
