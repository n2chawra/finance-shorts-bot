// Turn: "But the ice isn't what pushes that copper apart. The water ahead of it is,"
// "ice" a red X stamps on the ice plug; "pushes" the push arrow from the ice fades away; "copper" the copper by the faucet
// bows outward; "apart" the camera pushes in on the bulge as it glows hot red; "water" the trapped water darkens, the gauge
// level jumps; "ahead" fat arrows in the water press out against the copper above and below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, Stamp, View, motion } from "../../flat/kit";
import { BX, CopperPipe, Faucet, GX, Gauge, PY, PushArrows, Wall, cam } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ice = m.at("ice", 15), pushes = m.at("pushes", 38), copper = m.at("copper", 59), apart = m.at("apart", 71), water = m.at("water", 97), ahead = m.at("ahead", 107);
  const c = cam(m, [{ f: 0, z: 1.18, cx: 560, cy: PY - 120 }, { f: copper, z: 1.27, cx: BX - 20, cy: PY - 80 }], 44);
  const iceX = 470 + 8 * m.lerp([0, m.end], [0, 1]);
  const arrows = 1 - m.lerp([pushes, pushes + 10], [0, 1]);
  return (
    <Stage p={p} bg="#2a3552">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Wall t={f} frost={0.95}>
          <CopperPipe t={f} ice={iceX} seal={1} press={0.85 + 0.15 * m.lerp([water, water + 8], [0, 1])}
            strain={m.lerp([copper, copper + 10], [0, 1])} bulge={0.25 + 0.45 * m.lerp([copper, apart + 10], [0, 1]) + 0.15 * m.lerp([ahead, m.end], [0, 1]) + 0.02 * Math.sin(f / 4)} />
          <Glow x={BX} y={PY - 60} r={190} ry={130} color="#ff5a3d" o={0.55 * m.lerp([apart, apart + 10], [0, 1]) + 0.2 * m.pulse(ahead + 6, 10)} />
          {arrows > 0.01 ? <PushArrows k={arrows} from={iceX} /> : null}
          {f >= ahead ? <PushArrows k={m.lerp([ahead, ahead + 10], [0, 1])} from={iceX} along={false} out hit={ahead + 14} /> : null}
          <Alive x={GX} y={PY - 90} hit={water}><Gauge k={0.32 + 0.3 * m.lerp([water, water + 10], [0, 1])} t={f} /></Alive>
          <Faucet t={f} lock={1} />
          <Stamp x={260} y={PY - 220} text="X" k={m.pop(ice)} hit={pushes} size={100} out={apart} />
        </Wall>
      </View>
    </Stage>
  );
};
export default Turn;
