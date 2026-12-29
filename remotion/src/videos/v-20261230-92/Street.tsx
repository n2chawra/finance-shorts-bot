// Street: "then under the lawn into the main below the street, where the whole block's water runs."
// The ground cut from the house's basement wall to the street: "lawn" the front lawn lifts off like a lid and the
// copper service line runs out through the soil; "main" the big main under the street turns blue with water; "street" a
// car rolls over it; "block's" more service lines branch off it toward the neighbours' houses.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { StreetMain } from "../../flat/home/tower";
import { cam } from "./props";

const Street: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const la = m.at("lawn", 6), ma = m.at("main", 22), st = m.at("street", 38), bl = m.at("block's", 54);
  const c = cam(m, [{ f: 0, z: 1.2, cx: 380, cy: 820 }, { f: ma, z: 1.0, cx: 600, cy: 900 }, { f: bl, z: 0.95, cx: 700, cy: 860 }], 32);
  return (
    <Stage p={p} bg="#6d7fb6">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
          <StreetMain t={f} lift={m.lerp([la, la + 20], [0, 1])} service={m.lerp([la, la + 10], [0, 1])} main={m.lerp([ma, ma + 10], [0, 1])}
            car={m.lerp([st, st + 60], [0, 1])} branch={m.lerp([bl, bl + 16], [0, 1])} />
        <Alive x={640} y={930} hit={la}><rect x={618} y={908} width={44} height={44} rx={6} fill="#e0b54a" stroke={INK} strokeWidth={4} /></Alive>
      </View>
    </Stage>
  );
};
export default Street;
