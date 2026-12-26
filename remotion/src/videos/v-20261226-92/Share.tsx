// Share: "So when a neighbor empties their pool, that little valve helps keep it in the yard."
// Next door at dusk: "neighbor" a neighbor walks out with a drain pump; "empties" the pump runs and the pool's level
// sinks; "little" the camera dips to the valve, its flap lifting a crack; "yard" the shell stays put, the yard calm.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Block, FlowArrow, INK, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { EmptyFloor, PY, UpArrows, Yard, cam, pg } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pool = m.at("pool", 24), keep = m.at("keep", 54), neighbor = m.at("neighbor", 4), empties = m.at("empties", 14), little = m.at("little", 40), yard = m.at("yard", 60);
  const c = cam(m, [{ f: 0, z: 1.1, cx: 420, cy: 760 }, { f: pool, z: 1.05, cx: 540, cy: 900 }, { f: little, z: 1.3, cx: 800, cy: 1100 }, { f: yard, z: 1.0, cx: 540, cy: 900 }]);
  const walk = m.lerp([neighbor - 6, neighbor + 20], [0, 1]);
  const water = 1 - 0.85 * m.lerp([empties, yard + 10], [0, 1]);
  return (
    <Stage p={p} bg="#f2b38a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} sky="#f2b38a" night={1} table={PY + 140} wet={0.5} pool={{ water, valve: 0.25 * m.lerp([little, little + 8], [0, 1]) + 0.3 * m.lerp([keep, keep + 8], [0, 1]), inflow: 0.4 * m.lerp([little, little + 8], [0, 1]), glowValve: m.lerp([little, little + 8], [0, 1]), children: <EmptyFloor t={f} k={m.lerp([little - 10, little], [0, 1])} /> }}>
          <UpArrows k={m.lerp([empties + 10, little], [0, 1])} big={0.9} hit={keep} />
          <FlowArrow from={[pg.valve[0], pg.valve[1] + 160]} to={[pg.valve[0], pg.valve[1] + 20]} k={m.lerp([little, little + 8], [0, 1])} width={34} color="#7fd0ff" speed={2} hit={keep} />
        </Yard>
        <Alive x={5} y={PY - 20} hit={empties}><Block x={-60} y={PY - 100} w={130} h={80} fill="#3e6fb0" r={10} shadow="right" sw={5} /></Alive>
        {f >= empties ? <path d={`M-60,${PY - 70} q-70,10 -110,90`} fill="none" stroke="#3fa9f5" strokeWidth={18} strokeLinecap="round" strokeDasharray="28 12" strokeDashoffset={-f * 6} /> : null}
        <path d={`M70,${PY - 60} Q150,${PY - 40} 140,${PY + 140 + 160 * (1 - water)}`} fill="none" stroke={INK} strokeWidth={22} />
        <path d={`M70,${PY - 60} Q150,${PY - 40} 140,${PY + 140 + 160 * (1 - water)}`} fill="none" stroke="#2c2c2c" strokeWidth={12} />
        <circle cx={5} cy={PY - 60} r={18} fill={f >= empties ? "#7cff8a" : "#2c3550"} stroke={INK} strokeWidth={4} />
        <Char x={-80 + 420 * walk} y={PY - 18} s={120} skin="#f2c9a8" top="#d0503c" pants="#34507a" shoes="#3a3a3a" hair="side" hairColor="#7a5230" outfit="tee" blink face={f < yard ? "neutral" : "happy"} look={f < little ? [1, 0] : [1, 1]} armR={f >= empties ? [60, 30] : [12, 8]} tilt={walk < 1 ? 3 * Math.sin(f / 3) : 0} />
      </View>
    </Stage>
  );
};
export default Share;
