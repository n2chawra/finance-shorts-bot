// Loop: "और रोज़ की तरह, आज भी, बांग्लादेश से बांग्लादेश…" The ground plan pulls back to the hook's framing: on
// "रोज़" the walkers set off again across the strip; on "आज" morning light washes over; on "बांग्लादेश" the pocket
// traces bright again, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { BD, Near, Plan, STRIP, Tag } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ro = m.at("o0", 4), aa = m.at("o1", 22), ba = m.at("o2", 36), b2 = m.at("o3", 50);
  const mx = (STRIP.x0 + STRIP.x1) / 2, my = (STRIP.y0 + STRIP.y1) / 2;
  // from the payoff's close framing the camera pulls back, eased, to the hook's first frame (the loop point)
  const back = m.lerp([0, aa + 14], [0, 1]);
  const wash = m.lerp([aa - 2, aa + 40], [0, 1], (x) => x);
  return (
    <Stage p={p} bg="#cfe3a0" vignette={0.3}>
      <View zoom={1.1 - 0.1 * back} cx={mx + 30 + (560 - mx - 30) * back} cy={890 - 10 * back}>
        <Near s={1.4 - 0.4 * back} cx={mx} cy={my}>
          <Plan t={m.t} tint={1 - m.lerp([0, aa + 34], [0, 1])} walk={Math.max(0.35, m.lerp([ro, ro + 10], [0.35, 1]))} walkS={1.7} q={1} trace={m.lerp([ba - 2, ba + 16], [0, 1])} glow={0.5 * m.pulse(b2 + 4, 10)} />
          {/* morning light sweeping over the fields on "आज" */}
          {wash > 0 && wash < 1 ? <rect x={-900 + 2600 * wash} y={-400} width={520} height={2800} fill="#fff4c8" opacity={0.28 * Math.sin(Math.PI * wash)} transform={`rotate(-18 540 960)`} /> : null}
        </Near>
        <Alive x={470} y={470} hit={ba + 6}><Tag x={470} y={470} k={m.pop(ba, 10)} text="बांग्लादेश" bg={BD} fg="#ffffff" size={56} /></Alive>
        <Alive x={860} y={1150} hit={b2 + 6}><Tag x={860} y={1150} k={m.pop(b2, 10)} text="बांग्लादेश" bg={BD} fg="#ffffff" size={56} /></Alive>
      </View>
    </Stage>
  );
};
export default Loop;
