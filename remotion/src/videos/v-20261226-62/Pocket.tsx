// Pocket: "दहग्राम, बांग्लादेश का एक पूरा इलाका, चारों तरफ़ से भारत में बंद," On "दहग्राम" its sign drops onto the
// pocket and the camera closes in; its border traces round on "इलाका"; four saffron arrows push in from the four sides on
// "चारों" as the ring of India closes; a padlock slams on "बंद".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, FlowArrow, Ring, Sign } from "../../flat/life";
import { Lock, Near, POCKET, Plan, SAFFRON, STRIP, Tag } from "./props";

const HOUSES: [number, number][] = [[-150, 60], [150, 40], [70, 125], [-85, -185], [115, -175]];

const Pocket: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  // spoken order: "दहग्राम-अंगारपोटा" (p0), "चारों" (p2), "भारत" (p1), "बंद" (p3)
  const d = m.at("p0", 12), ch = m.at("p2", 50), bh = m.at("p1", 72), bn = m.at("p3", 88);
  const { x, y } = POCKET;
  const mx = (STRIP.x0 + STRIP.x1) / 2, my = (STRIP.y0 + STRIP.y1) / 2;
  // from the hook's last framing (on the road) the camera glides onto the pocket, then eases back as India closes round it
  const go = m.lerp([0, d + 12], [0, 1]);
  const back = m.lerp([ch - 2, ch + 18], [0, 1]);
  const zoom = 1.3 - 0.06 * go - 0.16 * back + 0.03 * m.pulse(bn + 2, 8);
  const arrows: [number, number, number, number][] = [[x, y - 470, x, y - 320], [x + 480, y, x + 390, y], [x, y + 470, x, y + 330], [x - 470, y, x - 390, y]];
  return (
    <Stage p={p} bg="#cfe3a0" vignette={0.3}>
      <View zoom={zoom} cx={mx + (x - mx) * go} cy={my + (y + 30 - my) * go}>
        <Near s={1 + 0.22 * go} cx={x} cy={y}>
        <Plan t={m.t} q={1} trace={m.lerp([d - 2, d + 22], [0, 1])} tint={1 + 0.5 * m.pulse(bh + 4, 12)} ring={m.lerp([bh - 6, bh + 12], [0, 1])} walk={0.6} walkS={1.6} glow={0} />
        {HOUSES.map(([dx, dy], i) => (
          <Alive key={i} x={x + dx} y={y + dy} k={m.pop(d + 4 + i * 3, 12)} hit={bn + i} seed={`h${i}`}>
            <g transform={`translate(${x + dx} ${y + dy})`}>
              <ellipse cx={4} cy={20} rx={36} ry={8} fill="#1c1a17" opacity={0.25} />
              <rect x={-28} y={-20} width={56} height={38} fill="#f4e9cf" stroke="#1c1a17" strokeWidth={4} />
              <rect x={-8} y={-2} width={16} height={20} fill="#6b4a2a" />
              <path d="M -38 -20 L 0 -50 L 38 -20 Z" fill="#c4553a" stroke="#1c1a17" strokeWidth={4} />
            </g>
          </Alive>
        ))}
        </Near>
        <Sign x={x} y={y + 150} pole={180} text="दहग्राम-अंगारपोटा" size={50} color="#2f8f5f" fg="#ffffff" k={m.pop(d, 10)} hit={bh + 2} />
        {arrows.map(([x1, y1, x2, y2], i) => (
          <FlowArrow key={i} from={[x1, y1]} to={[x2, y2]} k={m.lerp([ch + i * 3, ch + i * 3 + 10], [0, 1])} width={48} color={SAFFRON} seed={`a${i}`} hit={bh + 2} out={bn + 6} />
        ))}
        <Alive x={x + 300} y={y - 330} hit={bn + 2}><Tag x={x + 300} y={y - 330} k={m.pop(bh, 10)} text="भारत" bg={SAFFRON} fg="#ffffff" size={60} /></Alive>
        <Ring x={x - 255} y={y - 200} r={120} k={m.lerp([bn + 2, bn + 12], [0, 1])} color="#ffffff" width={10} out={bn + 18} />
        <Lock x={x - 255} y={y - 215} k={m.pop(bn, 9)} s={1.3} />
      </View>
    </Stage>
  );
};
export default Pocket;
