// Spill: "But pumps wear out. And the night one quits? The pit spills over."
// The basement as people see it, close on the lid: the pump hums under it; on "wear" it rattles and stops with a clunk (the
// lid stills, then lifts); on "night" the rain hammers the window; on "quits" water brims over round the lid; on "spills"
// it runs across the whole floor toward the shelves, and a man in a robe hurries in with a flashlight and lifts a box.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { SumpCorner, SumpLight, S } from "../../flat/home/sump";
import { FloodFloor } from "../../flat/home/effects";
import { Actor, ActorBeam } from "../../flat/home/acting";
import { cam } from "./props";

const Spill: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pumps = m.at("pumps", 4), wear = m.at("wear", 20), night = m.at("night", 44), quits = m.at("quits", 60), spills = m.at("spills", 90);
  const hum = 1 - m.lerp([wear, wear + 12], [0, 1]);
  const flood = m.lerp([quits, spills], [0, 0.25]);
  const sheet = m.lerp([spills - 4, m.end + 10], [0, 0.9]);
  const brim = m.lerp([quits - 6, quits + 6], [0, 1]);
  const walkIn = m.lerp([spills, spills + 30], [0, 1]);
  const man = { x: 1240 - 380 * walkIn, y: 1360, s: 170 };
  const lifting = m.lerp([spills + 30, spills + 50], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.26, cx: 540, cy: 1000 }, { f: night, z: 1.14, cx: 520, cy: 760 }, { f: spills, z: 1.0, cx: 600, cy: 960 }], 24);
  const shake = hum * 2 * Math.sin(f * 2.3) + 6 * m.pulse(wear + 12, 3);
  const pose = lifting > 0 ? "crouch" : "walk";
  return (
    <Stage p={p} bg="#141826">
      <View zoom={c.zoom} cx={c.cx + shake} cy={c.cy}>
        <SumpCorner t={f} hit={quits} rain={0.7 + 0.3 * m.lerp([night, night + 10], [0, 1])} lid={0.9 * hum + 2.4 * brim} spurt={0.9 * brim} well={brim} flood={flood} hours={3.1} />
        <FloodFloor y0={S.lid.y - 20} k={sheet} t={f} src={[S.lid.x, S.lid.y + 10]} reflect={{ x: 300, w: 220 }} />
        {walkIn > 0 ? <Actor x={man.x} y={man.y} s={man.s} pose={pose} p={pose === "crouch" ? lifting : undefined} t={f} dir={-1} hold="flashlight" beam={1} outfit="shirt" top="#7d5aa6" face="worried" look={[-1, 0.3]} /> : null}
        <SumpLight night={0.88} lamp={0} window={0.6} beam={walkIn > 0 ? [man.x - 160, man.y - 220] : undefined} />
        {walkIn > 0 ? <ActorBeam x={man.x} y={man.y} s={man.s} pose={pose} p={pose === "crouch" ? lifting : undefined} t={f} dir={-1} hold="flashlight" beam={1} /> : null}
      </View>
    </Stage>
  );
};
export default Spill;
