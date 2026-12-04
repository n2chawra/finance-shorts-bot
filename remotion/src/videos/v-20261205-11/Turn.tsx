// "So paint out every part of Egypt where almost no one lives." All of Egypt again: a giant paint roller sweeps across
// the Western Desert painting it dark, then back across the Eastern Desert; Egypt's border flashes; only the green
// ribbon and the triangle are left glowing, the crowds on them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Limb, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Crowd, DeltaCrowd, Dunes, EG_FILL, Green, Map, PaintOut, River, Sea, SEA, VALLEY, WIDE } from "./props";

const Roller: React.FC<{ x: number; y0: number; y1: number; dir: 1 | -1 }> = ({ x, y0, y1, dir }) => (
  <g>
    <Limb a={[x, (y0 + y1) / 2]} b={[x - dir * 140, (y0 + y1) / 2 + 90]} w={16} color="#7a4a2a" sw={4} />
    <Block x={x - 34} y={y0} w={68} h={y1 - y0} fill="#3b3346" r={30} sw={6} />
    <Block x={x - 14} y={y0 + 20} w={14} h={y1 - y0 - 40} fill="#5a5168" r={6} sw={0} />
  </g>
);

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pa = m.at("paint", 4), ev = m.at("every", 22), eg = m.at("egypt", 40), li = m.at("lives", 60);
  const wx = m.lerp([pa, ev + 6], [-80, 560]);
  const ex = m.lerp([ev + 6, eg + 14], [1160, 600]);
  const glow = m.lerp([li, li + 14], [0, 1]);
  const f = { center: [WIDE.center[0], 26.3] as [number, number], scale: WIDE.scale * (1 + 0.04 * m.lerp([pa, m.end], [0, 1])) };
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1, trace: m.lerp([eg, eg + 24], [0, 1]) } }}>
          <Sea />
          <Dunes t={m.t} />
          <PaintOut wx={wx} ex={ex} />
          <Green k={1} d={1} w={30} glow={glow} />
          <River path={VALLEY} k={1} w={8} t={m.t} />
          <Crowd path={VALLEY} n={70} k={1} t={m.t} s={11} spread={16} />
          <DeltaCrowd n={60} k={1} t={m.t} s={11} />
          <MapLabel at={[29.4, 23.1]} text="EGYPT" size={60} k={1} hit={eg} />
        </Map>
        {m.t >= pa && m.t < ev + 8 ? <Roller x={wx} y0={360} y1={1340} dir={1} /> : null}
        {m.t >= ev + 6 && m.t < eg + 16 ? <Roller x={ex} y0={360} y1={1340} dir={-1} /> : null}
      </View>
    </Stage>
  );
};
export default Turn;
