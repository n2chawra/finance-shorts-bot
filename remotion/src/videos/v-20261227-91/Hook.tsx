// Hook: "Frozen pipes usually split where there's almost no ice."
// Frame 0: close on the big copper pipe, its clear stretch already swelling and rippling beside the white ice plug.
// "frozen" frost crackles white along the iced copper; "pipes" the bulge keeps swelling, the gauge climbing; "split" a
// crack tears open along the bulge's top, beads of water spit out and the pipe shudders; then the camera eases back and on "ice" an ICE tag drops on
// the plug, far from the crack, a ring held round the crack.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Ring, Stage, Tag, View, motion } from "../../flat/kit";
import { BX, CopperPipe, Faucet, GX, Gauge, PY, Wall, cam } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const frozen = m.at("frozen", 15), pipes = m.at("pipes", 28), split = m.at("split", 54), ice = m.at("ice", 99);
  const back = m.at("almost", split + 24) - 4;
  const c = cam(m, [{ f: 0, z: 1.3, cx: BX - 40, cy: PY - 40 }, { f: back, z: 1.02, cx: 470, cy: PY - 20 }], 42);
  const bulge = 0.35 + 0.2 * m.lerp([0, pipes], [0, 1]) + 0.3 * m.lerp([pipes, split + 8], [0, 1]) + 0.03 * Math.sin(f / 4);
  const crack = m.lerp([split - 2, split + 10], [0, 0.6]);
  const shake = f >= split && f < split + 10 ? 5 * Math.sin(f * 2.4) * (1 - (f - split) / 10) : 0;
  return (
    <Stage p={p} bg="#2a3552">
      <View zoom={c.zoom} cx={c.cx + shake} cy={c.cy}>
        <Wall t={f} frost={0.6 + 0.35 * m.lerp([frozen, frozen + 14], [0, 1])}>
          <CopperPipe t={f} ice={410 + 8 * m.lerp([0, m.end], [0, 1])} bulge={bulge} crack={crack} split={0.07 * m.lerp([split + 2, split + 12], [0, 1])} strain={m.lerp([pipes, pipes + 10], [0, 1])}
            press={0.55 + 0.4 * m.lerp([0, split], [0, 1])} rime={0.35 + 0.65 * m.lerp([frozen, frozen + 12], [0, 1])}
            glow={0.6 * m.pulse(frozen + 5, 8)} />
          <Alive x={GX} y={PY - 90} hit={split}><Gauge k={0.3 + 0.04 * Math.sin(f / 9)} t={f} /></Alive>
          {/* frost crackling along the ice on "frozen": sparkles running from the cold end to the plug's face */}
          {[0, 1, 2, 3, 4].map((i) => {
            const u = m.lerp([frozen + i * 3, frozen + i * 3 + 14], [0, 1]);
            if (u <= 0 || u >= 1) return null;
            const x = -100 + 500 * u, y = PY + (i % 2 ? -40 : 30);
            return <path key={i} d={`M${x},${y - 22} L${x + 6},${y - 6} L${x + 22},${y} L${x + 6},${y + 6} L${x},${y + 22} L${x - 6},${y + 6} L${x - 22},${y} L${x - 6},${y - 6} Z`} fill="#ffffff" opacity={1 - u * 0.5} />;
          })}
          <Faucet t={f} />
          <Ring x={BX + 20} y={PY - 150} r={130} ry={64} k={m.lerp([split + 6, split + 20], [0, 1])} color="#ff5a3d" hit={ice} />
          <Tag x={40} y={PY - 270} w={280} h={124} text="ICE" k={m.pop(ice)} bg="#eef9ff" />
        </Wall>
      </View>
    </Stage>
  );
};
export default Hook;
