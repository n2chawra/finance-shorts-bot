// Settled: "Is wood stronger, then? Not settled: brick still beats it against fire and rot."
// A balance on the garage workbench: "wood" a sheathed piece of stud wall drops onto one pan; "stronger" a piece of brick
// wall onto the other; "settled" the beam wobbles and stays level; "brick" the brick pan dips a tick; "fire" a flame lands
// by the wood and the brick side dips again; "rot" close on the wood's foot as a damp patch darkens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Block, Glow, INK, Limb, Stage, View, motion, shade } from "../../flat/kit";
import { Soil } from "../../flat/house";
import { StudWall } from "../../flat/frame";
import { cam } from "./props";

const Brick: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill="#cfc6b8" stroke={INK} strokeWidth={5} />
    {Array.from({ length: 6 }, (_, r) => Array.from({ length: 4 }, (_, c) => {
      const bw = w / 3.5, bh = h / 6 - 6, bx = x + 3 + c * (bw + 4) - (r % 2 ? bw / 2 : 0), by = y - h + 3 + r * (bh + 6);
      const x0 = Math.max(x + 3, bx), x1 = Math.min(x + w - 3, bx + bw);
      return x1 > x0 ? <rect key={`${r}${c}`} x={x0} y={by} width={x1 - x0} height={bh} rx={3} fill={shade("#b5523b", ((r * 7 + c * 3) % 5) * 0.03)} stroke={INK} strokeWidth={3} /> : null;
    }))}
  </g>
);

