// Hook: "रसगुल्ला किस स्टेट का है, सरकार के रजिस्टर में?" Frame 0: the east coast, West Bengal and Odisha lit side by
// side, a bowl of rasgulla between them; the bowl bobs on "रसगुल्ला", both states trace on "स्टेट", the GI register
// swings down on "सरकार" and punches on "रजिस्टर".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, Bowl, COLOUR, F, FillBeat, Register } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const rs = m.at("rasgulla", 2), st = m.at("state", 12), sr = m.at("sarkar", 30), rg = m.at("register", 40);
  return (
    <FillBeat p={p} before={[]} items={[]} keys={[[0, F.east]]}
      extra={() => ({
        "West Bengal": { fill: COLOUR["West Bengal"]!, k: 0.75, lift: 0.2 + 0.3 * m.pulse(st + 6, 12), trace: m.lerp([st, st + 20], [0, 1]) },
        Odisha: { fill: COLOUR.Odisha!, k: 0.75, lift: 0.2 + 0.3 * m.pulse(st + 10, 12), trace: m.lerp([st + 4, st + 24], [0, 1]) },
      })}
      children={() => <At at={[86.4, 21.6]}>{(x, y) => <Bowl x={x + 30} y={y + 40} s={1.15} hit={rs} t={m.t} />}</At>}
      over={() => <Register x={540} y={400} k={m.pop(sr - 4, 10)} hit={rg} />}
    />
  );
};
export default Hook;
