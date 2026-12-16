// "Vietnam curls into a seahorse, its snout out to sea."
// The South China Sea coast: Vietnam's border traces and its S-shaped strip lifts off on "Vietnam", it turns and curls
// upright on "curls", an eye, a fluttering back fin and a curled tail tip grow on "seahorse", and bubbles rise from its
// snout as it bobs out over the sea on "snout".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Cutout } from "../../flat/shapes";
import { DayMap, Eye, Parts, Tag, ext, outlinePts } from "./props";

const V = { x: 520, y: 900, size: 980 };
const FILL = "#e0703a";

const Seahorse: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const vi = m.at("vietnam", 2), cu = m.at("curls", 16), se = m.at("seahorse", 30), sn = m.at("snout", 50);
  const lift = m.lerp([vi, vi + 14], [0, 1]);
  const rot = m.lerp([cu, cu + 14], [0, -12]);
  const bob = m.t > sn ? m.wave(30, 14) : 0;
  const drift = m.lerp([sn - 4, sn + 36], [0, 170]);
  const curl = m.lerp([cu, cu + 16], [0, 1]);
  const flutter = m.t > sn ? 4 : 8;
  const pts = outlinePts("Vietnam", V.size);
  const head = ext(pts.filter((q) => q[1] < -V.size * 0.3), 0);   // the north-east coast: the snout
  const crown = ext(pts, -90);
  const back = ext(pts.filter((q) => Math.abs(q[1] + V.size * 0.1) < V.size * 0.12), 180);
  const tail = ext(pts, 90);
  const pk = m.lerp([se, se + 10], [0, 1]);
  const bubbles = [0, 1, 2, 3].map((i) => {
    const s = (m.t - sn - i * 9) / 40;
    return s > 0 && s < 1 ? <circle key={i} cx={head[0] + 30 + s * 60 + Math.sin(s * 9 + i) * 10} cy={head[1] - s * 160} r={10 + i * 3} fill="#ffffff" fillOpacity={0.5} stroke="#ffffff" strokeWidth={4} opacity={1 - s} /> : null;
  });
  const x = V.x + drift, y = V.y + bob;
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={m.lerp([0, se], [1.05, 1.0]) + m.lerp([se, se + 14], [0, 0.22])} cx={m.lerp([se, se + 14], [540, 600])} cy={m.lerp([se, se + 14], [960, 760])}>
        <DayMap center={[109, 14]} scale={2300} colors={{ Vietnam: { fill: "#da251d", flag: "Vietnam", k: 1 - m.lerp([vi + 12, vi + 26], [0, 0.85]), trace: m.lerp([0, 18], [0, 1]), traceColor: "#da251d" } }}>
          <g transform={`rotate(${rot} ${x} ${y})`}>
            <Cutout name="Vietnam" x={x} y={y} size={V.size} k={lift} fill={FILL} idle={0} />
            <Parts x={x} y={y} o={curl}>
              <path d={`M ${tail[0]} ${tail[1] - 10} q 60 40 30 90 q -30 30 -50 0 q -10 -26 18 -30`} fill="none" stroke={FILL} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray={`${curl} 1`} />
              <path d={`M ${tail[0]} ${tail[1] - 10} q 60 40 30 90 q -30 30 -50 0 q -10 -26 18 -30`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.8} pathLength={1} strokeDasharray={`${curl} 1`} />
            </Parts>
            <Parts x={x} y={y} o={pk}>
              <path d={`M ${back[0] + 10} ${back[1] - 70} q ${-70 - m.wave(flutter, 18)} 70 0 140`} fill="#f4b26b" stroke={INK} strokeWidth={7} />
              <path d={`M ${crown[0] - 30} ${crown[1] + 10} l 14 -40 l 14 32 l 14 -38 l 12 44`} fill="#f4b26b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <Eye x={head[0] - 70} y={head[1] + 10} r={28} look={[1, 0]} blink={m.pulse(sn + 24, 4)} />
              {bubbles}
            </Parts>
          </g>
          <Tag x={330} y={1000} text="VIETNAM" k={m.pop(vi + 8)} hit={cu} />
        </DayMap>
      </View>
    </Stage>
  );
};
export default Seahorse;
