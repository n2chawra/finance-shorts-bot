// Share: "Your dad blaming the shower head at seven? Often, it's the whole street drinking from one tower."
// The bathroom at seven: "dad" a dad in a robe frowns at the shower head he unscrewed; "blaming" he rinses it under the
// basin tap, which runs thin; "street" he pushes the frosted window open on the street, every bathroom lit; "tower" the
// camera goes to the window: the tower on its hill over all the roofs.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { WallClock } from "../../flat/home/stakes";
import { B, Bathroom, BathroomLight } from "../../flat/home/bathroom";
import { Actor, actorHand } from "../../flat/home/acting";
import { TownHill } from "../../flat/home/tower";
import { cam } from "./props";

const S = 0.18;
const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const se = m.at("seven", 34), da = m.at("dad", 2), bl = m.at("blaming", 14), st = m.at("street", 50), to = m.at("tower", 70);
  const open = m.lerp([st - 4, st + 14], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.15, cx: 640, cy: 760 }, { f: st - 4, z: 1.1, cx: 760, cy: 560 }, { f: to - 6, z: 1.2, cx: 820, cy: 780 }], 30);
  const actor = { x: 760, y: 1290, s: 150, pose: "reach" as const, p: m.lerp([da, bl + 10], [0.35, 0.55]), t: f, dir: -1 as const, face: "angry" as const, top: "#8a6a4a", pants: "#8a6a4a" };
  const [hx, hy] = actorHand(actor);
  const w = B.win;
  return (
    <Stage p={p} bg="#cfd9dc">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bathroom t={f} curtain={0.2} mirrorFog={0.5} faucet={{ open: m.lerp([bl, bl + 6], [0, 1]), run: (0.25 - 0.12 * m.lerp([se, se + 10], [0, 1])) * m.lerp([bl, bl + 6], [0, 1]) }} />
        {/* the frosted window swings open on the town */}
        <defs><clipPath id="v92-swin"><rect x={w.x + 6} y={w.y + 6} width={w.w - 12} height={w.h - 12} /></clipPath></defs>
        <g clipPath="url(#v92-swin)" opacity={open}>
          <g transform={`translate(${w.x + w.w / 2 - 800 * S} ${w.y + 150 - 440 * S}) scale(${S})`}><TownHill t={f} dawn={1} lights={1} steam={0.6} /></g>
        </g>
        {/* the frosted lower sash slides up as he pushes it */}
        <g clipPath="url(#v92-swin)">
          <g transform={`translate(0 ${-w.h * 0.62 * open})`}>
            <rect x={w.x + 6} y={w.y + w.h * 0.5} width={w.w - 12} height={w.h * 0.5 - 6} fill="#e4ecef" opacity={0.96} stroke={INK} strokeWidth={6} />
            {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={w.x + 30 + i * 28} cy={w.y + w.h * 0.7 + (i % 2) * 20} r={10} fill="#ffffff" opacity={0.6} />)}
          </g>
        </g>
        <Alive x={760} y={250} hit={se}><WallClock x={760} y={250} r={60} hours={7 + 0.1 * m.lerp([se, m.end], [0, 1])} /></Alive>
        <Actor {...actor} />
        <Alive x={hx} y={hy} hit={bl}>
          <g transform={`translate(${hx} ${hy}) rotate(${-30 + 8 * Math.sin(f / 5) + 25 * Math.sin(f / 3.2) * m.lerp([bl, bl + 6], [0, 1]) * m.lerp([st - 6, st], [1, 0])}) scale(1.35)`}>
            <rect x={10} y={-8} width={60} height={16} rx={6} fill="#c8d0d8" stroke={INK} strokeWidth={4} />
            <circle cx={-10} cy={0} r={34} fill="#d7dde4" stroke={INK} strokeWidth={5} />
            <circle cx={-10} cy={0} r={24} fill="#b9c2cc" stroke={INK} strokeWidth={3} />
            {[[-10, 0], [-20, -10], [0, -10], [-20, 10], [0, 10], [-28, 0], [8, 0]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={3} fill={INK} />)}
          </g>
        </Alive>
        <BathroomLight night={0.4} dawn={0.9} moon={0.6} lamp={0.8} holes={[`M${w.x},${w.y} h${w.w} v${w.h} h${-w.w} Z`]} />
      </View>
    </Stage>
  );
};
export default Share;
