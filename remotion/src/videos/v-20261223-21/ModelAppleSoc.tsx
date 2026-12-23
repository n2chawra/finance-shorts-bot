// Turntable: the Apple-silicon package (M5 layout: die with CPU, GPU and Neural Engine blocks, two LPDDR packages on the
// same substrate). Frame 0 closed under its lid, 1-3 with the lid off, then two close-ups: the die's core blocks lit, and the
// memory packages with the wiring to the die.
import React from "react";
import { useCurrentFrame } from "remotion";
import { ModelTurntable } from "../../three/daylight/turntable";
import { AppleSoc, UNI } from "../../three/Unified";

const ModelAppleSoc: React.FC = () => {
  const f = useCurrentFrame();
  const close = f >= 4;
  return (
    <ModelTurntable size={[4.4, 0.6, 3.2]}
      close={[{ look: [UNI.pt.die[0], UNI.tileTop, -0.2], from: [-0.9, 2.3, 2.1] }, { look: [UNI.mem.x - 0.3, UNI.memTop, 0], from: [3.6, 1.6, 1.9] }]}>
      <AppleSoc lid={f === 0 ? 0 : 1} cpuLit={0.8} gpuLit={0.8} neLit={0.8} memLit={f === 5 ? 1 : 0.5} f={f} />
    </ModelTurntable>
  );
};
export default ModelAppleSoc;
