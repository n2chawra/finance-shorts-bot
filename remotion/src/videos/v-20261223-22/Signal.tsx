// Signal: "First it has to feel you. A tiny signal rides on the blade, and a hot dog, like skin, soaks it up."
// The same tabletop, the blade under the table and the "?" still over the slot. "feel": rewind (a flash), the blade back
// up and spinning, a fresh hot dog coming in. "signal": a blue glow sweeps round the blade's rim. "blade" (medium on the
// front): the ring pulses steadily and the signal gauge on the cabinet holds high. "hot" (close on the contact): the hot
// dog meets the teeth. "skin": a ghost finger appears beside it, then fades. "soaks" (medium on the blade): the glow
// drains into the hot dog, which glows blue, and the ring dims.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, HotDog, Label3D, TableSaw, TECH } from "../../three/index";
import { Ask, camKeys, centre, Flash, GhostHand, HOTDOG_Y, keys, k01, q, RecTag, SHOP, ShopStage, SignalArc, START_X, TOUCH_X } from "./props";

const Signal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const feel = m.at("feel", 42);
  const signal = m.at("signal", 73);
  const blade = m.at("blade", 105);
  const hot = m.at("hot", 129);
  const skin = m.at("skin", 153);
  const soaks = m.at("soaks", 161);
  const back = f >= feel;
  const drop = back ? 1 - k01(f, feel, 8) : 1;
  const sweep = k01(f, signal, 22, (x) => x);
  const drain = k01(f, soaks, 18);
  const ring = f < signal + 22 ? 0 : (0.85 + 0.15 * Math.sin((f - signal) * 0.35)) * (1 - 0.8 * drain);
  const dogX = back ? keys(f, [[feel, START_X + 0.05], [hot, TOUCH_X]], (x) => 1 - (1 - x) * (1 - x)) : TOUCH_X;
  const meter = back ? 0.78 + 0.03 * Math.sin(f * 0.5) * (f > blade ? 1 : 0) - 0.5 * drain : 0.1;
  return (
    <ShopStage f={f} overlay={<><RecTag /><Flash f={f} at={feel} /></>}>
      <Camera3D keys={camKeys(p, SHOP)} seed="v2322-signal" drift={0.004} />
      <Focus at={f < hot ? [0.07, 0.89, 0] : [TOUCH_X, 0.88, 0]} range={0.4} />
      <TableSaw drop={drop} blade={back ? f * 0.9 : 0} blur={back ? 1 : 0} bladeGlow={ring} brake={back ? 0 : 1} meter={meter} f={f} hit={[signal]} />
      <SignalArc c={centre(drop)} k={sweep} />
      <HotDog position={[dogX, HOTDOG_Y, 0]} rotation-y={Math.PI / 2} nick={back ? 0 : 0.4} f={f} hit={[hot, soaks]} />
      {/* the hot dog glowing blue as it soaks the signal up */}
      {drain > 0.02 && (
        <mesh position={[dogX, HOTDOG_Y + 0.011, 0]} rotation-x={Math.PI / 2} material={xrayGlow(drain)} userData={{ noClip: true }}>
          <capsuleGeometry args={[0.0125, 0.13, 6, 16]} />
        </mesh>
      )}
      <GhostHand at={[TOUCH_X + 0.03, HOTDOG_Y + 0.03, 0.08]} k={k01(f, skin, 6) * (1 - k01(f, soaks + 8, 12))} flex={0.2} rot={0.3} />
      <Ask at={[0.0, 0.95, 0]} start={0} end={feel} px={90} />
      <Label3D at={[0.0, 0.94, 0]} offset={[-0.08, 0.09, -0.02]} text="SIGNAL" sub="a tiny voltage on the blade" start={signal + 4} end={hot} px={56} color="#6fb8ff" />
      <Label3D at={[TOUCH_X, HOTDOG_Y + 0.02, 0]} offset={[0.05, 0.08, -0.03]} text="SOAKS IT UP" start={soaks + 4} px={56} color={TECH.cyan} />
    </ShopStage>
  );
};

const xrayGlow = (k: number) => glow("#3d9bff", q(0.6 * k));

export default Signal;
