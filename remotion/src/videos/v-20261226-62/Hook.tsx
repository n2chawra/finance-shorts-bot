// Hook: "बांग्लादेश से बांग्लादेश, पर रास्ता भारत की ज़मीन पर।" Frame 0: the ground plan by the Teesta, the green
// Dahagram pocket in the middle, mainland Bangladesh beyond, walkers already on the road between them and a big "?"
// on it. The pocket traces on the first "बांग्लादेश", the mainland's flag pulses on the second, the camera pushes onto
// the road on "रास्ता", and all the land around lights saffron as India on "ज़मीन".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, FlowArrow } from "../../flat/life";
import { BD, GOLD, Plan, SAFFRON, STRIP, Tag } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const b1 = m.at("h0", 14), b2 = m.at("h1", 36), ra = m.at("h2", 58), za = m.at("h3", 80);
  const mx = (STRIP.x0 + STRIP.x1) / 2, my = (STRIP.y0 + STRIP.y1) / 2;
  // frame 0 is already moving: a slow drift in, then on "रास्ता" the camera pushes onto the road and holds
  const push = m.lerp([ra - 4, ra + 20], [0, 1]);
  const zoom = 1.0 + m.lerp([0, ra - 4], [0, 0.06], (x) => x) + 0.24 * push + m.wave(70, 0.006);
  return (
    <Stage p={p} bg="#cfe3a0" vignette={0.3}>
      <View zoom={zoom} cx={560 + (mx - 560) * push} cy={880 + (my - 880) * push}>
        <Plan t={m.t} trace={m.lerp([0, b1 + 14], [0.05, 1])} tint={0.75 + 0.25 * m.lerp([za - 2, za + 14], [0, 1])} walk={1} walkS={1.7} q={1} glow={Math.max(m.pulse(ra + 4, 10), m.lerp([za, za + 12], [0, 1]))} />
        {/* "रास्ता": the way from the pocket, over the Indian strip, to the mainland */}
        <FlowArrow from={[455, 745]} to={[825, 1215]} k={m.lerp([ra - 2, ra + 12], [0, 1])} width={20} color={GOLD} seed="route" hit={za} />
        <Alive x={470} y={470} hit={b1 + 2}><Tag x={470} y={470} k={1} text="बांग्लादेश" bg={BD} fg="#ffffff" size={56} /></Alive>
        <Alive x={860} y={1150} hit={b2 + 2}><Tag x={860} y={1150} k={1} text="बांग्लादेश" bg={BD} fg="#ffffff" size={56} /></Alive>
        <Alive x={430} y={1010} hit={za + 8}><Tag x={430} y={1010} k={1} text="भारत" bg={SAFFRON} fg="#ffffff" size={64} /></Alive>
      </View>
    </Stage>
  );
};
export default Hook;
