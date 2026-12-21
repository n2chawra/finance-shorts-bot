// Shared pieces for v-20261221-13 ("Norway's coast ruins its shape score. Who's worse?"; device: cut out). Each
// country is found on a vintage map (traced round in a bright line, filled with its flag), then its outline is lifted
// off as a paper cut-out with its equal-area circle drawn round it (CircleFit: the land outside the circle glows) and
// its roundness score (rolling up with countText as the circle closes round the land it counts), computed in Python from the same Natural Earth outline (params.fig), stamped on a tag.
import React from "react";
import { useCurrentFrame } from "remotion";
import { countText, motion } from "../../flat/kit";
import { WorldMap, type Fill } from "../../flat/map";
import { CircleFit } from "../../flat/shapes";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };
export type M = ReturnType<typeof motion>;
export const SEA = "#5f9fae";
/** The hook's Norway cut-out (centre and longer side), shared with the loop so the last frame runs into the first. */
export const HX = 540, HY = 920, HS = 900;

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * (3 - 2 * q0);
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q], scale: a.scale * Math.pow(b.scale / a.scale, q) };
};

/** Bold rolling swell marks, so open sea reads as drawn water. */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.32 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 26; r++) for (let c = 0; c < 12; c++) {
    const x = c * 100 + (r % 2) * 50 + ((t * 0.5) % 100) - 70, y = r * 80 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 4;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 26},${y} q13,-13 26,0 t26,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={11} strokeLinecap="round" opacity={Math.min(0.8, o * 2.2)}>{marks}</g>;
};

export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; children?: React.ReactNode; marks?: number }> = ({ f, colors = {}, children, marks = 0.32 }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.4} sea={SEA}
    detail={f.scale > 1400 ? "50m" : "110m"} colors={colors}>
    <SeaMarks o={marks} />
    {children}
  </WorldMap>
);

/** A scored cut-out: the outline with its equal-area circle drawing round on `circleAt` and its score on `scoreAt`.
 * It rises in eased (fading up from a little below, 0.82 → 1 with a small settle), never a jump, and its score counts
 * up over a third of a second so the full figure is on the tag before it is spoken. */
export const Scored: React.FC<{ m: M; name: string; flag: string; fill: string; x: number; y: number; size: number; inAt: number; circleAt: number; scoreAt: number; text: string; hit?: number; out?: number; label?: string; bold?: number }> = ({
  m, name, flag, fill, x, y, size, inAt, circleAt, scoreAt, text, hit, out, label, bold = 1,
}) => {
  if (m.t < inAt) return null;
  const s = m.pop(inAt, 14, 120);
  const fade = m.lerp([inAt, inAt + 12], [0, 1]);
  const dy = (1 - Math.min(1, s)) * 70 + m.wave(64, 5);
  return (
    <g opacity={fade} transform={`translate(${x} ${y + dy}) scale(${0.82 + 0.18 * s}) translate(${-x} ${-y})`}>
      <CircleFit name={name} x={x} y={y} size={size} k={m.lerp([circleAt, circleAt + 18], [0, 1])} text={countText(text, m.lerp([scoreAt, scoreAt + 10], [0, 1]))} textK={m.pop(scoreAt)} fill={fill} flag={flag} hit={hit} out={out} label={label} islands={0.3} bold={bold} />
    </g>
  );
};

export default Scored;
