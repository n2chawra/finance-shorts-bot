// Loop: "The United States, all {fact1} of it? Not one letter."
// Close on the United States: it traces round in its flag on "United", a sign with its area (params.fig.area) drops on
// "States", a red cross slams over it on "Not"; on "letter" the seven cut-outs rise off their countries and fly up into
// the word over the darkening map, landing as AMERICA — the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { WorldMap, type Fill } from "../../flat/map";
import { Sign, Stamp } from "../../flat/life";
import { Ghost, LETTERS, NIGHT, Piece } from "./props";

type Params = { fig?: { area?: string } };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const un = m.at("united", 2), st = m.at("states", 14), al = m.at("all", 22), it = m.at("it", 44), gr = m.at("grid", 66), g2 = m.at("grid2", 96), no = m.at("not", 50), le = m.at("letter", 62), am = le + 24;
  const back = m.lerp([le - 2, le + 20], [0, 1]);
  const center: [number, number] = [-98 + (15 + 98) * back, 39 + (20 - 39) * back];
  const scale = 700 + (260 - 700) * back;
  const colors: Record<string, Fill> = {
    "United States of America": { fill: "#3c3b6e", k: 1 - back, flag: "United States of America", trace: m.lerp([un, un + 22], [0, 1]), lift: m.lerp([st, st + 12], [0, 0.5]) * (1 - back) },
  };
  const night = m.lerp([le, le + 20], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae">
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <WorldMap w={1080} h={1920} center={center} scale={scale} political={0.35} colors={colors}>
          {LETTERS.map((l, i) => <Piece key={i} l={l} k={m.lerp([le + i * 2, le + 20 + i * 2], [0, 1])} hit={am + i * 2} />)}
        </WorldMap>
        {m.t >= gr && m.t < le ? <g opacity={0.8 * (1 - m.lerp([le - 6, le], [0, 1]))}>{Array.from({ length: 12 }, (_, c) => Array.from({ length: 6 }, (_, r) => {
          const on = r < 3 ? m.lerp([gr + c * 1.5, gr + c * 1.5 + 6], [0, 1]) : m.lerp([g2 + (11 - c) * 1.5, g2 + (11 - c) * 1.5 + 6], [0, 1]);
          return on > 0 ? <rect key={`${c}-${r}`} x={150 + c * 66} y={700 + r * 66} width={58 * on} height={58 * on} rx={6} fill="#ffd84a" opacity={0.35} stroke="#1d1a2b" strokeWidth={3} /> : null;
        }))}</g> : null}
        <rect x={-200} y={-200} width={1480} height={2320} fill={NIGHT} opacity={0.75 * night} />
        {LETTERS.map((l, i) => <Ghost key={`g${i}`} l={l} k={m.lerp([le + 10, le + 24], [0, 1])} />)}
        {LETTERS.map((l, i) => <Piece key={`q${i}`} l={l} k={m.lerp([le + 20 + i * 2, le + 21 + i * 2], [0, 1])} hit={am + i * 2} />)}
        <Sign x={540} y={1000} text={area} size={64} h={124} pole={160} k={m.pop(al)} hit={no} out={le} />
        {m.t >= it && m.t < le ? <g><line x1={170} y1={820} x2={170 + 740 * m.lerp([it, it + 14], [0, 1])} y2={820} stroke="#f2c14e" strokeWidth={22} strokeLinecap="round" /><line x1={170} y1={820} x2={170 + 740 * m.lerp([it, it + 14], [0, 1])} y2={820} stroke="#1d1a2b" strokeWidth={4} strokeDasharray="4 30" /></g> : null}
        <Stamp x={540} y={640} text="✗" size={200} k={m.pop(no)} rot={-8} color="#d8323c" out={le} />
      </View>
    </Stage>
  );
};
export default Loop;
