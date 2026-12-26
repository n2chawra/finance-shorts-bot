// Size: "इतनी छोटी, कि लंबाई बस {fact1}, और चौड़ाई {fact2}," At street height on the strip's road. The gate rises on
// "इतनी" with walkers passing; on "लंबाई" a yellow tape unrolls down the road to the horizon and the length board lands;
// on "चौड़ाई" a second tape snaps across between the posts and the width board lands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Board, GOLD, Street, Walker } from "./props";

type Params = { fig?: { len?: string; wid?: string } };

const Size: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const it = m.at("z_", 0), ch0 = m.at("z_b", 10), la = m.at("z0", 18), bs = m.at("z0b", 26), au = m.at("z0c", 44), ch = m.at("z1", 52);
  const lk = m.lerp([la, bs + 4], [0, 1]), wk = m.lerp([ch, ch + 12], [0, 1]);
  return (
    <Stage p={p} bg="#9fd2f0" vignette={0.25}>
      <View zoom={m.lerp([it, ch0 + 10], [1.22, 1.12]) - m.lerp([ch, ch + 14], [0, 0.06])} cy={m.lerp([it, ch0 + 10], [1180, 1080])}>
        <Street t={m.t} open={m.lerp([it, it + 14], [0, 1])}>
          {/* the strip is that short: mainland Bangladesh and its flag already show at the far end */}
          <rect x={-300} y={752} width={1680} height={34} fill="#2f8f5f" stroke="#1c1a17" strokeWidth={4} />
          <g transform={`translate(640 760)`}>
            <line x1={0} y1={0} x2={0} y2={-120} stroke="#1c1a17" strokeWidth={6} />
            <path d={`M 0 -120 L 70 ${-118 + m.wave(18, 4)} L 70 ${-76 + m.wave(18, 4)} L 0 -78 Z`} fill="#2f8f5f" stroke="#1c1a17" strokeWidth={3} />
            <circle cx={32} cy={-98 + m.wave(18, 2)} r={12} fill="#f42a41" />
          </g>
          {[0, 1, 2].map((i) => {
            const f = ((m.t / 70 + i / 3) % 1);
            return <Walker key={i} x={540 + (i - 1) * 40 * (1 - f)} y={1500 - f * 700} t={m.t} s={1.8 - f * 1.2} c={["#2f5fb3", "#d8323c", "#7a4fc9"][i]} phase={i * 9} />;
          })}
          {/* the length tape down the road */}
          {lk > 0 ? (() => {
            // the tape unrolls from a reel that rolls away down the road (perspective: it shrinks with distance)
            const ex = 470 + (515 - 470) * lk, ey = 1560 - (1560 - 780) * lk, rs = 1 - 0.75 * lk;
            return (
              <g>
                <path d={`M 470 1560 L ${ex} ${ey}`} stroke={GOLD} strokeWidth={22} strokeLinecap="round" />
                {Array.from({ length: 12 }, (_, i) => i / 12).filter((q) => q < lk).map((q, i) => {
                  const tx = 470 + 45 * q, ty = 1560 - 780 * q, w = 18 * (1 - 0.7 * q);
                  return <line key={i} x1={tx - w} y1={ty} x2={tx + w} y2={ty} stroke="#1c1a17" strokeWidth={4 * (1 - 0.6 * q)} />;
                })}
                <g transform={`translate(${ex} ${ey}) scale(${rs}) rotate(${-lk * 900})`}>
                  <circle r={44} fill="#e0b020" stroke="#1c1a17" strokeWidth={6} />
                  <circle r={14} fill="#1c1a17" />
                  <line x1={-30} y1={0} x2={30} y2={0} stroke="#1c1a17" strokeWidth={5} />
                </g>
              </g>
            );
          })() : null}
          {/* the width tape across */}
          {wk > 0 ? (
            <g>
              <line x1={294} y1={1420} x2={294 + (786 - 294) * wk} y2={1420} stroke={GOLD} strokeWidth={24} strokeLinecap="round" />
              {Array.from({ length: 9 }, (_, i) => i / 9).filter((q) => q < wk).map((q, i) => <line key={i} x1={294 + 492 * q} y1={1406} x2={294 + 492 * q} y2={1434} stroke="#1c1a17" strokeWidth={4} />)}
              <g transform={`translate(${294 + 492 * wk} 1420) rotate(${wk * 720})`}>
                <circle r={36} fill="#e0b020" stroke="#1c1a17" strokeWidth={6} /><circle r={11} fill="#1c1a17" />
                <line x1={-24} y1={0} x2={24} y2={0} stroke="#1c1a17" strokeWidth={5} />
              </g>
            </g>
          ) : null}
          <Walker x={m.lerp([au, au + 14], [470, 250])} y={1600} t={m.t} s={2} c="#e0812f" />
        </Street>
        <Board x={540} y={420} k={m.pop(bs, 11)} label="लंबाई" value={fig.len ?? ""} hit={la + 10} w={520} />
        <Board x={540} y={700} k={m.pop(ch + 4, 11)} label="चौड़ाई" value={fig.wid ?? ""} bg="#b3261e" hit={ch + 10} w={520} />
      </View>
    </Stage>
  );
};
export default Size;
