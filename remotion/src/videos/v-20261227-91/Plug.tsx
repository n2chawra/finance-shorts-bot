// Plug: "so it grows into a solid plug that seals the pipe."
// Close on the ice by the cold end: "grows" it thickens in from the copper wall, rime spreading on the outside; "solid"
// the last channel of water through its middle narrows, dashes squeezing through; "plug" the channel pinches shut, a
// white solid plug with a crack of frost; "seals" a STOP stamp slams on it; "pipe" the camera eases back along the sealed
// pipe to the water beyond it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Stamp, View, motion } from "../../flat/kit";
import { CopperPipe, Faucet, PY, Wall, WATER, cam } from "./props";

const Plug: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const grows = m.at("grows", 9), solid = m.at("solid", 32), plug = m.at("plug", 45), seals = m.at("seals", 63), pipe = m.at("pipe", 79);
  const c = cam(m, [{ f: 0, z: 1.26, cx: 240, cy: PY - 80 }, { f: pipe - 10, z: 1.05, cx: 480, cy: PY - 60 }], 44);
  const seal = 0.8 + 0.14 * m.lerp([grows, solid + 8], [0, 1]) + 0.06 * m.lerp([plug - 4, plug + 4], [0, 1]);
  const iceX = 260 + 124 * m.lerp([grows, seals], [0, 1]);
  const squeezing = seal < 0.99 ? 1 : 0;
  return (
    <Stage p={p} bg="#2a3552">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Wall t={f} frost={0.95}>
          <CopperPipe t={f} ice={iceX} seal={seal} press={0.2} flow={0.5} />
          {/* water squeezing through the last channel in the ice */}
          {squeezing ? Array.from({ length: 4 }, (_, i) => {
            const x = -120 + ((i * 110 + f * 9) % Math.max(80, iceX + 120));
            return <rect key={i} x={x} y={PY - 5} width={44} height={10} rx={5} fill="#ffffff" opacity={0.8} />;
          }) : null}
          {/* the moment it closes: a white flash along the plug's middle */}
          <rect x={-140} y={PY - 10} width={iceX + 140} height={20} fill="#ffffff" opacity={0.9 * m.pulse(plug + 3, 7)} />
          <circle cx={iceX} cy={PY} r={50 * m.pulse(plug + 3, 7)} fill={WATER} opacity={0.4} />
          <Faucet t={f} />
          <Stamp x={150} y={PY - 230} text="STOP" k={m.pop(seals)} hit={pipe} size={84} color="#2a7fe0" />
        </Wall>
      </View>
    </Stage>
  );
};
export default Plug;
