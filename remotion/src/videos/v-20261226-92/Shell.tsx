// Shell: "The lawn peels back: a concrete tub in wet dirt, with a hole in its floor, on purpose."
// Frame 0 the back yard is whole: lawn and dirt over everything. "lawn" the lawn and the dirt in front of us peel down
// like a rolled-up rug, revealing the shell in its hole; "tub" a CONCRETE TUB tag lands on its wall; "dirt" the soil
// darkens wet and beads of water glint in it; "hole" the camera pushes onto the deep-end floor, a ring round the hole;
// "purpose" the ? hops over it, unanswered.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Ring, Stage, Tag, View, motion, rng } from "../../flat/kit";
import { Soil } from "../../flat/house";
import { PX, PY, Query, Yard, cam, pg } from "./props";

const Shell: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const concrete = m.at("concrete", 18), lawn = m.at("lawn", 2), tub = m.at("tub", 24), dirt = m.at("dirt", 40), hole = m.at("hole", 60), purpose = m.at("purpose", 80);
  const c = cam(m, [{ f: 0, z: 1.05, cx: 540, cy: 900 }, { f: tub, z: 1.1, cx: 520, cy: 980 }, { f: hole, z: 1.3, cx: 760, cy: 1080 }], 22);
  const peel = m.lerp([lawn, lawn + 30], [0, 1]);
  const yP = PY - 22 + (1950 - PY) * peel;                 // the roll's line, moving down the cut
  const roll = 44 * (1 - 0.3 * peel) + 18;                 // the rolled-up rug gets fatter as it gathers
  const wet = m.lerp([dirt, dirt + 14], [0, 1]);
  const [vx, vy] = pg.valve;
  const R = rng("wet92");
  const beads = Array.from({ length: 22 }, () => ({ x: -100 + R() * 1300, y: PY + 40 + R() * 900, ph: R() * 40 }));
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} wet={0.7 * wet} pool={{ water: 0, lift: 30 * (1 - m.pop(concrete)), plaster: "#d3ecf5" }} />
        {/* wet glints in the dirt */}
        {wet > 0.01 ? beads.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r={6 + 3 * Math.sin((f + b.ph) / 6)} fill="#bfe6ff" stroke={INK} strokeWidth={2} opacity={wet * (0.5 + 0.4 * Math.sin((f + b.ph) / 6))} data-probe="skip" />
        )) : null}
        {/* the front of the yard (lawn and dirt) rolling down off the cut like a rug */}
        {peel < 0.999 ? (
          <g>
            <defs><clipPath id="cover92"><rect x={-700} y={yP} width={2500} height={2200} /></clipPath></defs>
            <g clipPath="url(#cover92)"><Soil x={-600} y={PY} w={2300} h={1300} t={f} seed="y92cover" /></g>
            {peel > 0.005 ? (
              <g>
                <rect x={-700} y={yP + roll * 0.6} width={2500} height={26} fill={INK} opacity={0.25} />
                <rect x={-700} y={yP - roll / 2} width={2500} height={roll} rx={roll / 2} fill="#6e4a2e" stroke={INK} strokeWidth={6} />
                <rect x={-700} y={yP - roll / 2 + 6} width={2500} height={roll * 0.42} rx={roll / 4} fill="#5daa4a" stroke={INK} strokeWidth={4} />
              </g>
            ) : null}
          </g>
        ) : null}
        <Tag x={PX + 180} y={PY + 150} w={420} h={90} text="CONCRETE TUB" k={m.pop(tub)} hit={dirt} out={hole - 6} bg="#ffffff" />
        <Ring x={vx} y={vy - 4} r={90} ry={56} k={m.lerp([hole, hole + 12], [0, 1])} color="#ffd84a" hit={purpose} />
        <path d={`M${vx - 40},${vy - 120} Q${vx - 10},${vy - 70} ${vx},${vy - 40}`} pathLength={1} fill="none" stroke="#ffd84a" strokeWidth={10} strokeLinecap="round" strokeDasharray={`${m.lerp([hole + 8, purpose], [0, 1])} 2`} />
        <Query k={m.pop(hole + 6)} t={f} />
      </View>
    </Stage>
  );
};
export default Shell;
