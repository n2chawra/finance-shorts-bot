// Payoff: "It takes cold and fine, wet dirt: one Bismarck winter froze the ground about {fact3} inches deep, and ice
// lifted parts of a street about {fact2} inches."
// A Bismarck street at dusk between snowbanks. "bismarck" the street; "froze" a frost tube's marker on the curb shows the
// depth; "ice" frost glitters across the asphalt as cracks run; "street" the asphalt humps up across the lane and a pickup
// bucks over it, the lift on the bump sign.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, SourceLine, Stage, Txt, motion } from "../../flat/kit";
import { Actor } from "../../flat/home/acting";
import { HeavedStreet } from "../../flat/home/frost";
import { Wash } from "../../flat/home/light";
import { cam, Shot } from "./props";

type Params = { fig?: { depth?: string; lift?: string } };
const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const co = m.at("cold", 31), we = m.at("wet", 61), bi = m.at("bismarck", 30), fr = m.at("froze", 50), gr = m.at("ground", 70), de = m.at("deep", 90), ic = m.at("ice", 110), st = m.at("street", 140);
  const heave = m.lerp([bi, st], [0.4, 1.0]) + m.lerp([st, st + 16], [0, 0.6]);
  const drive = m.lerp([st - 30, m.end], [0.1, 0.85], (x) => x);
  const bump = m.pulse(st + 22, 10);
  const c = cam(m, [{ f: 0, z: 1.15, cx: 540, cy: 1150 }, { f: fr - 10, z: 1.6, cx: 320, cy: 1330 }, { f: st - 2, z: 1.4, cx: 660, cy: 1260 }], 40);
  return (
    <Stage p={p} bg="#c8d6e6">
      <Shot c={{ zoom: c.zoom, cx: c.cx, cy: c.cy }}>
        <Alive x={540} y={1400} hit={st}>
          <HeavedStreet t={f} heave={heave} crack={m.lerp([ic, ic + 20], [0, 1])} drive={drive} bump={bump} tube={m.lerp([fr - 2, fr + 10], [0, 0.6]) + m.lerp([gr, gr + 10], [0, 0.2]) + m.lerp([de, de + 8], [0, 0.2])} tubeText={f >= de ? fig.depth ?? "" : ""} sign={m.lerp([st, st + 14], [0, 1])} signText={fig.lift ?? ""} dusk={0.7} />
          {/* "cold": a man walks the near sidewalk hunched in his coat, his breath puffing white */}
          <Actor x={m.lerp([0, st], [1000, 120], (x) => x)} y={1560} s={150} pose="walk" p={(f / 18) % 1} t={f} dir={-1} face="neutral" top="#6b4a7a" pants="#2f3d5c" hair="beanie" hairColor="#e0a030" />
          {[0, 1, 2].map((i) => {
            const u = ((f - co + i * 10) % 30) / 30, x = m.lerp([0, st], [1000, 120], (x) => x) - 70 - 60 * u;
            return f >= co ? <circle key={i} cx={x} cy={1330 - 30 * u} r={12 + 22 * u} fill="#ffffff" opacity={0.75 * (1 - u)} /> : null;
          })}
          {/* "wet": slush puddles along the curb freeze over, glinting */}
          {[260, 520, 760].map((x, i) => {
            const k = m.lerp([we + i * 4, we + i * 4 + 14], [0, 1]);
            return <g key={x}>
              <ellipse cx={x} cy={1530} rx={90} ry={16} fill={k > 0.5 ? "#dcefff" : "#7fa6c8"} stroke={INK} strokeWidth={3} />
              <path d={`M${x - 50},${1528} L${x + 40},${1528}`} stroke="#ffffff" strokeWidth={4} opacity={k * (0.5 + 0.5 * Math.sin(f / 5 + i))} />
            </g>;
          })}
          {/* "Bismarck": the city sign on the corner drops in on its post */}
          <Alive x={330} y={1500} k={m.pop(bi - 2, 10, 170)} hit={bi + 6} out={fr - 6}>
            <rect x={320} y={1230} width={20} height={300} fill="#9aa0aa" stroke={INK} strokeWidth={4} />
            <rect x={195} y={1150} width={270} height={96} rx={10} fill="#1f7a4a" stroke={INK} strokeWidth={5} />
            <rect x={205} y={1160} width={250} height={76} rx={6} fill="none" stroke="#ffffff" strokeWidth={4} />
            <Txt x={330} y={1214} size={48} fill="#ffffff" anchor="middle" weight={800}>BISMARCK</Txt>
          </Alive>
        </Alive>
      </Shot>
      <Wash color="#e8a98c" o={0.15} from="top" />
      <SourceLine p={p} />
    </Stage>
  );
};
export default Payoff;
