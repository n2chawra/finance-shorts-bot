// The top of Everest, where Nepal meets China (L-20261221-11: "Everest sits right on the border between Nepal and
// China", "both countries count it as their highest point"). The summit ridge in the wind above a sea of cloud, the
// border a dashed line down the middle of the peak, Nepal's side on the left and China's on the right. On the words:
// the camera rises out of the cloud to the summit ("rise"), the border draws itself down the ridge ("border"), a
// climber reaches the top from each side ("nepal", "china"), both flags go up ("flags"), a sign with the height from
// params.fig swings in ("sign"), prayer flags flutter in the wind and snow blows off the top all beat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { Climber, Cloud, Peak, PoleFlag, Snow, acts, ease, type Any } from "./props";

const TOP: [number, number] = [980, 300];

const Summit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const when = acts(p, m.at);
  const rise = when("rise", 0), border = when("border"), np = when("nepal"), cn = when("china"), fl = when("flags"), sg = when("sign");
  const up = m.lerp([rise, rise + 40], [0, 1]);
  const z = (P.zoom ?? 1.25) - 0.25 * ease(up);
  const fig = P.fig ?? {};
  const bk = m.lerp([border, border + 30], [0, 1]);
  return (
    <Stage p={p} bg="#2f6fa8">
      <View zoom={z + m.wave(150, 0.008)} cx={980 + m.wave(170, 14)} cy={560 - 120 * (1 - ease(up)) + m.wave(130, 6)}>
        <defs>
          <linearGradient id="evsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1f4f8a" /><stop offset="1" stopColor="#8fc3e8" /></linearGradient>
        </defs>
        <rect x={-500} y={-400} width={2900} height={1900} fill="url(#evsky)" />
        <Peak x={TOP[0] - 20} y={1180} w={1500} h={1180 - TOP[1]} rock="#6f6a72" snow={0.42} seed="everest" />
        {/* prayer flags strung down the Nepal side */}
        <path d={`M ${TOP[0] - 6} ${TOP[1] + 20} Q ${TOP[0] - 220} ${TOP[1] + 170} ${TOP[0] - 420} ${TOP[1] + 330}`} stroke={INK} strokeWidth={3} fill="none" />
        {Array.from({ length: 9 }, (_, i) => {
          const u = (i + 0.5) / 9;
          const x = TOP[0] - 6 - 414 * u, y = TOP[1] + 20 + 310 * u - 60 * Math.sin(u * Math.PI);
          const fl2 = Math.sin(m.t / 5 + i) * 10;
          return <path key={i} d={`M ${x} ${y} l 26 ${4 + fl2 * 0.3} l -4 30 l -24 -6 Z`} fill={["#2a6fdb", "#ffffff", "#d8323c", "#2e9e5b", "#f2c230"][i % 5]} stroke={INK} strokeWidth={2} />;
        })}
        {/* the border down the ridge */}
        <path d={`M ${TOP[0]} ${TOP[1]} L ${TOP[0] + 30} ${TOP[1] + 300} L ${TOP[0] + 10} ${TOP[1] + 620} L ${TOP[0] + 40} ${TOP[1] + 900}`} fill="none" stroke="#d8323c" strokeWidth={10}
          pathLength={1} strokeDasharray={`${bk} 2`} strokeLinecap="round" opacity={bk > 0 ? 1 : 0} />
        {bk > 0.6 ? (
          <g opacity={(bk - 0.6) / 0.4}>
            <g transform={`translate(${TOP[0] - 470} ${TOP[1] + 130})`}><rect x={-14} y={-12} width={300} height={110} rx={16} fill={INK} opacity={0.82} /><FlagArt name="Nepal" w={70} h={86} /><text x={90} y={62} fontFamily="Poppins" fontWeight={800} fontSize={50} fill="#ffffff">NEPAL</text></g>
            <g transform={`translate(${TOP[0] + 190} ${TOP[1] + 130})`}><rect x={-14} y={-12} width={316} height={100} rx={16} fill={INK} opacity={0.82} /><FlagArt name="China" w={96} h={64} /><text x={112} y={54} fontFamily="Poppins" fontWeight={800} fontSize={50} fill="#ffffff">CHINA</text></g>
          </g>
        ) : null}
        {np < 100000 ? <Climber from={[TOP[0] - 360, TOP[1] + 300]} to={[TOP[0] - 50, TOP[1] + 30]} k={m.lerp([np, np + 45], [0, 1])} t={m.t} s={62} top="#d8323c" /> : null}
        {cn < 100000 ? <Climber from={[TOP[0] + 380, TOP[1] + 320]} to={[TOP[0] + 60, TOP[1] + 36]} k={m.lerp([cn, cn + 45], [0, 1])} t={m.t} s={62} top="#2a6fdb" seed={2} /> : null}
        <PoleFlag name="Nepal" x={TOP[0] - 24} y={TOP[1] + 6} k={m.lerp([fl, fl + 14], [0, 1])} s={0.9} />
        <PoleFlag name="China" x={TOP[0] + 30} y={TOP[1] + 10} k={m.lerp([fl + 6, fl + 20], [0, 1])} s={0.9} />
        {sg < 100000 && fig.h ? <Sign x={TOP[0] + 520} y={TOP[1] + 220} text={fig.h} h={110} pole={160} k={m.pop(sg)} hit={sg + 8} seed="evsign" /> : null}
        {[0, 1, 2, 3, 4].map((i) => <Cloud key={i} x={-300 + i * 520} y={980 - 240 * ease(up) + (i % 2) * 60} s={2.2} t={m.t} speed={0.5 + i * 0.1} o={0.95} />)}
        <Snow t={m.t} n={70} o={0.75} seed="ev" />
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Summit;
