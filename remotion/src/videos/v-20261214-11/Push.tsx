// "So why so long? Each country pushed for the split that gave it more."
// Calendar pages tear off on the shore from "why", faster on "long"; arrows in each country's colour appear at the
// dividing lines on "country"; they push on "pushed" and the lines wobble across the water; one snaps to a new place
// and back on "split"; every slice bulges toward the middle on "more".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, FlowArrow, INK, Stage, View, motion } from "../../flat/kit";
import { COAST, COL, CaspianMap, Lines, On, SEA, SHORES, Slices } from "./props";

const Calendar: React.FC<{ x: number; y: number; torn: number; k: number }> = ({ x, y, torn, k }) => (
  <Alive x={x} y={y + 110} k={k} idle={0.4} seed="cal" shadow={200}>
    <rect x={x - 100} y={y - 100} width={200} height={210} rx={14} fill="#fff6dc" stroke={INK} strokeWidth={7} />
    <rect x={x - 100} y={y - 100} width={200} height={54} rx={12} fill="#d8473a" stroke={INK} strokeWidth={7} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={x - 70} x2={x + 70} y1={y - 10 + i * 30} y2={y - 10 + i * 30} stroke="#c9b48a" strokeWidth={8} />)}
    {/* the page tearing off: flies up-right and turns */}
    {torn % 1 > 0.02 ? (
      <g transform={`translate(${x + 260 * (torn % 1)} ${y - 200 * (torn % 1)}) rotate(${50 * (torn % 1)})`} opacity={1 - (torn % 1)}>
        <rect x={-100} y={-46} width={200} height={156} rx={10} fill="#fffaf0" stroke={INK} strokeWidth={6} />
      </g>
    ) : null}
  </Alive>
);

const Push: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("why", 2), lo = m.at("long", 10), co = m.at("country", 22), pu = m.at("pushed", 32), sp = m.at("split", 44), mo = m.at("more", 56);
  // pages tear: one every 12 frames from "why", every 5 from "long"
  const torn = m.t < wh ? 0 : m.t < lo ? (m.t - wh) / 12 : (lo - wh) / 12 + (m.t - lo) / 5;
  const wob = m.t >= pu ? Math.sin((m.t - pu) / 3.5) * 0.75 * Math.max(0, 1 - (m.t - pu) / 60) : 0;
  const snap = m.pulse(sp + 6, 10) * 1.0;
    return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={m.lerp([pu - 4, pu + 14], [1.08, 1.24]) - m.lerp([mo - 2, mo + 16], [0, 0.12])} cx={540} cy={m.lerp([pu - 4, pu + 14], [740, 700])}>
        <CaspianMap w={p.tl.width} h={p.tl.height} tint={0.6}>
          {/* on "more" each country's slice swells toward the middle in turn, then settles back */}
          {SHORES.map((s, i) => <Slices key={s} only={[s]} o={0.5 + 0.35 * m.pulse(mo + i * 3 + 5, 12)} hit={mo + i * 3} />)}
          <Lines t={m.t} k={1} shift={wob + snap} />
          {SHORES.map((s, i) => (
            <On key={s} at={COAST[s]} draw={(x, y) => (
              <On at={[50.6, 41.6]} draw={(cx, cy) => (
                <FlowArrow from={[x, y]} to={[x + (cx - x) * 0.55, y + (cy - y) * 0.55]} k={m.pop(co + i * 2)} hit={m.t >= mo ? mo + i * 3 : pu + i * 2} color={COL[s]} />
              )} />
            )} />
          ))}
        </CaspianMap>
      </View>
      <g transform="translate(250 400) scale(1.35) translate(-250 -400)"><Calendar x={250} y={400} torn={torn} k={m.pop(wh - 2)} /></g>
    </Stage>
  );
};
export default Push;
