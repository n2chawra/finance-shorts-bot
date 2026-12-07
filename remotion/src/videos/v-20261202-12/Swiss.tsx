// "Switzerland cracks mainly into German, French and Italian pieces, right through the Alps." Switzerland traces round
// with its red cross; cracks run across it; the north and east fill yellow (GERMAN), the west blue (FRENCH), the south
// green (ITALIAN), each piece easing apart; snowy peaks pop up along the cracks. Simplified language areas.
import React, { useId } from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { country, useAt, useMap } from "../../flat/map";
import { Map, On, Word, blend, type LL } from "./props";

const F = { center: [8.2, 45.3] as LL, scale: 13000 };
const PIECES: { pts: LL[]; color: string; dx: number; dy: number }[] = [
  { pts: [[5.8, 48.2], [11.0, 48.2], [11.0, 46.2], [9.4, 46.5], [8.4, 46.6], [7.6, 46.35], [7.2, 46.8], [7.1, 47.25], [6.9, 47.6], [5.8, 47.6]], color: "#f2c230", dx: 14, dy: -18 },
  { pts: [[5.8, 47.6], [6.9, 47.6], [7.1, 47.25], [7.2, 46.8], [7.6, 46.35], [7.9, 45.8], [5.8, 45.8]], color: "#3f78c9", dx: -20, dy: 6 },
  { pts: [[7.9, 45.8], [7.6, 46.35], [8.4, 46.6], [9.4, 46.5], [11.0, 46.2], [11.0, 45.5], [7.9, 45.5]], color: "#3aa35b", dx: 10, dy: 22 },
];
const PEAKS: LL[] = [[7.4, 46.5], [8.0, 46.45], [8.6, 46.55], [9.2, 46.45], [9.8, 46.6]];

const Pieces: React.FC<{ k: number[]; apart: number; crack: number }> = ({ k, apart, crack }) => {
  const { path } = useMap();
  const at = useAt();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = country("Switzerland", "50m");
  const d = c ? path(c) : null;
  if (!d) return null;
  return (
    <g>
      <defs><clipPath id={`sw${uid}`}><path d={d} /></clipPath></defs>
      {PIECES.map((pc, i) => {
        const xy = pc.pts.map((q) => at(q)).filter((q): q is [number, number] => !!q);
        const poly = xy.map((q, j) => `${j ? "L" : "M"}${q[0]},${q[1]}`).join(" ") + " Z";
        return (
          <g key={i} transform={`translate(${pc.dx * apart} ${pc.dy * apart})`}>
            <g clipPath={`url(#sw${uid})`}><path d={poly} fill={blend("#e8d4a2", pc.color, k[i] ?? 0)} stroke={INK} strokeWidth={crack > 0 ? 6 : 0} /></g>
          </g>
        );
      })}
      <path d={d} fill="none" stroke={INK} strokeWidth={5} opacity={1 - apart} />
    </g>
  );
};

const Swiss: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sw = m.at("switzerland", 0), cr = m.at("cracks", 16), ge = m.at("german", 34), fr = m.at("french", 46), it = m.at("italian", 58), al = m.at("alps", 80);
  const cracked = m.t >= cr;
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={F} colors={{ Switzerland: { fill: "#d52b1e", k: cracked ? 0 : 0.5, trace: m.lerp([sw, sw + 20], [0, 1]), flag: cracked ? undefined : "Switzerland" } }}>
          {cracked ? <Pieces k={[m.lerp([ge, ge + 10], [0, 1]), m.lerp([fr, fr + 10], [0, 1]), m.lerp([it, it + 10], [0, 1])]} apart={m.lerp([it + 6, it + 20], [0, 1])} crack={m.lerp([cr, cr + 8], [0, 1])} /> : null}
          {PEAKS.map((pk, i) => <On key={i} at={pk} draw={(x, y) => {
            const q = m.pop(al + i * 2, 12);
            return q > 0 ? <g transform={`translate(${x} ${y}) scale(1 ${Math.min(1.1, q)})`}><path d="M-50,0 L0,-70 L50,0 Z" fill="#8d7a68" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M-20,-42 L0,-70 L20,-42 L8,-36 L0,-46 L-8,-36 Z" fill="#ffffff" stroke={INK} strokeWidth={3} /></g> : null;
          }} />)}
        </Map>
      </View>
      <Word x={650} y={380} text="GERMAN" k={m.lerp([ge, ge + 10], [0, 1])} color="#c89a10" size={84} />
      <Word x={240} y={560} text="FRENCH" k={m.lerp([fr, fr + 10], [0, 1])} color="#3f78c9" size={84} />
      <Word x={700} y={700} text="ITALIAN" k={m.lerp([it, it + 10], [0, 1])} color="#3aa35b" size={84} />
    </Stage>
  );
};
export default Swiss;
