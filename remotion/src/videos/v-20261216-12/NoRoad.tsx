// "The Darién has no road at all, just swamp and rainforest, so nothing on wheels gets through."
// Inside the Darién at street height: the asphalt crumbles to an end under a ROAD ENDS sign ("road"), brown swamp water
// spreads and ripples across the path ("swamp"), tall trees rise and close over the way ("rainforest"), and a truck rolls
// up, its wheels spinning and sinking into the mud ("wheels").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, rng } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { Tree, Truck } from "./props";

const NoRoad: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ro = m.at("road", 6), sw = m.at("swamp", 30), rf = m.at("rainforest", 48), wh = m.at("wheels", 80);
  const crumble = m.lerp([ro, ro + 16], [0, 1]);
  const water = m.lerp([sw, sw + 18], [0, 1]);
  const r = rng("darien-trees");
  const trees = Array.from({ length: 9 }, (_, i) => ({ x: 560 + i * 70 + r() * 40, y: 1230 + (i % 3) * 40, h: 420 + r() * 220, i }));
  const tx = m.lerp([wh - 20, wh + 4], [-150, 380]);
  const sink = m.lerp([wh + 4, wh + 30], [0, 14]);
  return (
    <Stage p={p} bg="#bfe3ee">
      <View zoom={(m.lerp([0, ro], [0.96, 1.0]) + m.lerp([sw, sw + 12], [0, 0.18]) - m.lerp([wh - 8, wh + 6], [0, 0.18])) + m.wave(97, 0.025)} cx={(m.lerp([sw, sw + 12], [540, 640])) + m.wave(64, 22)} cy={(m.lerp([sw, sw + 12], [1000, 1080])) + m.wave(81, 18, 1)}>
        {/* ground and the road coming in from the left */}
        <rect x={-300} y={1180} width={1700} height={900} fill="#6c8f3a" />
        <path d={`M -300 1260 L ${520 - 120 * crumble} 1260 L ${560 - 160 * crumble} 1380 L -300 1380 Z`} fill="#5a5e66" stroke={INK} strokeWidth={6} />
        <path d={`M -300 1320 L ${470 - 120 * crumble} 1320`} stroke="#f2e6a0" strokeWidth={8} strokeDasharray="40 30" />
        {crumble > 0 ? [0, 1, 2, 3].map((i) => <rect key={i} x={480 - 120 * crumble + i * 34} y={1270 + (i % 2) * 50 + 30 * crumble} width={26} height={20} fill="#5a5e66" stroke={INK} strokeWidth={3} transform={`rotate(${20 * i * crumble} ${490 + i * 34} 1280)`} />) : null}
        {/* the Darién on the horizon from frame 0: a dark tree line swaying, the place the road is heading into */}
        {Array.from({ length: 12 }, (_, i) => <Tree key={`bg${i}`} x={480 + i * 60} y={1185} h={150 + ((i * 37) % 50)} k={1} t={m.t} seed={i + 20} dark={1} />)}
        {/* the swamp */}
        <ellipse cx={720} cy={1330} rx={380 * water} ry={70 * water} fill="#7a6a3a" stroke={INK} strokeWidth={5} opacity={0.95} />
        {water > 0.5 ? [0, 1, 2].map((i) => <ellipse key={i} cx={680 + i * 90} cy={1325} rx={30 + ((m.t + i * 13) % 40)} ry={8 + ((m.t + i * 13) % 40) / 5} fill="none" stroke="#c9b67a" strokeWidth={3} opacity={1 - ((m.t + i * 13) % 40) / 40} />) : null}
        {/* the rainforest closing over the way */}
        {trees.map((t) => <Tree key={t.i} x={t.x} y={t.y} h={t.h} k={(m.t - rf - t.i * 2) / 10} t={m.t} seed={t.i} />)}
        <Sign x={420} y={1200} text="ROAD ENDS" h={100} pole={160} k={m.pop(ro)} hit={wh} />
        <Truck x={tx} y={1290 + sink} s={2.2} wheel={m.t * 30} bump={m.t > wh ? Math.sin(m.t * 1.3) * 3 : 0} sink={sink * 0.5} />
        {/* "wheels": the wheels spin in the mud and throw clods back in arcs while the truck goes nowhere */}
        {m.t > wh + 4 ? Array.from({ length: 10 }, (_, i) => {
          const life = ((m.t - wh - 4 + i * 4) % 22) / 22;
          const wx = tx + (i % 2 ? -75 : 80);
          return <circle key={`mud${i}`} cx={wx - 260 * life - (i % 3) * 30} cy={1300 + sink - 380 * life + 360 * life * life} r={14 + (i % 3) * 5} fill="#8a6a3a" stroke={INK} strokeWidth={3} opacity={Math.min(1, 3 * (1 - life))} />;
        }) : null}
      </View>
    </Stage>
  );
};
export default NoRoad;
