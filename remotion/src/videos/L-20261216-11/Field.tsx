// "Britain is dotted with grass airfields and old wartime bases, many now home to flying clubs." Green English fields
// with hedgerows, a grass strip running through them, sheep grazing. A small plane taxis along the grass ("taxi"),
// an old curved wartime hangar rises at the edge of the field ("hangar"), the old control tower beside it lights its
// windows ("tower"), the plane takes off over the hedges ("takeoff") and club members wave from the clubhouse under
// a flapping flag ("wave").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { Plane, Hangar, Windsock, Bush, Cloud, StripSide, acts } from "./props";

const Sheep: React.FC<{ x: number; y: number; t: number; seed: number }> = ({ x, y, t, seed }) => (
  <g transform={`translate(${x} ${y + Math.abs(Math.sin(t / 20 + seed)) * -3})`}>
    {[-18, 14].map((lx) => <rect key={lx} x={lx} y={-12} width={7} height={16} fill={INK} />)}
    <ellipse cx={0} cy={-26} rx={34} ry={22} fill="#f8f6f0" stroke={INK} strokeWidth={4} />
    <ellipse cx={34} cy={-30} rx={12} ry={10} fill={INK} />
  </g>
);

const Field: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const when = acts(p, m.at);
  const tx = when("taxi", 0), hg = when("hangar", 0), tw = when("tower", 0), to = when("takeoff", 100000), wv = when("wave", 100000);
  const taxi = m.lerp([tx, to], [0, 1]);
  const lift = m.lerp([to, to + 50], [0, 1]);
  const px = 420 + 500 * taxi + 900 * lift, py = 772 - 420 * lift * lift;
  const lit = m.t > tw;
  const flag = Math.sin(m.t / 5) * 8;
  const zoom = 1.0 + m.lerp([hg, hg + 20], [0, 0.08]) + m.lerp([wv, wv + 16], [0, 0.14]);
  const cx = 960 + m.lerp([hg, hg + 20], [0, 160]) + m.lerp([wv, wv + 16], [0, 380]);
  return (
    <Stage p={p} bg="#cfe7f2">
      <View zoom={zoom + m.wave(120, 0.008)} cx={cx + m.wave(90, 10)} cy={600 + m.lerp([wv, wv + 16], [0, 60])}>
        <rect x={-500} y={-300} width={3200} height={900} fill="#d9eef7" />
        {[0, 1, 2, 3].map((i) => <Cloud key={i} x={-300 + i * 650} y={170 + (i % 2) * 60} s={1.0} t={m.t} speed={0.35} />)}
        {/* patchwork fields and hedgerows to the horizon */}
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${-500 + i * 420} 600 L ${-80 + i * 420} 590 L ${-60 + i * 420} 650 L ${-480 + i * 420} 660 Z`} fill={["#8fc95a", "#a9d46a", "#7fb84a", "#b9d97a"][i % 4]} stroke="#4f7a2a" strokeWidth={6} />)}
        <rect x={-500} y={650} width={3200} height={600} fill="#86c254" />
        {Array.from({ length: 10 }, (_, i) => <Bush key={i} x={-400 + i * 300} y={660} h={110} t={m.t} seed={i} color="#3f8a3a" />)}
        <StripSide x0={300} x1={1500} y={770} d={54} kind="grass" />
        {/* the wartime hangar and the old tower */}
        <Alive x={1700} y={760} k={m.pop(hg - 6)} hit={hg} ring="#ffffff" ringR={120}><Hangar x={1560} y={760} w={320} h={240} curved color="#8a9a8a" open={0.3} /></Alive>
        <Alive x={1990} y={760} hit={tw}>
          <rect x={1920} y={560} width={150} height={200} fill="#e8e2d0" stroke={INK} strokeWidth={6} />
          <rect x={1900} y={540} width={190} height={30} fill="#d8d2c0" stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((i) => <rect key={i} x={1935 + i * 44} y={590} width={32} height={40} fill={lit ? "#ffe9a0" : "#5a6a7a"} stroke={INK} strokeWidth={3} />)}
        </Alive>
        {/* the clubhouse with its flag and members */}
        <rect x={2160} y={640} width={260} height={120} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
        <path d="M 2140 645 L 2290 590 L 2440 645 Z" fill="#c9463d" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <line x1={2470} y1={760} x2={2470} y2={520} stroke={INK} strokeWidth={6} />
        <path d={`M 2470 525 L ${2560} ${535 + flag} L 2470 ${565}`} fill="#2a6fdb" stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((i) => <Char key={i} x={2200 + i * 80} y={790} s={52} top={["#d8323c", "#2f9a48", "#f2b544"][i]} face={m.t > wv ? "grin" : "neutral"} armR={m.t > wv ? [160 + m.wave(7 + i, 25), 20] : [10, 10]} />)}
        <Windsock x={1520} y={770} t={m.t} gust={0.5} s={0.8} />
        {[0, 1, 2, 3].map((i) => <Sheep key={i} x={200 + i * 120} y={900 + (i % 2) * 20} t={m.t} seed={i} />)}
        <Plane x={px} y={py} s={1.05} pitch={16 * Math.min(1, lift * 3)} prop={m.t * 1.4} body="#f4f1ea" stripe="#2a6fdb" bump={m.t < to ? Math.sin(m.t / 3) * 1.5 : 0} />
      </View>
    </Stage>
  );
};
export default Field;
