// Payoff: "so in this town, the shower you take at seven was lifted up that hill while you slept."
// A kitchen on the hill at dawn: "town" a woman turns on her tap and water gushes into her kettle; beyond her window the
// town wakes ("shower" steam lifts from the roofs), "seven" the opened tank's level starts to fall, "lifted" water pours
// down the tower's riser toward the houses, "hill" the camera eases back to the whole window, "slept" the pump house in
// the valley sits dark.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { Faucet, K, Kitchen, KitchenLight } from "../../flat/home/kitchen";
import { T, TownHill } from "../../flat/home/tower";
import { Actor } from "../../flat/home/acting";
import { cam } from "./props";

const S = 0.45;   // the town seen through the window, scaled
const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tw = m.at("town", 4), sh = m.at("shower", 16), se = m.at("seven", 30), li = m.at("lifted", 44), hi = m.at("hill", 64), sl = m.at("slept", 80);
  const run = m.lerp([tw, tw + 8], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.1, cx: 640, cy: 760 }, { f: se - 8, z: 1.3, cx: 470, cy: 560 }, { f: sl - 6, z: 1.1, cx: 580, cy: 700 }], 32);
  const w = K.win;
  return (
    <Stage p={p} bg="#e6d9c2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Kitchen t={f} dawn={1} />
        <defs><clipPath id="v92-pwin"><rect x={w.x + 6} y={w.y + 6} width={w.w - 12} height={w.h - 12} /></clipPath></defs>
        <g clipPath="url(#v92-pwin)">
          <g transform={`translate(${w.x + w.w * 0.26 - T.tower.x * S} ${w.y - 300 * S}) scale(${S})`}>
            <TownHill t={f} dawn={1} lights={0.7} steam={m.lerp([sh, sh + 20], [0, 1])} tankOpen={m.lerp([se - 6, se + 14], [0, 1])}
              level={m.lerp([se, m.end], [0.9, 0.62])} drain={m.lerp([li, li + 8], [0, 1])} pumps={0} />
          </g>
        </g>
        <rect x={w.x} y={w.y} width={w.w} height={w.h} fill="none" stroke={INK} strokeWidth={14} />
        <line x1={w.x + w.w / 2} y1={w.y} x2={w.x + w.w / 2} y2={w.y + w.h} stroke={INK} strokeWidth={10} />
        {/* the kettle in the sink under the spout, filling */}
        <Alive x={K.spout.x} y={K.counter + 40} hit={tw}>
          {/* a stovetop kettle under the spout: body, lid and knob, a handle over the top, its spout; the water level
              climbs inside as the tap runs */}
          <g transform={`translate(${K.spout.x} ${K.counter + 60})`}>
            <path d="M-70,0 Q-78,-70 -40,-92 L40,-92 Q78,-70 70,0 Z" fill="#c94a3a" stroke={INK} strokeWidth={5} />
            <rect x={-70} y={-6} width={140} height={12} rx={6} fill="#8e2f25" stroke={INK} strokeWidth={4} />
            <path d="M-36,-92 Q0,-108 36,-92" fill="#e2675a" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-106} r={8} fill="#2b2f3b" stroke={INK} strokeWidth={3} />
            <path d="M-56,-80 Q0,-170 56,-80" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
            <path d="M62,-40 L104,-70 L110,-62 L72,-24 Z" fill="#c94a3a" stroke={INK} strokeWidth={4} />
            <path d="M-40,-60 Q-48,-40 -44,-20" fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />
          </g>
        </Alive>
        <Faucet x={K.faucet.x} y={K.faucet.y} open={run} run={run} basin={K.counter - 10} t={f} />
        <Actor x={850} y={1290} s={150} pose="reach" p={m.lerp([0, tw], [0.3, 0.95])} t={f} dir={-1} face="happy" top="#3f7f6a" pants="#3d4a6b" hair="bun" />
        <KitchenLight night={0.2} dawn={1} lamp={0.3} holes={[`M${w.x},${w.y} h${w.w} v${w.h} h${-w.w} Z`]} />
        {sl > 0 ? null : null}
      </View>
    </Stage>
  );
};
export default Payoff;
