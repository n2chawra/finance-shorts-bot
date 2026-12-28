// Gust: "So in a gust, the braced box only leans a hair, then springs back."
// Cut to the whole house as its frame, sheathed, in layered soil: storm clouds roll in; "box" the four walls light as one
// closed box; "gust" a gust slams the side; "leans" medium on the wall, it bends a little and the gauge nudges; "springs"
// it snaps back upright, the gauge back to zero.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Ball, Block, Limb, Stage, View, motion } from "../../flat/kit";
import { SlantGauge } from "../../flat/frame";
import { HouseWorld, cam } from "./props";

const Gust: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stiff = m.at("stiff", 2), rig = m.at("rigid", 14), gust = m.at("gust", 26), lean = m.at("leans", 44), spr = m.at("springs", 66);
  const rack = 22 * m.lerp([gust, lean + 8], [0, 1]) * (1 - m.lerp([spr, spr + 8], [0, 1])) + 5 * m.pulse(spr + 10, 8) * Math.sin(f / 2);
  const c = cam(m, [{ f: 0, z: 0.95, cx: 540, cy: 960 }, { f: lean - 6, z: 1.08, cx: 580, cy: 920 }], 40);
  const clouds = m.lerp([stiff, stiff + 30], [0, 1]);
  return (
    <Stage p={p} bg="#6f7f99">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Alive x={540} y={1250} hit={spr}><HouseWorld t={f} skin={1} rack={rack} wind={m.lerp([gust, gust + 6], [0, 1]) * (1 - 0.7 * m.lerp([spr, spr + 14], [0, 1]))} rain={0.5 * clouds} glow={m.lerp([rig, rig + 10], [0, 1]) * (1 - 0.6 * m.lerp([gust, gust + 20], [0, 1]))} /></Alive>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${-500 + 600 * clouds + i * 320 + 10 * Math.sin(f / 40 + i)} ${280 + (i % 2) * 70})`}>
            <Ball x={0} y={0} r={110} fill="#4d5670" shadow={false} /><Ball x={120} y={20} r={90} fill="#4d5670" shadow={false} /><Ball x={-110} y={30} r={80} fill="#4d5670" shadow={false} />
          </g>
        ))}
        {/* the braces the skin gives: two taut diagonals across each story, lighting on "rigid" and staying */}
        {(() => {
          const b = m.lerp([rig, rig + 12], [0, 1]);
          if (b <= 0) return null;
          const X0 = 170, X1 = 910, Y = 1250, H = 222;
          const sk = (py: number) => rack * (Y - py) / (2 * H);
          const P = (x: number, y: number) => `${x + sk(y)},${y}`;
          return (
            <g opacity={b}>
              {[[Y, Y - H], [Y - H, Y - 2 * H]].flatMap(([a, c], i) => [[X0, a!, X1, c!], [X1, a!, X0, c!]].map(([x1, y1, x2, y2], j) => (
                <g key={`${i}${j}`}>
                  <path d={`M${P(x1!, y1!)} L${P(x2!, y2!)}`} stroke="#1d1a2b" strokeWidth={14} strokeLinecap="round" />
                  <path d={`M${P(x1!, y1!)} L${P(x2!, y2!)}`} stroke="#ffe27a" strokeWidth={8} strokeLinecap="round" strokeDasharray="24 12" strokeDashoffset={-f * 1.4} />
                </g>
              )))}
            </g>
          );
        })()}
        {/* a yard tree bending in the gust, its leaves trailing */}
        {(() => {
          const g = m.lerp([gust, gust + 8], [0, 1]) * (1 - 0.6 * m.lerp([spr, spr + 14], [0, 1]));
          const bend = 14 * g + 2 * Math.sin(f / 5) * (0.3 + g);
          return (
            <g transform={`rotate(${bend} 40 1250)`}>
              <Limb a={[40, 1250]} b={[40, 900]} w={40} color="#7a5232" />
              <Ball x={40 + 10 * g} y={860} r={130} fill="#4f9a5a" />
              <Ball x={-40 + 14 * g} y={900} r={90} fill="#5aab63" />
              <Ball x={120 + 14 * g} y={890} r={90} fill="#468a50" />
            </g>
          );
        })()}
        {/* the slant gauge on a post in the yard */}
        <Block x={985} y={600} w={22} h={650} fill="#6f7b90" shadow="right" sw={5} />
        <SlantGauge x={996} y={530} r={60} k={rack / 120} limit={0.6} label="LEAN" size={54} />
      </View>
    </Stage>
  );
};
export default Gust;
