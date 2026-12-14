// "Past each shore's own strip, the surface is shared by all of them, but the seabed is split between neighbours."
// A narrow band in each country's colour lights along every coast on "strip"; the open water beyond fills one shared blue with ripples on "surface"; boats in all five flags sail across the open water on
// "shared"; the flag pins round the shore pulse on "all"; the surface peels back to show the seabed on "seabed"; the
// seabed cracks along the dividing lines on "split"; each slice takes its shore country's colour on "neighbours".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { CoastZone } from "../../flat/seazones";
import { BOX, COAST, COL, CaspianMap, FlagPin, LL, Lines, On, SEA, SHORES, Slices } from "./props";
import type { Shore } from "./props";

const Boat: React.FC<{ x: number; y: number; flag: Shore; t: number; k: number; dir: number }> = ({ x, y, flag, t, k, dir }) => (
  <g transform={`translate(${x} ${y + 4 * Math.sin(t / 6 + x)}) rotate(${4 * Math.sin(t / 8 + y)}) scale(${1.35 * Math.min(1.1, k)} ${1.35 * Math.min(1.1, k)})`}>
    {/* the wake trailing behind it */}
    <path d={`M${-dir * 50},20 q${-dir * 40},10 ${-dir * 110},4 M${-dir * 50},10 q${-dir * 30},-14 ${-dir * 90},-18`} fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.7 * Math.min(1, k)} />
    <path d="M-50,0 L50,0 L36,24 L-36,24 Z" fill="#fff6dc" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <line x1={0} y1={0} x2={0} y2={-60} stroke={INK} strokeWidth={5} />
    <rect x={-1} y={-62} width={50} height={34} fill={INK} />
    <FlagArt name={flag} x={2} y={-59} w={44} h={28} />
    <path d="M-60,30 q15,-8 30,0 t30,0 t30,0 t30,0" fill="none" stroke="#ffffff" strokeWidth={4} opacity={0.6} />
  </g>
);

const ROUTES: Record<Shore, [LL, LL]> = {
  Russia: [[48.2, 44.6], [51.5, 42.2]], Kazakhstan: [[52.0, 44.8], [49.6, 41.0]], Turkmenistan: [[52.9, 40.5], [50.0, 43.3]],
  Iran: [[51.0, 37.2], [51.9, 41.5]], Azerbaijan: [[49.8, 40.6], [52.4, 38.6]],
};

const Seabed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const st = m.at("strip", 4), su = m.at("surface", 14), sh = m.at("shared", 14), al = m.at("all", 28), sb = m.at("seabed", 44), sp = m.at("split", 56), ne = m.at("neighbours", 66);
  const peel = m.lerp([sb, sb + 16], [0, 1]);
  const sail = m.lerp([sh, m.end], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={m.lerp([sb - 4, sb + 14], [1.06, 1.22]) - m.lerp([ne - 2, ne + 16], [0, 0.12])} cx={540} cy={m.lerp([0, m.end], [740, 720])}>
        <CaspianMap w={p.tl.width} h={p.tl.height} tint={0.6}>
          {/* the seabed under it: sand, cracking into slices that take their shore's colour */}
          <CoastZone names={[...SHORES]} colors={{ Russia: "#c9a66b", Kazakhstan: "#c9a66b", Turkmenistan: "#c9a66b", Iran: "#c9a66b", Azerbaijan: "#c9a66b" }} width={520} area={BOX} opacity={peel * 0.9} />
          <Slices o={0.85 * m.lerp([ne, ne + 14], [0, 1])} gap={m.lerp([sp, sp + 12], [0, 0.6])} />
          {m.t >= sp ? <Lines t={m.t} at={[sp, sp + 2, sp + 4, sp + 6, sp + 8, sp + 10, sp + 12]} color="#3a2a1a" width={8} /> : null}
          {/* the shared surface on top, peeling away northward */}
          <g transform={`translate(0 ${-1300 * peel})`} opacity={1 - peel * 0.6}>
            <CoastZone names={[...SHORES]} colors={{ Russia: "#55b4e6", Kazakhstan: "#55b4e6", Turkmenistan: "#55b4e6", Iran: "#55b4e6", Azerbaijan: "#55b4e6" }} width={520} area={BOX} opacity={0.85} k={m.lerp([su - 2, su + 12], [0, 1])} hit={al} />
            <CoastZone names={[...SHORES]} colors={COL} width={30} area={BOX} opacity={0.9} k={m.lerp([st - 2, st + 12], [0, 1])} />
            {SHORES.map((s, i) => (
              <On key={s} at={ROUTES[s][0]} draw={(x0, y0) => (
                <On at={ROUTES[s][1]} draw={(x1, y1) => (m.t >= sh + i * 3 ? <Boat x={x0 + (x1 - x0) * sail} y={y0 + (y1 - y0) * sail} flag={s} t={m.t} k={m.pop(sh + i * 3)} dir={Math.sign(x1 - x0) || 1} /> : null)} />
              )} />
            ))}
          </g>
          {SHORES.map((s) => <On key={s} at={COAST[s]} draw={(x, y) => <FlagPin x={x} y={y} name={s} k={1} hit={al} s={0.9} />} />)}
        </CaspianMap>
      </View>
    </Stage>
  );
};
export default Seabed;
