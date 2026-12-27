// Depth: "And the roots are already close, because most live in the top {fact3} inches of soil,"
// The lawn beside the tree cut open, a measuring post standing in the soil between the tree and the sewer line:
// "roots" the tree's roots spread out under the grass; "close" their tips reach out over the sewer joint, which is
// ringed; "most" the shallow band of soil the roots fill tints green, down to just under the pipe; "top" the post's
// band fills to the inches figure on its plate; "soil" the sewer pipe glows inside that band.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Ring, Stage, Tag, View, motion } from "../../flat/kit";
import { GY, JX, JY, Roots, SD, Yard, cam, sewerY } from "./props";

type Params = { fig?: { inches?: string } };

const Depth: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const inches = (p.beat.params as Params).fig?.inches ?? "";
  const roots = m.at("roots", 12), close = m.at("close", 39), most = m.at("most", 66), top = m.at("top", 89), soil = m.at("soil", 133);
  const c = cam(m, [{ f: 0, z: 1.2, cx: 380, cy: 1000 }, { f: top - 6, z: 1.28, cx: 440, cy: 1060 }], 40);
  const band = JY + SD * 0.7 - GY;      // the shallow band reaches just under the pipe
  const fill = m.lerp([top, top + 18], [0, 1]);
  const tint = m.lerp([most, most + 12], [0, 1]);
  const px = 330;
  const glow = m.lerp([soil, soil + 8], [0, 1]);
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} waste={0.4} flow={0.4} damp={0.5}>
          <rect x={-1000} y={GY} width={1610} height={band} fill="#7be07f" opacity={0.32 * tint} />
          <line x1={-1000} y1={GY + band} x2={610} y2={GY + band} stroke="#7be07f" strokeWidth={8} strokeDasharray="30 18" opacity={tint} />
          <Roots k={0.45 + 0.55 * m.lerp([roots, close + 10], [0, 1])} reach={320 + 300 * m.lerp([close, close + 16], [0, 1])} />
        </Yard>
        {/* the sewer inside the band glows */}
        <path d={`M${-200},${sewerY(-200)} L${640},${sewerY(640)}`} fill="none" stroke="#ffe27a" strokeWidth={SD + 30} strokeLinecap="round" opacity={0.45 * glow} />
        <Ring x={JX} y={JY} r={80} k={m.lerp([close, close + 10], [0, 1])} hit={soil} />
        {/* the measuring post */}
        <Alive x={px} y={GY + band / 2} hit={top}>
          <g>
            <rect x={px - 30} y={GY - 50} width={60} height={band + 50} rx={12} fill="#f4e9cf" stroke={INK} strokeWidth={6} />
            <rect x={px - 18} y={GY} width={36} height={band * fill} rx={8} fill="#3f9a3a" />
            {Array.from({ length: 8 }, (_, i) => <line key={i} x1={px - 30} y1={GY + (band * (i + 1)) / 8} x2={px - 8} y2={GY + (band * (i + 1)) / 8} stroke={INK} strokeWidth={4} />)}
          </g>
        </Alive>
        <Tag x={420} y={GY + band * 0.55} w={300} h={90} text="ROOT ZONE" k={m.pop(most + 4)} hit={top} bg="#9be58f" />
        <Tag x={px + 50} y={GY + band * 0.42 - 50} w={250} h={100} text={`${inches} IN`} k={m.pop(top + 4)} hit={soil} bg="#ffd84a" />
      </View>
    </Stage>
  );
};
export default Depth;
