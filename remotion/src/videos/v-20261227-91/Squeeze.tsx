// Squeeze: "and the plug keeps growing toward it."
// "plug" the ice front edges forward into the trapped water, crystals forming at its face; "keeps" a fat push arrow
// forms ahead of it; "growing" the ice slides further, the blue stretch shorter, the water darker; "toward" the arrow
// punches at the copper by the faucet and the copper there starts to bow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CopperPipe, Faucet, PY, PushArrows, Wall, cam } from "./props";

const Squeeze: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const plug = m.at("plug", 9), keeps = m.at("keeps", 18), toward = m.at("toward", 39);
  const c = cam(m, [{ f: 0, z: 1.1, cx: 620, cy: PY - 220 }, { f: plug, z: 1.18, cx: 560, cy: PY - 120 }], 50);
  const iceX = 384 + 96 * m.lerp([plug, m.end], [0, 1], (x) => x);
  return (
    <Stage p={p} bg="#2a3552">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Wall t={f} frost={0.95}>
          <CopperPipe t={f} ice={iceX} seal={1} press={0.6 + 0.35 * m.lerp([keeps, m.end], [0, 1])} bulge={0.25 * m.lerp([toward, m.end], [0, 1])} />
          {/* fresh crystals flashing on the ice's face as it grows */}
          {[0, 1, 2].map((i) => <circle key={i} cx={iceX - 4} cy={PY - 36 + i * 36} r={10 + 8 * Math.abs(Math.sin(f / 4 + i))} fill="#ffffff" opacity={0.85} />)}
          <PushArrows k={m.lerp([keeps, keeps + 8], [0, 1])} from={iceX} hit={toward} />
          <Faucet t={f} lock={1} />
        </Wall>
      </View>
    </Stage>
  );
};
export default Squeeze;
