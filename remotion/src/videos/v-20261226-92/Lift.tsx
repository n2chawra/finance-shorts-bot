// Lift: "and the shell rises out of its hole, a pool that usually has to be torn out."
// The empty shell alone against the up-arrows: "shell" it shudders; "rises" it lifts out of the ground, soil sliding off
// its sides and the lawn tearing; "hole" the camera finds the empty, flooded hole under it; "pool" a TEAR OUT stamp
// slams on the lifted shell; "torn" cracks run across its wall.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Stamp, View, motion } from "../../flat/kit";
import { Crumbs, EmptyFloor, PW, PX, PY, DS, Ripples, TornLawn, UpArrows, Yard, cam } from "./props";

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const usually = m.at("usually", 50), shell = m.at("shell", 4), rises = m.at("rises", 12), hole = m.at("hole", 28), pool = m.at("pool", 40), torn = m.at("torn", 62);
  const c = cam(m, [{ f: 0, z: 1.1, cx: 540, cy: 960 }, { f: rises, z: 0.95, cx: 540, cy: 820 }, { f: hole, z: 1.1, cx: 540, cy: 1000 }]);
  const lift = -6 * m.lerp([rises - 5, rises], [0, 1]) + 226 * m.lerp([rises, rises + 40], [0, 1]) + (f >= shell && f < rises ? 4 * Math.sin(f * 1.7) : 0) + 5 * Math.sin(f / 8) * m.lerp([rises + 30, rises + 40], [0, 1]);
  const tilt = 2 * m.lerp([rises + 10, rises + 40], [0, 1]) + 3 * m.lerp([pool, pool + 14], [0, 1]);
  const crack = m.lerp([torn, torn + 12], [0, 1]);
  return (
    <Stage p={p} bg="#a8dcf5">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Yard t={f} table={PY + 120} wet={0.6} pool={{ water: 0, lift, tilt, plaster: "#d3ecf5", children: <EmptyFloor t={f} /> }}>
          <UpArrows k={1} big={1.2 + 0.15 * m.lerp([rises, rises + 10], [0, 1])} lift={lift} hit={rises} />
          <Crumbs t={f} k={m.lerp([rises, rises + 10], [0.2, 1])} lift={lift} n={18} />
          <Ripples t={f} k={m.lerp([hole, hole + 8], [0, 1])} y={PY + 120} />
        </Yard>
        <TornLawn k={m.lerp([rises, rises + 20], [0, 1])} />
        {crack > 0 ? <path d={`M${PX + 30},${PY + 60 - lift} l60,40 l-30,50 l70,60 l-20,40`} pathLength={1} fill="none" stroke="#1d1a2b" strokeWidth={7} strokeDasharray={`${crack} 2`} /> : null}
        {crack > 0 ? <path d={`M${PX + PW - 40},${PY + 40 - lift} l-50,60 l40,50 l-60,70`} pathLength={1} fill="none" stroke="#1d1a2b" strokeWidth={7} strokeDasharray={`${crack} 2`} /> : null}
        <Stamp x={PX + PW * 0.5} y={PY + DS * 0.4 - lift} text="TEAR OUT" k={m.pop(usually)} hit={torn} rot={-7} size={70} />
      </View>
    </Stage>
  );
};
export default Lift;
