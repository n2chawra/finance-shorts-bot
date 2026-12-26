// Drain: "But once it's emptied for cleaning, the push has nothing left to fight,"
// "once" a pump at the pool's edge switches on, its hose gushing; "emptied" the water level sinks fast, the down-arrows
// shrinking with it; "cleaning" a person scrubs the bare wall with a brush on a pole; "push" the up-arrows under the
// floor grow; "fight" the last down-arrow is gone.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, Limb, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { DownArrows, PY, UpArrows, Yard, cam } from "./props";

const Drain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nothing = m.at("nothing", 48), once = m.at("once", 4), emptied = m.at("emptied", 12), cleaning = m.at("cleaning", 26), push = m.at("push", 40), fight = m.at("fight", 56);
  const c = cam(m, [{ f: 0, z: 1.2, cx: 360, cy: 780 }, { f: emptied, z: 1.0, cx: 540, cy: 900 }, { f: push, z: 1.15, cx: 600, cy: 1060 }]);
  const water = 1 - m.lerp([emptied, fight + 4], [0, 1]);
  const scrub = Math.sin(f / 4) * 14 * m.lerp([cleaning, cleaning + 6], [0, 1]);
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} table={PY + 120} wet={0.6} pool={{ water, lift: 5 * m.lerp([fight, fight + 10], [0, 1]) + 1.5 * Math.sin(f / 3) * m.lerp([fight, fight + 6], [0, 1]) }}>
          <UpArrows k={1} big={0.65 + 0.6 * m.lerp([push, push + 12], [0, 1]) + 0.1 * m.pulse(fight + 4, 6)} hit={fight} />
          <DownArrows k={water * (1 - m.lerp([nothing, nothing + 8], [0, 1]))} big={0.4 + 0.6 * water} />
        </Yard>
        {/* the pump and its hose */}
        <Block x={-40} y={PY - 110} w={150} h={90} fill="#3e6fb0" r={10} shadow="right" sw={5} />
        <circle cx={35} cy={PY - 65} r={22} fill={f >= once ? "#7cff8a" : "#2c3550"} stroke={INK} strokeWidth={4} />
        <path d={`M110,${PY - 60} Q180,${PY - 40} 160,${PY + 120}`} fill="none" stroke={INK} strokeWidth={24} />
        <path d={`M110,${PY - 60} Q180,${PY - 40} 160,${PY + 120}`} fill="none" stroke="#2c2c2c" strokeWidth={14} />
        {f >= once ? <path d={`M-40,${PY - 70} q-80,10 -120,90`} fill="none" stroke="#3fa9f5" strokeWidth={20} strokeLinecap="round" strokeDasharray="30 12" strokeDashoffset={-f * 6} /> : null}
        {/* the person cleaning the wall */}
        <g opacity={m.lerp([cleaning - 8, cleaning], [0, 1])}>
          <Char x={420} y={PY - 18} s={110} who="rohan" face="neutral" look={[1, 1]} armR={[120, 40]} armL={[100, 40]} />
          <Limb a={[470, PY - 210]} b={[620 + scrub, PY + 180]} w={10} color="#d9b27a" sw={3} />
          <Block x={590 + scrub} y={PY + 170} w={70} h={30} fill="#ffd84a" r={8} shadow={false} sw={4} />
        </g>
      </View>
    </Stage>
  );
};
export default Drain;
