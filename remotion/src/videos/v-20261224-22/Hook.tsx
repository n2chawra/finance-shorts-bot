// Hook: "Apple's mouse never feels your hand. It counts light."
// The desk at night, 3/4 on Apple's beige mouse with a hand on it, its shell half see-through so the steel ball and the
// slotted wheels show inside. Frame 0 the hand is already pushing it (the desk slides under it), the ball rolling, each
// slot's flash bursting on its sensor. "Apple's": its name writes on. "never": the hand turns to a glowing outline (it
// never reaches inside: nothing touches the works). "hand": the outline keeps pushing, the ball rolls on. "counts" (close
// on ball, shaft, wheel and sensor together): the shell clears and every flash lands on the sensor. "light": the flashes
// burst brighter and the detector lights.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BallMouse, Camera3D, flashCount, FormicaDesk, Focus, Label3D, MouseHand, MOUSE, TECH } from "../../three/index";
import { camKeys, DESK, DESK_TINT, HOOK0, hookTravel, DeskStage, k01, RecTag, ScreenInset, TickStrip, W } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const apple = m.at("apples", 16);
  const never = m.at("never", 37);
  const counts = m.at("counts", 85);
  const light = m.at("light", 97);
  const dx = hookTravel(f);
  const ghost = 1.3 + 0.2 * k01(f, never, 14);
  const flashes = flashCount(dx / MOUSE.shaftR) - flashCount(HOOK0 / MOUSE.shaftR);
  const tick = flashCount(dx / MOUSE.shaftR) !== flashCount(hookTravel(f - 1) / MOUSE.shaftR) ? 1 : 0;
  const see = 0.38 + 0.62 * k01(f, counts, 16);
  // the hand rocks a little as it pushes (a living hand, not a glove on a stand)
  const rock = 0.6 * Math.sin(f * 0.21);
  return (
    <DeskStage f={f} overlay={<><RecTag /><ScreenInset steps={flashes} pulse={tick} /></>} light={0.62} bloom={0.5}>
      <Camera3D keys={camKeys(p, DESK)} seed="v2422-hook" drift={0.004} />
      <Focus at={f < counts ? [0, 0.7, 0] : W.beamX} range={f < counts ? 3 : 1.2} />
      <FormicaDesk position={[-dx * MOUSE.S, 0, 0]} size={[80, 50]} tint={DESK_TINT} />
      <BallMouse f={f} hit={[never, counts]} see={see} detSee={0.55 + 0.2 * k01(f, counts, 12)} beam={1} travel={[dx, 0]} flare={2 - 1.4 * k01(f, counts, 14) + 0.4 * k01(f, light, 6)}
        hi={{ detX: 0.5 * k01(f, light, 6), ball: 0.35 * k01(f, never + 10, 10) * (1 - k01(f, counts, 10)) }} />
      {f < counts + 14 && <MouseHand ghost={Math.min(1, 0.65 * ghost + 0.3 * k01(f, counts, 12))} outline="#ffe6c4" lift={0.4 + rock} curl={0.3} />}
      <TickStrip at={[W.sensorX[0] - 0.22, W.sensorX[1] + 0.32, W.sensorX[2] + 0.12]} n={4 + (flashes % 7)} max={10} step={0.05} h={0.08} />
      <Label3D at={[0.3, 1.45, 0.2]} offset={[0.25, 0.75, 0.3]} text="APPLE MOUSE" sub="a ball inside" start={apple} end={counts} px={66} color={TECH.amber} />
    </DeskStage>
  );
};
export default Hook;
