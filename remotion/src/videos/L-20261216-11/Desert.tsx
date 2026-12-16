// "Niger, Mali and Chad are enormous, but their airstrips are few and far apart." Golden Sahara dunes under a white sky,
// one lonely sand strip in the middle. A camel caravan walks along the dunes ("camels"), a small plane drops toward the
// strip ("approach") and lands in a cloud of sand ("land"); the camera pulls back up ("pull") to dunes in every
// direction, and far away a second strip pops up as a thin line in the sand ("farA").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { Plane, Dust, StripSide, Windsock, landing, acts } from "./props";

const Camel: React.FC<{ x: number; y: number; t: number; seed: number }> = ({ x, y, t, seed }) => {
  const step = Math.sin(t / 6 + seed) * 10;
  return (
    <g transform={`translate(${x} ${y})`}>
      {[-30, -12, 14, 32].map((lx, i) => <line key={lx} x1={lx} y1={-40} x2={lx + (i % 2 ? step : -step)} y2={0} stroke="#b07a3a" strokeWidth={8} strokeLinecap="round" />)}
      <path d="M -46 -40 Q -40 -80 -14 -70 Q 0 -100 20 -70 Q 40 -66 44 -40 Z" fill="#c98a4a" stroke={INK} strokeWidth={4} />
      <path d="M 40 -52 Q 66 -70 62 -100 L 80 -104 Q 84 -90 70 -60" fill="#c98a4a" stroke={INK} strokeWidth={4} />
      <rect x={-20} y={-96} width={36} height={14} fill="#d8323c" stroke={INK} strokeWidth={3} />
    </g>
  );
};

const Desert: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const when = acts(p, m.at);
  const cm = when("camels", 0), ap = when("approach", 20), ld = when("land", ap + 40), pl = when("pull", 100000), fa = when("farA", 100000);
  const fly = landing(m.t, ap, ld, ld + 60, [-260, 280], [620, 770], 1200);
  const walk = m.lerp([cm, cm + 400], [0, 300]);
  const zoom = 1.06 + m.lerp([ld, ld + 16], [0, 0.16]) - m.lerp([pl, pl + 40], [0, 0.62]);
  return (
    <Stage p={p} bg="#f6efe0">
      <View zoom={zoom + m.wave(120, 0.008)} cx={960 + m.lerp([ld, ld + 16], [0, 160]) + m.lerp([pl, pl + 40], [0, 600]) + m.wave(90, 10)} cy={620 + m.lerp([pl, pl + 40], [0, 120])}>
        <rect x={-2500} y={-1200} width={7000} height={1800} fill="#fbf4e4" />
        <circle cx={1500} cy={260} r={80} fill="#fff6d0" />
        {/* dunes in rows to the horizon, far ones paler */}
        {Array.from({ length: 5 }, (_, row) => (
          <path key={row} d={`M -2500 ${600 + row * 160} ${Array.from({ length: 16 }, (_, i) => `Q ${-2300 + i * 440} ${540 + row * 160 - 60 - (i % 3) * 20} ${-2080 + i * 440} ${600 + row * 160}`).join(" ")} L 4500 2200 L -2500 2200 Z`}
            fill={["#f0d9a0", "#ecd08e", "#e8c67e", "#e2bc6e", "#dbb060"][row]} stroke="#c99a4a" strokeWidth={4} />
        ))}
        <StripSide x0={400} x1={1600} y={760} d={50} kind="sand" />
        <Alive x={1660} y={760} hit={ld}><Windsock x={1660} y={760} t={m.t} gust={0.7} s={0.85} /></Alive>
        {[0, 1, 2, 3].map((i) => <Camel key={i} x={1250 + i * 120 - walk} y={660 + (i % 2) * 6} t={m.t} seed={i} />)}
        {/* the far strip */}
        {fa < 100000 ? <g><Alive x={3500} y={1300} k={m.pop(fa)} hit={fa + 10}><rect x={3300} y={1286} width={400} height={28} rx={10} fill="#d9c08a" stroke={INK} strokeWidth={4} /></Alive>
          <Ring x={3500} y={1300} r={290} ry={90} k={m.pop(fa)} color="#d8323c" width={14} seed="far" /></g> : null}
        <Dust x={fly.x - 90} y={810} t={m.t} at={ld} col="#e8cf8d" n={9} />
        {fly.seen ? <Plane x={fly.x} y={fly.y} s={1.15} pitch={fly.pitch} prop={m.t * 1.2} bump={fly.bump} body="#f4f1ea" stripe="#2f9a48" /> : null}
      </View>
    </Stage>
  );
};
export default Desert;
