// Wheel: "Inside, a slotted wheel spins, and every slot lets one flash of light through."
// The hook's own mouse and shot, close inside the clear shell. "Inside": the shell clears. "slotted": the slotted wheel
// lights, the brightest thing in frame. "wheel" (close on the wheel): the camera pushes in until it fills the frame.
// "spins": it spins faster. The flash counter over the sensor and the screen inset (cursor, direction arrow, "?") stay
// on from the hook. Older notes below name the earlier line's words. "ball": a halo on it as it
// rolls. "spins": the shaft lights and the wheel turns faster. "wheel": the wheel lit, its name on it. "slot": the travel
// slows so one window lines up alone and one flash bursts through. "flash": it lands on the sensor. "sensor" (extreme on
// the sensor): flash after flash bursts on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BallMouse, Camera3D, flashCount, FormicaDesk, Focus, Label3D, MOUSE, TECH } from "../../three/index";
import { camKeys, CREEP, DESK, DESK_TINT, DeskStage, HOOK0, hookTravel, k01, keys, RecTag, ScreenInset, TickStrip, W } from "./props";

const HOOK_FRAMES = 117;

const Wheel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const inside = m.at("inside", 10);
  const slotted = m.at("slotted", 22);
  const wheel = m.at("wheel", 34);
  const spins = m.at("spins", 44);
  const slot = m.at("slot", 70);
  const flash = m.at("flash", 92);
  const light = m.at("light", 104);
  const sensor = m.at("through", 112);
  const ball = inside;
  // the travel goes on from the hook; from "spins" faster, slowed right down round "slot" so one flash reads alone
  const speed = (t: number) => CREEP * keys(t, [[0, 1], [spins, 1.8], [slot - 16, 0.35], [flash + 4, 0.35], [flash + 14, 1.3]]);
  let dx = hookTravel(HOOK_FRAMES);
  for (let t = 0; t < f; t++) dx += speed(t);
  const prev = dx - speed(Math.max(0, f - 1));
  const flashes = flashCount(dx / MOUSE.shaftR) - flashCount(HOOK0 / MOUSE.shaftR);
  const tick = f > 0 && flashCount(dx / MOUSE.shaftR) !== flashCount(prev / MOUSE.shaftR) ? 1 : 0;
  return (
    <DeskStage f={f} overlay={<><RecTag /><ScreenInset steps={flashes} pulse={tick} /></>} light={0.62} bloom={0.5}>
      <Camera3D keys={camKeys(p, DESK)} seed="v2422-wheel" drift={0.004} />
      <Focus at={f < flash ? W.wheelX : W.sensorX} range={1.4} />
      <FormicaDesk position={[-dx * MOUSE.S, 0, 0]} size={[80, 50]} tint={DESK_TINT} props={false} />
      <BallMouse f={f} hit={[ball, slot, flash]} see={1} detSee={0.75} beam={1} travel={[dx, 0]} flare={0.9 + 0.6 * k01(f, slot, 6) - 0.5 * k01(f, sensor, 8)}
        hi={{ wheelX: 0.9 * k01(f, slotted, 6) * (1 - 0.5 * k01(f, slot, 10)), detX: 0.4 * k01(f, light, 6) }} />
      <Label3D at={W.wheelX} offset={[0.55, 0.1, 0.55]} text="SLOTTED WHEEL" start={slotted} end={flash} px={58} color={TECH.amber} />
      <TickStrip at={[W.sensorX[0] - 0.22, W.sensorX[1] + 0.32, W.sensorX[2] + 0.12]} n={4 + (flashes % 7)} max={10} step={0.05} h={0.08} />
      <Label3D at={W.sensorX} offset={[0.3, 0.35, 0.3]} text="SENSOR" start={sensor} px={62} color={MOUSE.colors.litA} />
    </DeskStage>
  );
};
export default Wheel;
