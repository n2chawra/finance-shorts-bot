// "With {fact4} nuclear bombs, each one {fact5} megatons, blasting a trench straight through the desert." Warning
// signs pop up along the canal line, bomb markers drop in a row, a counter sign counts them, one marker pulses with
// its yield sign, the camera pulls back as clouds bloom one after another along the line, a trench opens where they
// stood and dust drifts over the desert.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { Basin, Bomb, COAST, Cloud, MID, Map, RIM, SeaWaves, Sign, along, frameOn, mix, mixLL } from "./props";

type Params = { fig?: { bombs?: string; yield?: string } };
const N = 5;

const Row: React.FC<{ drop: number; boom: number; trench: number; warn: number; one: number; dust: number; yld: string; ylk: number }> = ({ drop, boom, trench, warn, one, dust, yld, ylk }) => {
  const at = useAt();
  const a = at(COAST), b = at(RIM);
  if (!a || !b) return null;
  const pts = Array.from({ length: N }, (_, i) => at(along(0.08 + (0.84 * i) / (N - 1)))!).filter(Boolean);
  return (
    <g>
      {trench > 0 ? <line x1={a[0]} y1={a[1]} x2={mix(a[0], b[0], Math.min(1, trench))} y2={mix(a[1], b[1], Math.min(1, trench))} stroke="#6b4a2a" strokeWidth={40} strokeLinecap="round" /> : null}
      {trench > 0 ? <line x1={a[0]} y1={a[1]} x2={mix(a[0], b[0], Math.min(1, trench))} y2={mix(a[1], b[1], Math.min(1, trench))} stroke={INK} strokeWidth={14} strokeLinecap="round" opacity={0.6} /> : null}
      {pts.map((p, i) => {
        const k = Math.min(1, Math.max(0, drop * N - i));
        const bk = Math.min(1, Math.max(0, boom * (N + 2) - i));
        return (
          <g key={i}>
            {warn > 0 ? <path transform={`translate(${p[0] + (i % 2 ? 110 : -110)} ${p[1]}) scale(${Math.min(1, warn)})`} d="M0,-46 L40,22 L-40,22 Z" fill="#ffc43d" stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
            {bk < 0.2 ? <Bomb x={p[0]} y={p[1]} k={k} s={1.5 + 0.6 * (i === 2 ? one : 0)} /> : null}
            <Cloud x={p[0] + (i % 2 ? 40 : -40)} y={p[1]} k={bk} s={0.8} fade={dust} />
          </g>
        );
      })}
      {ylk > 0 && pts[2] && boom < 0.3 ? (
        <g opacity={Math.min(1, ylk)}>
          <rect x={pts[2][0] + 60} y={pts[2][1] - 70} width={360} height={84} rx={12} fill="#ffc43d" stroke={INK} strokeWidth={6} />
          <text x={pts[2][0] + 240} y={pts[2][1] - 14} fontFamily="Poppins" fontWeight={800} fontSize={48} textAnchor="middle" fill={INK}>{`${yld} MEGATONS`}</text>
        </g>
      ) : null}
    </g>
  );
};

const Blast: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const nu = m.at("nuclear", 6), bo = m.at("bombs", 24), ea = m.at("each", 50), me = m.at("megatons", 70), bl = m.at("blasting", 96), tr = m.at("trench", 116), de = m.at("desert", 140);
  const pull = m.lerp([bl - 4, bl + 24], [0, 1]);
  const s = mix(44000, 34000, pull);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008) + 0.01 * m.pulse(bl + 10, 6)}>
        <Map center={frameOn(mixLL(along(0.5), along(0.7), pull), s, 240)} scale={s} colors={{ Egypt: { fill: "#e2bd7a", k: 1 } }}>
          <SeaWaves t={m.t} />
          <Basin k={1} rings={1} salt={1} />
          <Row warn={m.lerp([nu, nu + 12], [0, 1]) * (1 - m.lerp([bl, bl + 10], [0, 1]))} drop={m.lerp([bo, bo + 26], [0, 1])} boom={m.lerp([bl, tr + 10], [0, 1])} trench={m.lerp([tr - 4, tr + 20], [0, 1])} one={Math.max(m.pulse(ea + 6, 12), m.pulse(me + 4, 12))} yld={f.yield ?? ""} ylk={m.pop(me)} dust={m.lerp([de - 6, de + 18], [0, 1])} />
        </Map>
      </View>
      <Sign x={540} y={1220} w={520} title="NUCLEAR BOMBS" value={f.bombs ?? ""} k={m.lerp([bo + 4, bo + 16], [0, 1])} pulse={m.pulse(bl, 8)} />
    </Stage>
  );
};
export default Blast;
