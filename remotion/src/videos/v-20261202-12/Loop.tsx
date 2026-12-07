// "The Spanish giant or the shattered island: which map would you pick? Redraw every border by language." The Spanish
// giant glows orange; New Guinea's pieces glow; the camera pulls back to the whole world; two pick boxes pop up; the
// eraser comes back to the map's edge and the borders show again, ready to be erased: the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Stage, Txt, View, motion } from "../../flat/kit";
import { Eraser, Map, SPANISH, SPANISH_C, Shards, fuse, mix, type Frame } from "./props";
import { Erased, HOOK_W } from "./Hook";

const MID: Frame = { center: [10, 0], scale: 230 };

const Pick: React.FC<{ x: number; y: number; k: number; label: string; color: string }> = ({ x, y, k, label, color }) => {
  if (k <= 0) return null;
  const q = Math.min(1.1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${q}) translate(${-x} ${-y})`}>
      <Block x={x - 175} y={y - 70} w={350} h={140} fill="#f4e6c4" r={20} />
      <rect x={x - 150} y={y - 32} width={64} height={64} rx={10} fill={color} stroke="#1d1a2b" strokeWidth={4} />
      <Txt x={x + 40} y={y + 18} size={48} fill="#3a2a1a">{label}</Txt>
    </g>
  );
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sp = m.at("spanish", 0), sh = m.at("shattered", 16), ma = m.at("map", 30), pk = m.at("pick", 40), rd = m.at("redraw", 52), la = m.at("language", 66);
  const back = m.lerp([rd, la + 6], [0, 1]);
  const f = mix(MID, HOOK_W, m.lerp([ma - 4, ma + 16], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        {back < 1 ? (
          <g opacity={1 - back}>
            <Map f={f} colors={fuse(SPANISH, SPANISH_C, () => 0.85 + 0.15 * m.pulse(sp + 6, 10))}>
              <Shards name="Papua New Guinea" k={1} n={20} t={m.t} glow={m.pulse(sh + 6, 12)} />
            </Map>
          </g>
        ) : null}
        {back > 0 ? <g opacity={back}><Erased f={HOOK_W} ex={-80} t={m.t} ng={1} europe={0} shards={0} /></g> : null}
      </View>
      <g opacity={1 - back}>
        <Pick x={540} y={440} k={m.pop(pk, 11)} label="SPANISH" color={SPANISH_C} />
        <Pick x={540} y={620} k={m.pop(pk + 5, 11)} label="ISLAND" color="#8e44ad" />
      </g>
      <Eraser x={m.lerp([rd, la], [-400, -80])} y={760} s={300} t={m.t} k={m.lerp([rd - 2, rd + 4], [0, 1])} rub={0.3} />
    </Stage>
  );
};
export default Loop;
