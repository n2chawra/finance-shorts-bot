// Loop: "Your hand just spins the ball. The rest is light."
// Back on the desk, the hook's own 3/4 view a little wider: the hand on the solid beige mouse, pushing it (the desk slides
// under it). "hand": the hand presses on and rocks. "spins": the shell clears to the hook's see-through and the steel
// ball rolls inside. "rest": the camera eases in onto the hook's opening and the flashes start bursting on the sensors.
// "light": they burst brighter. The last frame is the hook's first (same camera, shell, hand and travel).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BallMouse, Camera3D, FormicaDesk, Focus, MouseHand, MOUSE } from "../../three/index";
import { camKeys, CREEP, DESK, DESK_TINT, DeskStage, HOOK0, k01, RecTag, ScreenInset, TickStrip, W } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const hand = m.at("hand", 8);
  const spins = m.at("spins", 27);
  const rest = m.at("rest", 60);
  // the travel ends exactly where the hook's begins
  const dx = HOOK0 - CREEP * (end - f);
  const see = 0.38 * k01(f, spins, 16);
  const flare = 2 * k01(f, rest, 10);
  const rock = 0.6 * Math.sin((f - end) * 0.21);
  return (
    <DeskStage f={f} overlay={<><RecTag /><ScreenInset steps={0} k={k01(f, rest, 14)} ask={k01(f, rest + 8, 10)} /></>} light={0.62} bloom={0.5}>
      <Camera3D keys={camKeys(p, DESK)} seed="v2422-loop" drift={0} />
      <Focus at={[0, 0.7, 0]} range={3} />
      <FormicaDesk position={[-dx * MOUSE.S, 0, 0]} size={[80, 50]} tint={DESK_TINT} />
      <BallMouse f={f} hit={[hand, spins]} see={see} detSee={0.55 * k01(f, spins, 16)} beam={k01(f, spins, 10)} travel={[dx, 0]} flare={flare} />
      <MouseHand ghost={0.845 * k01(f, rest, end - rest - 2)} outline="#ffe6c4" lift={0.4 + rock - 0.8 * k01(f, hand, 6) * (1 - k01(f, hand + 8, 10))} curl={0.3} />
      <TickStrip at={[W.sensorX[0] - 0.22, W.sensorX[1] + 0.32, W.sensorX[2] + 0.12]} n={4} max={10} step={0.05} h={0.08} k={k01(f, rest, 14)} />
    </DeskStage>
  );
};
export default Loop;
