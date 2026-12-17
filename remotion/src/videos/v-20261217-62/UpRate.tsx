// "तो गिनिए, कितने लोगों पर एक जवान? यूपी में, हर {up_years} पर एक।" A road across UP's wheat plains in perspective.
// One jawan stands at the head of the road; on "गिनिए" villagers start queuing behind him, and the queue keeps
// growing down the road to the horizon. "कितने": a question badge pops in the sky. "एक": a gold ring loops round the
// jawan. "जवान": his helmet drops on and he salutes. "यूपी": the camera eases back so the whole endless queue is in
// frame and UP's tag pops. "हर": the board drops with its counter rolling up to the figure; on the last "एक।" the
// ring flashes on the one jawan again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { Badge, Board, Jawan, Person, Plains2, SAFF, Tag, rollIN } from "./props";

type Params = { fig?: { up?: string } };

const HZ = 600, N = 96;
const at = (z: number, lane: number): [number, number, number] => [540 + lane * 230 / z, HZ + 860 / z, 1 / z];

const UpRate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig?.up ?? "";
  const gi = m.at("giniye", 0), ki = m.at("kitne", 14), ek = m.at("ek", 40), ja = m.at("jawan", 50), yu = m.at("yupi", 60), ha = m.at("har", 76), r2 = m.at("roll2", 190);
  const wide = m.lerp([yu - 6, yu + 22], [0, 1]);
  const zoom = 1.22 - 0.22 * wide + m.wave(90, 0.006);
  const cy = 1200 - 240 * wide, cx = 470 + 70 * wide;
  // the queue: person i stands at depth z, alternating a little left and right of the road's centre line
  const people = Array.from({ length: N }, (_, i) => {
    const z = 1.0 + Math.floor(i / 2) * 0.5 + (i % 2) * 0.22;
    const [x, y, s] = at(z, (i % 2 ? 0.62 : 0.08) + Math.sin(i * 1.7) * 0.06);
    const f = gi + i * 1.1;
    return { i, x, y, s: 92 * s, k: m.pop(f, 10, 170), f };
  }).reverse();
  const [jx, jy] = [300, 1420];
  return (
    <Stage p={p} bg="#fff0c9" vignette={0.25}>
      <View zoom={zoom} cx={cx} cy={cy}>
        <Plains2 t={m.t} horizon={HZ}>
          {people.map(({ i, x, y, s, k }) => (
            <Person key={i} x={x} y={y - (1 - Math.min(1, k)) * 30 * s / 92} s={s} k={k} t={m.t} seed={i + 3} walk={0.15} look={[-0.5, 0]} face={i % 5 === 0 ? "happy" : "neutral"} />
          ))}
          <Ring x={jx} y={jy - 150} r={160} ry={210} k={m.lerp([ek, ek + 12], [0, 1])} hit={r2} color="#ffd84a" width={10} />
          <Jawan x={jx} y={jy} s={100} t={m.t} seed={4} hk={m.pop(ja, 8)} salute={m.lerp([ja + 6, ja + 14], [0, 1]) * (1 - m.lerp([ha, ha + 8], [0, 1])) + m.lerp([r2, r2 + 6], [0, 1])} face={m.t > ja ? "grin" : "neutral"} look={[0.6, 0]} />
        </Plains2>
        <Alive x={560} y={560} hit={r2}><Board x={560} y={560} k={m.pop(ha, 10)} value={rollIN(fig, m.lerp([ha + 2, ha + 26], [0, 1]))} caption="लोगों पर एक जवान" fill="#ffe7c2" /></Alive>
      </View>
      <Alive x={250} y={330} k={m.pop(yu, 9)} idle={0.6}><Tag x={250} y={330} k={1} text="उत्तर प्रदेश" bg={SAFF} /></Alive>
      <Alive x={850} y={330} k={m.pop(ki, 9)} out={ha}><Badge x={850} y={330} k={1} t={m.t} /></Alive>
    </Stage>
  );
};

export default UpRate;
