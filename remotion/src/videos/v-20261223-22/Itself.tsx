// Itself: "No motor pulls it down. The blade drags itself under with its own spin, the cleverest trick here."
// The hook's shot, low and close on the tabletop, the blade stopped dead, the nicked hot dog against it, the "?" over the
// slot. "motor": a motor sign under the table flashes and is crossed out. "down": the blade starts down into the slot.
// "drags": spin arrows race round its rim as it sinks. "under": the teeth slide into the slot. "spin" (extreme on the
// slot mouth): the arrows glow brightest at the last teeth slipping under. "cleverest" (medium on the slot): the "?"
// lights big over the dark slot.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, HotDog, Label3D, TableSaw, TECH } from "../../three/index";
import { Arrow, Ask, camKeys, centre, HOTDOG_Y, keys, k01, MotorCross, RecTag, SHOP, ShopStage, SpinArrows, TOP, TOUCH_X } from "./props";

const Itself: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const motor = m.at("motor", 17);
  const down = m.at("down", 37);
  const drags = m.at("drags", 72);
  const under = m.at("under", 95);
  const spin = m.at("spin", 116);
  const cleverest = m.at("cleverest", 134);
  const drop = keys(f, [[down, 0], [drags, 0.4], [under, 0.78], [spin, 0.93], [cleverest, 1]]);
  const c = centre(drop);
  // the blade rolls a little as it goes (its own spin), never spinning freely
  const angle = 0.6 * drop;
  return (
    <ShopStage f={f} overlay={<><RecTag /><MotorCross f={f} at={motor} out={down + 20} scale={1.5} y={1230} /></>}>
      <Camera3D keys={camKeys(p, SHOP)} seed="v2322-itself" drift={0.004} />
      <Focus at={f < under ? [0.03, 0.89, 0] : [0.01, 0.868, 0]} range={0.35} />
      <TableSaw drop={drop} blade={angle} brake={1} f={f} hit={[down, under]} />
      <SpinArrows c={c} r={0.15} f={f} k={k01(f, drags - 4, 10) * (1 - k01(f, cleverest + 10, 12))} speed={0.05 + 0.08 * k01(f, drags, 12)} bright={0.4 + 0.6 * k01(f, spin, 8)} />
      {/* its own spin is what pulls: a heavy amber arrow at the axle pointing down, on "drags", gone once it is under */}
      <Arrow at={[c[0], c[1] + 0.29, -0.03]} dir={[0, -1]} len={0.09} k={k01(f, drags, 12, Easing.out(Easing.back(1.4))) * (1 - k01(f, cleverest, 10))} color={TECH.amber} r={0.007} />
      <Label3D at={[0.0, TOP + 0.02, 0]} offset={[0.12, 0.1, -0.03]} text="ITS OWN SPIN" start={drags + 4} end={cleverest + 6} px={56} color={TECH.cyan} />
      <HotDog position={[TOUCH_X, HOTDOG_Y, 0]} rotation-y={Math.PI / 2} nick={0.4} />
      <Ask at={[0.0, 0.95, 0]} start={0} px={90 + Math.round(40 * k01(f, cleverest, 8))} />
    </ShopStage>
  );
};
export default Itself;