const Settled: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wood = m.at("wood", 4), str = m.at("stronger", 14), set = m.at("settled", 34), br = m.at("brick", 52), fire = m.at("fire", 74), rot = m.at("rot", 84);
  const tilt = 8 * m.lerp([wood, wood + 10], [0, 1]) - 8 * m.lerp([str, str + 12], [0, 1]) + 5 * Math.sin((f - set) / 3) * Math.exp(-Math.max(0, f - set) / 14) * (f > set ? 1 : 0)
    - 3 * m.pulse(br + 4, 8) - 3 * m.pulse(fire + 4, 8);
  const bx = 540, by = 820, arm = 270;
  const rad = (tilt * Math.PI) / 180;
  const lx = bx - arm * Math.cos(rad), ly = by - arm * Math.sin(rad), rx = bx + arm * Math.cos(rad), ry = by + arm * Math.sin(rad);
  const c = cam(m, [{ f: 0, z: 1.2, cx: 540, cy: 900 }, { f: br - 6, z: 1.26, cx: 600, cy: 900 }, { f: rot - 4, z: 1.3, cx: lx + 120, cy: ly + 160 }], 40);
  const damp = m.lerp([rot, rot + 12], [0, 1]);
  const scorch = m.lerp([fire + 4, fire + 14], [0, 1]);
  const tick = (at: number, x: number, y: number, key: string) => {
    const k = m.pop(at);
    return k > 0 ? (
      <Alive key={key} x={x} y={y} k={k}>
        <circle cx={x} cy={y} r={46} fill="#3fd17a" stroke={INK} strokeWidth={6} />
        <path d={`M${x - 22},${y + 2} L${x - 6},${y + 18} L${x + 24},${y - 16}`} fill="none" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </Alive>
    ) : null;
  };
  return (
    <Stage p={p} bg="#d9d2c3">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        {/* the garage: pegboard wall, the bench, the slab and the ground under it */}
        <rect x={-300} y={-200} width={1700} height={1550} fill="#d9d2c3" />
        {Array.from({ length: 10 }, (_, r) => Array.from({ length: 16 }, (_, c2) => <circle key={`${r}-${c2}`} cx={-200 + c2 * 100} cy={150 + r * 80} r={6} fill="#b8ae9c" />))}
        {/* tools hung on the pegboard */}
        <g transform={`rotate(${2 * Math.sin(f / 30)} 160 300)`}>
          <Limb a={[160, 300]} b={[160, 560]} w={26} color="#9a6a3e" />
          <Block x={100} y={270} w={120} h={50} fill="#6f7b90" r={8} shadow="bottom" sw={5} />
        </g>
        <g transform={`rotate(${-2 * Math.sin(f / 34)} 860 260)`}>
          <path d="M800,280 L940,280 L940,560 L860,600 L800,560 Z" fill="#c0c7d2" stroke={INK} strokeWidth={5} />
          <Block x={820} y={230} w={100} h={60} fill="#d23b2f" r={14} shadow={false} sw={5} />
          {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M800,${300 + i * 38} l-14,10 l14,10`} fill="#c0c7d2" stroke={INK} strokeWidth={3} />)}
        </g>
        <path d="M380,220 L700,220" stroke="#2f2a33" strokeWidth={10} />
        {[420, 500, 580, 660].map((x, i) => <Limb key={i} a={[x, 220]} b={[x + 6 * Math.sin(f / 20 + i), 360 + i * 20]} w={16} color={["#e9a23b", "#3a8fd8", "#5ac18e", "#e46a5a"][i]!} sw={4} />)}
        <Block x={-100} y={1150} w={1280} h={50} fill="#9a6a3e" shadow="bottom" sw={6} />
        <Block x={-40} y={1200} w={50} h={150} fill="#7a5232" shadow={false} sw={5} />
        <Block x={1070} y={1200} w={50} h={150} fill="#7a5232" shadow={false} sw={5} />
        <Block x={-300} y={1350} w={1700} h={70} fill="#b9b3a6" shadow="bottom" sw={6} />
        <Soil x={-300} y={1420} w={1700} h={700} t={f} water={1900} seed="garage" />
        {/* the balance */}
        <Block x={bx - 120} y={1110} w={240} h={40} fill="#5a6070" r={10} shadow="bottom" sw={5} />
        <Limb a={[bx, 1110]} b={[bx, by]} w={30} color="#6f7b90" />
        <Limb a={[lx, ly]} b={[rx, ry]} w={24} color="#8d97a8" />
        <circle cx={bx} cy={by} r={22} fill={INK} />
        {[[lx, ly], [rx, ry]].map(([x, y], i) => (
          <g key={i}>
            <line x1={x! - 130} y1={y! + 200} x2={x!} y2={y!} stroke={INK} strokeWidth={5} />
            <line x1={x! + 130} y1={y! + 200} x2={x!} y2={y!} stroke={INK} strokeWidth={5} />
            <path d={`M${x! - 150},${y! + 200} Q${x!},${y! + 250} ${x! + 150},${y! + 200} Z`} fill="#c0c7d2" stroke={INK} strokeWidth={6} />
          </g>
        ))}
        {/* wood on the left pan, brick on the right */}
        <Alive x={lx} y={ly + 205} k={m.pop(wood)} ring="#ffffff">
          <StudWall x={lx - 110} y={ly + 205} w={220} h={250} t={f} n={4} sheath={1} nails={1} seed="mini" />
          {scorch > 0 ? <path d={`M${lx + 110},${ly + 205} L${lx + 110},${ly + 205 - 200 * scorch} Q${lx + 60},${ly + 205 - 120 * scorch} ${lx + 40},${ly + 205} Z`} fill="#2f2420" opacity={0.75} /> : null}
          {damp > 0 ? <g>
            <path d={`M${lx - 110},${ly + 205} L${lx - 110},${ly + 205 - 110 * damp} Q${lx - 40},${ly + 205 - 70 * damp} ${lx + 30 * damp},${ly + 205} Z`} fill="#3e5a36" opacity={0.7} />
            {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={lx - 90 + i * 22} cy={ly + 200 - 30 * ((i * 3) % 4) * damp} r={7 * damp} fill="#7bb05a" stroke={INK} strokeWidth={2} />)}
          </g> : null}
        </Alive>
        <Alive x={rx} y={ry + 205} k={m.pop(str)} ring="#ffffff" hit={br}>
          <Brick x={rx - 110} y={ry + 205} w={220} h={250} />
        </Alive>
        <Alive x={lx + 110} y={ly + 205} k={m.pop(fire)}>
          {(() => {
            const fx = lx + 110, fy = ly + 200, fl = 6 * Math.sin(f / 2.5), h = 190 + 14 * Math.sin(f / 3.7);
            return (
              <g>
                <Glow x={fx} y={fy - 90} r={140} color="#ff8a3a" o={0.65} />
                <path d={`M${fx - 70},${fy} C${fx - 90},${fy - 70} ${fx - 30},${fy - 110} ${fx + fl},${fy - h} C${fx + 40},${fy - 120} ${fx + 90},${fy - 70} ${fx + 70},${fy} Z`} fill="#ff8a3a" stroke={INK} strokeWidth={5} />
                <path d={`M${fx - 36},${fy} C${fx - 44},${fy - 40} ${fx - 10},${fy - 70} ${fx - fl},${fy - h * 0.6} C${fx + 24},${fy - 70} ${fx + 46},${fy - 40} ${fx + 36},${fy} Z`} fill="#ffd23a" />
              </g>
            );
          })()}
        </Alive>
        {tick(br, rx, ry - 90, "t1")}
        {tick(fire + 6, rx + 100, ry - 30, "t2")}
      </View>
    </Stage>
  );
};
export default Settled;
