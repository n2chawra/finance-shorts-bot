// Wins: "While the pool is full, its weight wins."
// The pool as a tug of war: "pool" fat gold arrows of its water's weight press down inside it against the blue
// groundwater arrows under its floor; "full" the gold arrows swell; "weight" they glow; "wins" they shove down, the
// blue arrows are squashed back, the shell thuds a hair deeper into its hole and dust puffs from its corners.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, ImpactRing, INK, Stage, View, motion } from "../../flat/kit";
import { DD, DS, PW, PX, PY, UpArrows, Yard, cam } from "./props";

const Wins: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pool = m.at("pool", 4), full = m.at("full", 12), weight = m.at("weight", 22), wins = m.at("wins", 30);
  const c = cam(m, [{ f: 0, z: 1.05, cx: 540, cy: 960 }, { f: wins - 2, z: 1.15, cx: 560, cy: 1010 }], 20);
  const shove = m.lerp([wins, wins + 8], [0, 1]);
  const grow = m.lerp([pool, pool + 10], [0, 1]) * (0.75 + 0.35 * m.lerp([full, full + 10], [0, 1]));
  const glow = m.lerp([weight, weight + 8], [0, 1]);
  const thud = m.pulse(wins + 8, 8);
  const sink = 14 * shove - 4 * thud;
  const ring = m.lerp([wins + 6, wins + 22], [0, 1]);
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} table={PY + 120} wet={0.6} pool={{ water: 1, lift: -sink }}>
          <g transform={`translate(0 ${30 * shove})`}><UpArrows k={1} big={1 - 0.5 * shove} /></g>
        </Yard>
        {/* the weight of the water: three fat gold arrows pressing down inside the pool */}
        {[0.22, 0.52, 0.82].map((a, i) => {
          const x = PX + PW * a, floor = (a < 0.45 ? PY + DS : PY + DD) + sink - 40;
          return (
            <g key={i}>
              {glow > 0 ? <ellipse cx={x} cy={(PY + 60 + floor) / 2} rx={70} ry={(floor - PY) / 2} fill="#fff1a0" opacity={0.25 * glow} data-probe="skip" /> : null}
              <FlowArrow from={[x, PY + 50 + sink]} to={[x, floor]} k={Math.min(1, grow + 0.0 * i)} width={(56 + 22 * glow) * (1 + 0.08 * thud)} color="#ffd84a" hit={wins} />
            </g>
          );
        })}
        {/* dust puffing from the shell's bottom corners on the thud */}
        {ring > 0 && ring < 1 ? [[PX, PY + DS], [PX + PW, PY + DD]].map(([x, y], i) => (
          <g key={i}>
            <ImpactRing x={x!} y={y! + sink} r={80} p={ring} color="#e9dcc0" flat={0.35} width={8} />
            {[-1, 1].map((d) => <circle key={d} cx={x! + d * 60 * ring} cy={y! + sink - 30 * Math.sin(ring * Math.PI)} r={18 * (1 - ring) + 6} fill="#cbb79a" stroke={INK} strokeWidth={3} opacity={1 - ring} />)}
          </g>
        )) : null}
      </View>
    </Stage>
  );
};
export default Wins;
