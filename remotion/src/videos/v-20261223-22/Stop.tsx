// Stop: "The {fact4}-inch blade stops within {fact1} milliseconds. But its teeth still stick up where your hand is, so how
// do they get away?"
// Back above the saw table in the woodshop, the blade still spinning against the hot dog, a stopwatch on the fence.
// "blade": the table goes see-through and a steel rule lands across the whole blade with its size. "stops": the blade
// freezes mid-turn, the block lodged in its teeth behind it. "milliseconds" (close on the stopwatch): its hand has
// barely moved; the time lands on it. "teeth": the table turns solid again, the teeth standing up out of the slot light
// amber. "hand": a ghost hand appears where the hot dog is. "away" (medium on the table): a red "?" over the teeth.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, glow, HotDog, SAW, TableSaw, TECH, toothTop } from "../../three/index";
import { Ask, camKeys, GhostHand, HOTDOG_Y, k01, q, RecTag, Rule, SHOP, ShopStage, Stopwatch, TOUCH_X } from "./props";

type Params = { fig?: { inch?: string; ms?: string } };

const WATCH: [number, number, number] = [-0.05, SAW.top + 0.065 + 0.046, SAW.fenceZ - 0.01];

const Stop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const blade = m.at("blade", 26);
  const stops = m.at("stops", 36);
  const ms = m.at("milliseconds", 67);
  const teeth = m.at("teeth", 111);
  const hand = m.at("hand", 148);
  const away = m.at("away", 194);
  const spinning = f < stops;
  const see = k01(f, blade, 8) * (1 - k01(f, teeth - 6, 10));
  const lit = k01(f, teeth, 8);
  return (
    <ShopStage f={f} overlay={<RecTag />}>
      <Camera3D keys={camKeys(p, SHOP)} seed="v2322-stop" drift={0.004} />
      <Focus at={f < ms ? [0.02, 0.86, 0] : f < teeth ? WATCH : [0.06, 0.9, 0]} range={0.4} />
      <TableSaw drop={0} blade={spinning ? f * 0.9 : stops * 0.9} blur={spinning ? 1 : 0} brake={spinning ? 0 : 1} marks={spinning ? 0 : 1} see={see}
        spark={spinning ? 0 : 0.7 * (1 - k01(f, stops, 14))} f={f} hit={[stops]} />
      <Rule k={k01(f, blade, 10)} y={SAW.arbor[1]} />
      {fig.inch && <FigLabel3D fig={fig.inch} caption="inch blade" at={[0.0, SAW.arbor[1] - 0.07, -0.05]} start={blade + 4} count={10} end={teeth} px={100} color={TECH.amber} />}
      <Stopwatch at={WATCH} hand={0.12 * k01(f, stops, 4)} pop={k01(f, stops + 6, 10)} />
      {fig.ms && <FigLabel3D fig={fig.ms} caption="milliseconds" at={[WATCH[0], WATCH[1] + 0.075, WATCH[2]]} start={ms} count={12} end={teeth + 6} px={110} color={TECH.amber} />}
      {/* the teeth left standing above the table */}
      {lit > 0.02 && <mesh position={[0.0, SAW.arbor[1], -0.004]} rotation-y={Math.PI} material={glow(TECH.amber, q(0.25 + 0.6 * lit))} userData={{ noClip: true }}>
        <ringGeometry args={[0.112, 0.13, 64, 1, Math.PI * 0.25, Math.PI * 0.5]} />
      </mesh>}
      <HotDog position={[TOUCH_X, HOTDOG_Y, 0]} rotation-y={Math.PI / 2} nick={0.4} f={f} hit={[hand]} />
      <GhostHand at={[TOUCH_X + 0.04, HOTDOG_Y + 0.025, 0.0]} k={k01(f, hand, 8)} flex={0.15} />
      <Ask at={toothTop(0)} start={away} px={120} color="#ff4d4d" />
    </ShopStage>
  );
};
export default Stop;
